# Uncomment the imports below before you add the function code
import requests
import os
from urllib.parse import quote
from dotenv import load_dotenv

load_dotenv()

backend_url = os.getenv(
    'backend_url', default="http://localhost:3030")
sentiment_analyzer_url = os.getenv(
    'sentiment_analyzer_url',
    default="http://localhost:5050/")

def get_request(endpoint):
    response = requests.get(f"{backend_url.rstrip('/')}/{endpoint.lstrip('/')}", timeout=8)
    response.raise_for_status()
    return response.json()

def analyze_review_sentiments(text):
    url = f"{sentiment_analyzer_url.rstrip('/')}/analyze/{quote(text, safe='')}"
    response = requests.get(url, timeout=5)
    response.raise_for_status()
    return response.json()

def post_review(data_dict):
    response = requests.post(f"{backend_url.rstrip('/')}/insert_review", json=data_dict, timeout=8)
    response.raise_for_status()
    return response.json()
