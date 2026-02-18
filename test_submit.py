
import requests
import json
import random

def test_submit():
    phone = random.randint(7000000000, 9999999999)
    email = f"test_{phone}@example.com"
    data = {
        "studentName": "Tester",
        "email": email,
        "pNumber": phone,
        "program": "B.Tech",
        "campus": "Guntur",
        "specialization": "CSE"
    }
    
    try:
        url = "http://localhost:8000/api/landing/lead"
        print(f"Sending POST to {url} with data: {data}")
        resp = requests.post(url, json=data)
        print(f"Response Code: {resp.status_code}")
        print(f"Response Body: {resp.text}")
        if resp.ok:
            print("Submission Successful!")
        else:
            print("Submission Failed!")
    except Exception as e:
        print(f"Request Error: {e}")

if __name__ == "__main__":
    test_submit()
