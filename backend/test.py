import requests
import json

BASE_URL = "http://127.0.0.1:8001"

def test_health():
    response = requests.get(f"{BASE_URL}/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}
    print("✓ Health check passed")

def test_voice():
    payload = {"message": "Hello, how are you?"}
    response = requests.post(f"{BASE_URL}/voice/respond", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    print("✓ Voice response test passed")

def test_calendar_get():
    response = requests.get(f"{BASE_URL}/calendar/events")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    print("✓ Calendar get events test passed")

def test_calendar_schedule():
    payload = {"description": "Meeting with John tomorrow at 3pm"}
    response = requests.post(f"{BASE_URL}/calendar/schedule", json=payload)
    assert response.status_code == 200
    assert "message" in response.json()
    print("✓ Calendar schedule test passed")

def test_news():
    response = requests.get(f"{BASE_URL}/news/feed")
    assert response.status_code == 200
    assert "articles" in response.json()
    print("✓ News feed test passed")

def test_root():
    response = requests.get(f"{BASE_URL}/")
    assert response.status_code == 200
    assert "message" in response.json()
    print("✓ Root endpoint test passed")

if __name__ == "__main__":
    print("Running backend tests...")
    test_health()
    test_root()
    test_voice()
    test_calendar_get()
    test_calendar_schedule()
    test_news()
    print("All tests passed!")