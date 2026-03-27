import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask
from flask_cors import CORS
from routes.api import api_bp
import json

app = Flask(__name__)
CORS(app)

# Load products and training data
try:
    with open('data/products.json', 'r') as f:
        products = json.load(f)
    with open('data/training_qa.json', 'r') as f:
        training_qa = json.load(f)
except Exception as e:
    print(f"Error loading data: {e}")
    products = []
    training_qa = []

# Make data accessible to routes
app.config['PRODUCTS'] = products
app.config['TRAINING_QA'] = training_qa

# Register blueprint
app.register_blueprint(api_bp, url_prefix='/api')

@app.errorhandler(404)
def not_found(error):
    return {'error': 'Endpoint not found'}, 404

@app.errorhandler(500)
def internal_error(error):
    return {'error': 'Internal server error'}, 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
