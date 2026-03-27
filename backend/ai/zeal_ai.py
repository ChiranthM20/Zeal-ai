"""ZEAL AI - Core AI logic for product-grounded assistant"""

import json
import os
from sentence_transformers import SentenceTransformer
import numpy as np

class ZealAI:
    def __init__(self):
        """Initialize ZEAL AI with models and data"""
        # Load embedding model
        try:
            print("Loading sentence-transformers model...")
            self.model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
            print("Model loaded successfully")
        except Exception as e:
            print(f"Error loading model: {e}")
            self.model = None
        
        # Cache for embeddings
        self.embedding_cache = {}
        self.training_qa = []
        self.products_cache = {}
        
        # Load training QA
        self._load_training_qa()
    
    def _load_training_qa(self):
        """Load training Q&A data"""
        try:
            with open('data/training_qa.json', 'r') as f:
                self.training_qa = json.load(f)
        except Exception as e:
            print(f"Error loading training QA: {e}")
            self.training_qa = []
    
    def _detect_intent(self, query):
        """
        Detect user intent from query.
        
        Returns: {intent: str, confidence: float}
        """
        query_lower = query.lower()
        
        # Greeting intents
        if query_lower in ['hi', 'hello', 'hey']:
            return {'intent': 'greeting', 'confidence': 1.0}
        
        # Price queries
        if 'price' in query_lower or 'cost' in query_lower or 'how much' in query_lower:
            return {'intent': 'price', 'confidence': 0.9}
        
        # Feature/spec queries
        if any(word in query_lower for word in ['feature', 'spec', 'specification', 'processor', 'material', 'ram']):
            return {'intent': 'specs', 'confidence': 0.9}
        
        # Recommendation queries
        if any(word in query_lower for word in ['recommend', 'best', 'which', 'better', 'compare']):
            return {'intent': 'recommendation', 'confidence': 0.85}
        
        # Product info queries
        if any(word in query_lower for word in ['tell', 'about', 'info', 'describe', 'details']):
            return {'intent': 'info', 'confidence': 0.8}
        
        # Category questions (clothes vs laptop)
        if any(word in query_lower for word in ['cloth', 'shirt', 'polo', 'hoodie', 'jeans', 'comfortable']):
            return {'intent': 'product_specific', 'confidence': 0.7, 'category': 'clothes'}
        
        if any(word in query_lower for word in ['laptop', 'computer', 'processor', 'programming', 'coding', 'battery', 'screen']):
            return {'intent': 'product_specific', 'confidence': 0.7, 'category': 'laptops'}
        
        return {'intent': 'general', 'confidence': 0.5}
    
    def _get_product_context(self, product_id, products):
        """Get product data by ID"""
        if not products:
            return None
        
        for product in products:
            if product.get('id') == product_id:
                return product
        
        return None
    
    def _find_best_product_match(self, query, image_labels, products):
        """
        Find best matching product based on query and image labels.
        
        Returns: Product ID or None
        """
        if not products:
            return None
        
        query_lower = query.lower()
        best_match = None
        best_score = 0
        
        # Check for category constraints
        force_category = None
        if any(word in query_lower for word in ['cloth', 'shirt', 'polo', 'hoodie', 'jeans']):
            force_category = 'clothes'
        elif any(word in query_lower for word in ['laptop', 'computer', 'programming', 'coding']):
            force_category = 'laptops'
        
        for product in products:
            product_id = product.get('id')
            category = product.get('category')
            
            # Skip if category doesn't match force
            if force_category and category != force_category:
                continue
            
            score = 0
            name_lower = product.get('name', '').lower()
            brand_lower = product.get('brand', '').lower()
            tags = [tag.lower() for tag in product.get('tags', [])]
            
            # Name matching
            if name_lower in query_lower or query_lower in name_lower:
                score += 5
            
            # Brand matching
            if brand_lower in query_lower or query_lower in brand_lower:
                score += 3
            
            # Tag matching
            for tag in tags:
                if tag in query_lower:
                    score += 2
            
            # Image label matching
            if image_labels:
                for label_item in image_labels:
                    label = str(label_item).lower()
                    if 'image_labels' in product:
                        prod_labels = [str(l).lower() for l in product['image_labels']]
                        if label in prod_labels:
                            score += 2
            
            if score > best_score:
                best_score = score
                best_match = product_id
        
        return best_match if best_score > 0 else None
    
    def _ensure_category_isolation(self, current_product, query_category):
        """
        Ensure answers respect category boundaries.
        
        Returns: bool - whether to proceed with answer
        """
        if not current_product:
            return True
        
        product_category = current_product.get('category', '').lower()
        
        # If query has explicit category, check if it doesn't conflict
        if query_category:
            # clothes vs laptops strict separation
            if query_category == 'clothes' and product_category == 'laptops':
                return False
            elif query_category == 'laptops' and product_category == 'clothes':
                return False
        
        return True
    
    def _build_contextual_response(self, current_product, query, intent):
        """
        Build contextual response using product data and training QA.
        
        Returns: str - Response message
        """
        if not current_product:
            return "I'd be happy to help! Could you select a product first or tell me more about what you're looking for?"
        
        query_lower = query.lower()
        product_name = current_product.get('name')
        category = current_product.get('category')
        
        # Handle greetings
        if intent['intent'] == 'greeting':
            return f"Hello! I'm here to help with {product_name}. What would you like to know?"
        
        # Handle price queries
        if 'price' in query_lower:
            price = current_product.get('price')
            return f"The price of {product_name} is ${price:,.2f}"
        
        # Handle feature/spec queries
        if intent['intent'] == 'specs':
            specs = current_product.get('specifications', {})
            features = current_product.get('features', [])
            
            response = f"Here are the key details about {product_name}:\n\n"
            
            if features:
                response += "**Features:**\n"
                for feature in features[:3]:
                    response += f"- {feature}\n"
            
            if specs:
                response += "\n**Specifications:**\n"
                for key, value in list(specs.items())[:3]:
                    response += f"- {key}: {value}\n"
            
            return response.strip()
        
        # Handle info requests
        if intent['intent'] == 'info':
            desc = current_product.get('full_description')
            if desc:
                return desc
        
        # Handle suitability queries for clothes
        if category == 'clothes' and any(word in query_lower for word in ['comfortable', 'suitable', 'good for', 'best']):
            features = current_product.get('features', [])
            response = f"Yes, {product_name} is excellent because:\n"
            for feature in features[:3]:
                response += f"- {feature}\n"
            return response.strip()
        
        # Handle performance queries for laptops
        if category == 'laptops' and any(word in query_lower for word in ['programming', 'coding', 'editing', 'performance']):
            specs = current_product.get('specifications', {})
            processor = specs.get('processor', 'unknown')
            ram = specs.get('ram', 'unknown')
            return f"Yes, {product_name} with {processor} processor and {ram} RAM is perfect for this task. Great choice!"
        
        # Default contextual response
        short_desc = current_product.get('short_description')
        if short_desc:
            return f"{product_name}: {short_desc}"
        
        return f"I have information about {product_name}. Would you like to know about its features, price, or the best use cases?"
    
    def process_query(self, query, current_product_id=None, image_labels=None, products=None):
        """
        Process user query and generate response.
        
        Args:
            query: User message
            current_product_id: Product being viewed (optional)
            image_labels: Labels extracted from uploaded images
            products: List of product dictionaries
            
        Returns:
            dict: {response: str, product_id: int, intent: str}
        """
        if not query:
            return {
                'response': "I didn't understand that. Could you please ask a question?",
                'product_id': current_product_id,
                'intent': 'error'
            }
        
        # Detect intent
        intent = self._detect_intent(query)
        
        # Get current product context
        current_product = None
        if current_product_id and products:
            current_product = self._get_product_context(current_product_id, products)
        
        # Check category isolation
        query_category = intent.get('category')
        if current_product and not self._ensure_category_isolation(current_product, query_category):
            return {
                'response': f"I can only answer questions about {current_product.get('category', 'this category')} products. Please select a product from the correct category.",
                'product_id': current_product_id,
                'intent': 'category_mismatch'
            }
        
        # Try to find product if not explicitly set
        if not current_product and products:
            best_match_id = self._find_best_product_match(query, image_labels, products)
            if best_match_id:
                current_product = self._get_product_context(best_match_id, products)
                current_product_id = best_match_id
        
        # Build response
        response = self._build_contextual_response(current_product, query, intent)
        
        return {
            'response': response,
            'product_id': current_product_id,
            'intent': intent['intent'],
            'confidence': intent.get('confidence', 0.5)
        }

        basic_questions = ['what can you do', 'how do you work', 'help', 'what\'s your purpose', 
                          'who are you', 'what are you', 'capabilities', 'features']
        if any(q in message_lower for q in basic_questions):
            return 'basic_question'
        
        # Product question detection - expanded keywords
        product_keywords = ['price', 'feature', 'specification', 'battery', 'camera', 'storage', 
                           'good for', 'worth', 'recommend', 'best', 'cheap', 'expensive', 'quality',
                           'performance', 'speed', 'design', 'should i buy', 'is it good']
        if any(keyword in message_lower for keyword in product_keywords):
            return 'product_question'
        
        return 'conversation'
    
    def find_relevant_product(self, message, current_product_id=None):
        """Find most relevant product using cached embeddings"""
        
        # If on product page, lock to that product
        if current_product_id:
            for product in self.products:
                if product['id'] == current_product_id:
                    return product
        
        # Search using cached embeddings
        try:
            message_embedding = self.model.encode(message)
            best_match = None
            best_score = 0
            
            for product in self.products:
                if product['id'] not in self.product_embeddings_cache:
                    continue
                
                product_embedding = self.product_embeddings_cache[product['id']]
                similarity = cosine_similarity([message_embedding], [product_embedding])[0][0]
                
                if similarity > best_score and similarity > 0.3:
                    best_match = product
                    best_score = similarity
            
            return best_match
        except Exception as e:
            print(f"⚠️ Error in find_relevant_product: {str(e)}")
            return None
    
    def generate_greeting_response(self):
        """Greet the user"""
        return {
            "response": "👋 Hello! I'm ZEAL AI, your smart shopping assistant. I can help you:\n• Understand products and their features\n• Compare products to find the best fit\n• Answer questions about pricing and specs\n• Analyze images you upload\n\nWhat can I help you with today?",
            "confidence": 0.95,
            "product_id": None
        }
    
    def generate_basic_response(self):
        """Tell user about capabilities"""
        return {
            "response": "I'm ZEAL AI, your intelligent shopping companion! I can:\n✨ Answer questions about products (pricing, features, specs)\n✨ Compare different items to help you choose\n✨ Provide reviews and recommendations\n✨ Analyze images you share\n✨ Guide you through our catalog\n\nWhat would you like to know?",
            "confidence": 0.90,
            "product_id": None
        }
    
    def _safe_get(self, obj, key, default=''):
        """Safely get nested values"""
        try:
            return obj.get(key, default) if isinstance(obj, dict) else default
        except:
            return default
    
    def generate_product_response(self, message, product):
        """Generate response about a specific product with proper error handling"""
        try:
            if not product:
                return {"response": "I couldn't find information about that product.", "confidence": 0.5, "product_id": None}
            
            message_lower = message.lower()
            product_name = self._safe_get(product, 'name', 'Product')
            product_category = self._safe_get(product, 'category', 'Item')
            product_price = self._safe_get(product, 'price', 'N/A')
            product_rating = self._safe_get(product, 'rating', 0)
            product_id = product.get('id')
            
            # Price inquiry
            if any(word in message_lower for word in ['price', 'cost', 'how much', 'expensive', 'afford', 'cheap']):
                response = f"💰 **{product_name}** - ${product_price}\n"
                response += f"⭐ Rating: {product_rating}/5 stars\n"
                if isinstance(product_price, (int, float)):
                    if product_price < 300:
                        response += "✅ Budget-friendly option"
                    elif product_price < 700:
                        response += "✅ Mid-range price segment"
                    else:
                        response += "✅ Premium product"
                
                pros = self._safe_get(product, 'pros', [])
                if pros:
                    response += f"\nCustomers love: {', '.join(pros[:2])}"
                return {"response": response, "confidence": 0.92, "product_id": product_id}
            
            # Features inquiry
            if any(word in message_lower for word in ['feature', 'what does it have', 'included', 'comes with', 'capability']):
                features = self._safe_get(product, 'features', [])
                response = f"🎯 **{product_name}** - Key Features:\n"
                if features:
                    response += "\n".join([f"• {f}" for f in features[:6]])
                else:
                    response += "Features information not available"
                return {"response": response, "confidence": 0.94, "product_id": product_id}
            
            # Specifications inquiry
            if any(word in message_lower for word in ['spec', 'specification', 'technical', 'specs', 'details']):
                specs = self._safe_get(product, 'specifications', {})
                response = f"📋 **{product_name}** - Specifications:\n"
                if specs:
                    for spec, value in list(specs.items())[:6]:
                        response += f"\n• {spec}: {value}"
                else:
                    response += "Specifications not available"
                return {"response": response, "confidence": 0.94, "product_id": product_id}
            
            # Use case inquiry
            if any(word in message_lower for word in ['good for', 'use case', 'when should', 'best for', 'ideal for']):
                use_cases = self._safe_get(product, 'use_cases', [])
                target_users = self._safe_get(product, 'target_users', [])
                response = f"🎯 **{product_name}** - Ideal For:\n"
                if use_cases:
                    response += "\n".join([f"• {u}" for u in use_cases])
                if target_users:
                    response += f"\n\nTarget Users: {', '.join(target_users[:2])}"
                return {"response": response, "confidence": 0.93, "product_id": product_id}
            
            # Pros inquiry
            if any(word in message_lower for word in ['pro', 'advantage', 'strength', 'good', 'positive']):
                pros = self._safe_get(product, 'pros', [])
                response = f"✓ **{product_name}** - Advantages:\n"
                if pros:
                    response += "\n".join([f"✅ {pro}" for pro in pros])
                else:
                    response += "No advantages listed"
                return {"response": response, "confidence": 0.93, "product_id": product_id}
            
            # Cons inquiry
            if any(word in message_lower for word in ['con', 'disadvantage', 'limitation', 'downside', 'bad']):
                limitations = self._safe_get(product, 'limitations', [])
                response = f"✗ **{product_name}** - Limitations:\n"
                if limitations:
                    response += "\n".join([f"⚠️ {lim}" for lim in limitations])
                else:
                    response += "No known limitations"
                return {"response": response, "confidence": 0.93, "product_id": product_id}
            
            # Reviews inquiry
            if any(word in message_lower for word in ['review', 'opinion', 'rating', 'feedback']):
                reviews = self._safe_get(product, 'reviews', [])
                response = f"⭐ **{product_name}** - {product_rating}/5 rating\n\n"
                response += "Customer Reviews:\n"
                if reviews:
                    for review in reviews[:2]:
                        author = review.get('author', 'User') if isinstance(review, dict) else 'User'
                        text = review.get('text', '') if isinstance(review, dict) else ''
                        r_rating = review.get('rating', '') if isinstance(review, dict) else ''
                        response += f"\n💬 {author}: \"{text}\" ({r_rating}/5)"
                return {"response": response, "confidence": 0.93, "product_id": product_id}
            
            # Recommendation inquiry
            if any(word in message_lower for word in ['worth', 'recommend', 'should i buy', 'is it good']):
                response = f"💡 **{product_name}** - Recommendation:\n"
                use_cases = self._safe_get(product, 'use_cases', [])
                pros = self._safe_get(product, 'pros', [])
                limitations = self._safe_get(product, 'limitations', [])
                
                response += "Consider buying if you:\n"
                if use_cases:
                    response += "\n".join([f"• {u}" for u in use_cases[:3]])
                response += f"\n\n⭐ Rating: {product_rating}/5\n"
                if pros:
                    response += f"Strengths: {', '.join(pros[:2])}\n"
                if limitations:
                    response += f"⚠️ Note: {limitations[0]}"
                return {"response": response, "confidence": 0.91, "product_id": product_id}
            
            # Default product response
            response = f"📦 **{product_name}**\n"
            response += f"Category: {product_category} | Brand: {self._safe_get(product, 'brand', 'N/A')}\n"
            response += f"💰 Price: ${product_price} | ⭐ Rating: {product_rating}/5\n"
            
            features = self._safe_get(product, 'features', [])
            if features:
                response += f"\nKey features: {', '.join(features[:3])}"
            
            use_cases = self._safe_get(product, 'use_cases', [])
            if use_cases:
                response += f"\nGreat for: {', '.join(use_cases[:2])}"
            
            return {"response": response, "confidence": 0.88, "product_id": product_id}
        
        except Exception as e:
            print(f"⚠️ Error in generate_product_response: {str(e)}")
            return {"response": f"I had trouble retrieving information about {self._safe_get(product, 'name', 'this product')}.", "confidence": 0.5, "product_id": product.get('id') if product else None}
    
    def generate_comparison_response(self, message, current_product_id=None):
        """Generate intelligent product comparison"""
        try:
            products_to_compare = []
            
            # Find products mentioned by name or brand
            for product in self.products:
                product_name = self._safe_get(product, 'name', '').lower()
                product_brand = self._safe_get(product, 'brand', '').lower()
                
                if product_name in message.lower() or product_brand in message.lower():
                    products_to_compare.append(product)
            
            # If not enough found, use cached embeddings for better matching
            if len(products_to_compare) < 2:
                if current_product_id:
                    current = next((p for p in self.products if p['id'] == current_product_id), None)
                    if current:
                        products_to_compare = [current]
                
                # Find another compatible product
                try:
                    message_embedding = self.model.encode(message)
                    scored_products = []
                    
                    for product in self.products:
                        if not any(p['id'] == product['id'] for p in products_to_compare):
                            if product['id'] in self.product_embeddings_cache:
                                product_embedding = self.product_embeddings_cache[product['id']]
                                similarity = cosine_similarity([message_embedding], [product_embedding])[0][0]
                                if similarity > 0.35:
                                    scored_products.append((product, similarity))
                    
                    # Sort by similarity and add top match
                    scored_products.sort(key=lambda x: x[1], reverse=True)
                    if scored_products:
                        products_to_compare.append(scored_products[0][0])
                except:
                    pass
            
            if len(products_to_compare) < 1:
                return {
                    "response": "📊 I couldn't identify products to compare. Could you mention specific product names or brands?",
                    "confidence": 0.5,
                    "product_id": None
                }
            
            if len(products_to_compare) == 1:
                return self.generate_product_response(message, products_to_compare[0])
            
            # Generate comparison for 2+ products
            p1, p2 = products_to_compare[0], products_to_compare[1]
            p1_name = self._safe_get(p1, 'name', 'Product 1')
            p2_name = self._safe_get(p2, 'name', 'Product 2')
            
            response = f"📊 **Comparison: {p1_name} vs {p2_name}**\n\n"
            
            response += f"**{p1_name}**\n"
            response += f"💰 Price: ${self._safe_get(p1, 'price', 'N/A')} | ⭐ {self._safe_get(p1, 'rating', 'N/A')}/5\n"
            p1_pros = self._safe_get(p1, 'pros', [])
            if p1_pros:
                response += f"Strengths: {', '.join(p1_pros[:2])}\n\n"
            
            response += f"**{p2_name}**\n"
            response += f"💰 Price: ${self._safe_get(p2, 'price', 'N/A')} | ⭐ {self._safe_get(p2, 'rating', 'N/A')}/5\n"
            p2_pros = self._safe_get(p2, 'pros', [])
            if p2_pros:
                response += f"Strengths: {', '.join(p2_pros[:2])}\n\n"
            
            # Price comparison
            p1_price = p1.get('price', float('inf'))
            p2_price = p2.get('price', float('inf'))
            
            if isinstance(p1_price, (int, float)) and isinstance(p2_price, (int, float)):
                if p1_price < p2_price:
                    response += f"💡 **{p1_name}** is more affordable\n"
                elif p2_price < p1_price:
                    response += f"💡 **{p2_name}** is more affordable\n"
                else:
                    response += f"💡 Both products are equally priced\n"
            
            response += "\n✨ Choose based on your priorities and budget!"
            
            return {
                "response": response,
                "confidence": 0.90,
                "product_id": p1.get('id')
            }
        
        except Exception as e:
            print(f"⚠️ Error in comparison: {str(e)}")
            return {
                "response": "I encountered an error while comparing products. Please try again.",
                "confidence": 0.5,
                "product_id": None
            }
    
    def _match_image_to_product(self, image_labels):
        """IMPROVED: Better image matching with confidence scores"""
        best_match = None
        best_score = 0
        min_confidence = 0.4  # Require at least 40% confidence
        
        try:
            for product in self.products:
                product_labels = self._safe_get(product, 'image_labels', []) + self._safe_get(product, 'tags', [])
                product_category = self._safe_get(product, 'category', '').lower()
                
                # Count exact matches
                matches = sum(1 for label in image_labels if label.lower() in [l.lower() for l in product_labels])
                
                # Category matching bonus
                category_bonus = 0
                if any(cat in ' '.join(image_labels).lower() for cat in [product_category]):
                    category_bonus = 2
                
                # Calculate confidence
                total_matches = matches + category_bonus
                confidence = min(1.0, total_matches / (len(product_labels) + 1))
                
                if confidence > best_score and confidence >= min_confidence:
                    best_match = product
                    best_score = confidence
            
            return best_match, best_score
        except Exception as e:
            print(f"⚠️ Error in image matching: {str(e)}")
            return None, 0
    
    def process_query(self, message, current_product_id=None, image_labels=None):
        """Main query processing with robust error handling"""
        try:
            # Handle empty input
            if not message and not image_labels:
                return self.generate_basic_response()
            
            # Detect intent
            intent = self.detect_intent(message)
            
            if intent == 'greeting':
                return self.generate_greeting_response()
            
            if intent == 'basic_question':
                return self.generate_basic_response()
            
            if intent == 'comparison':
                return self.generate_comparison_response(message, current_product_id)
            
            # Image-based matching with improved logic
            if intent == 'image_question' and image_labels:
                best_match, confidence = self._match_image_to_product(image_labels)
                
                if best_match and confidence >= 0.4:
                    product_name = self._safe_get(best_match, 'name', 'Product')
                    product_category = self._safe_get(best_match, 'category', 'item')
                    product_price = self._safe_get(best_match, 'price', 'N/A')
                    
                    response = f"🔍 **Image Analysis Result**\n\n"
                    response += f"I detected: {', '.join(image_labels[:3])}\n"
                    response += f"This looks like: **{product_name}**\n"
                    response += f"Category: {product_category} | Price: ${product_price}\n\n"
                    response += "Would you like more information about this product?"
                    
                    return {
                        "response": response,
                        "confidence": min(0.95, confidence + 0.15),
                        "product_id": best_match.get('id')
                    }
                else:
                    return {
                        "response": "🔍 I detected: " + ', '.join(image_labels[:2]) + "\n\nUnfortunately, I couldn't match this to any specific product. Could you describe what you see in more detail?",
                        "confidence": 0.5,
                        "product_id": None
                    }
            
            # Default: find relevant product using semantic similarity
            relevant_product = self.find_relevant_product(message, current_product_id)
            
            if relevant_product:
                return self.generate_product_response(message, relevant_product)
            else:
                return self.generate_basic_response()
        
        except Exception as e:
            print(f"❌ Error in process_query: {str(e)}")
            return {
                "response": "I encountered an error processing your query. Please try again.",
                "confidence": 0.3,
                "product_id": None
            }
