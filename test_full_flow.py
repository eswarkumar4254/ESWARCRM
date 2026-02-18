
import requests
import json
import random
import time

def test_full_flow():
    phone_raw = random.randint(7000000000, 9999999999)
    phone = str(phone_raw)
    email = f"flow_test_{phone}@example.com"
    
    print(f"--- Step 1: Registering User {phone} ---")
    data = {
        "studentName": "Flow Tester",
        "email": email,
        "pNumber": phone_raw,
        "program": "B.Tech",
        "campus": "Guntur",
        "specialization": "CSE"
    }
    
    try:
        url_reg = "http://localhost:8000/api/landing/lead"
        resp = requests.post(url_reg, json=data)
        print(f"Register Status: {resp.status_code}")
        print(f"Register Response: {resp.text}")
        
        if not resp.ok:
            print("Registration Failed! Aborting.")
            return

        print("\n--- Step 2: Checking Registration Details (Login Check) ---")
        # Simulating what Login page does: GET /api/register/details?phone=...
        url_check = f"http://localhost:8000/api/register/details/?phone={phone}"
        resp_check = requests.get(url_check)
        print(f"Check Status: {resp_check.status_code}")
        print(f"Check Response: {resp_check.text}")
        
        if resp_check.ok and resp_check.json().get("user"):
            print("\nSUCCESS: User registered and found!")
        else:
            print("\nFAILURE: User registered but NOT found!")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_full_flow()
