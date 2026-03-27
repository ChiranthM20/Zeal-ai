"""Link parsing utility for extracting product IDs from product links"""

def parse_product_link(link):
    """
    Parse a product link and extract the product ID.
    
    Supports formats:
    - /product/1
    - /product/10
    - https://example.com/product/5
    - product/3
    
    Args:
        link: Product link string
        
    Returns:
        int: Product ID if found, None otherwise
    """
    try:
        link = link.strip()
        
        # Handle empty link
        if not link:
            return None
        
        # Extract the number after '/product/'
        if '/product/' in link:
            parts = link.split('/product/')
            if len(parts) > 1:
                # Get the ID part (may have trailing content)
                id_part = parts[-1].split('/')[0].split('?')[0].split('#')[0]
                product_id = int(id_part)
                return product_id
        
        # Try direct integer if it's just a number
        try:
            product_id = int(link)
            if 1 <= product_id <= 10:
                return product_id
        except ValueError:
            pass
        
        return None
    except Exception:
        return None
