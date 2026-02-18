import requests
import json

URL = "http://localhost:8000/api/master/setup"
payload = {
    "email": "edc_cse@hotmail.com",
    "password": "password123"
}

try:
    print(f"Checking {URL}...")
    res = requests.post(URL, json=payload)
    print(f"Status: {res.status_code}")
    print(f"Response: {res.text}")
except Exception as e:
    print(f"Error: {e}")
