import requests

BASE_URL = "http://localhost:8000"

def test_master_login():
    print("Testing Master Login...")
    try:
        res = requests.post(f"{BASE_URL}/api/master/login", json={"email": "test@gmail.com", "password": "password"})
        print(f"Master Login Status: {res.status_code}")
        if res.status_code == 404:
            print("  ERROR: Endpoint not found!")
        else:
            print("  Endpoint reachable.")
    except Exception as e:
        print(f"  Connection Error: {e}")

def test_student_login():
    print("Testing Student Login...")
    try:
        res = requests.post(f"{BASE_URL}/api/student/login", json={"login_id": "9999999999", "password": "password"})
        print(f"Student Login Status: {res.status_code}")
        if res.status_code == 404:
            print("  ERROR: Endpoint not found!")
        else:
            print("  Endpoint reachable.")
    except Exception as e:
        print(f"  Connection Error: {e}")

if __name__ == "__main__":
    test_master_login()
    test_student_login()
