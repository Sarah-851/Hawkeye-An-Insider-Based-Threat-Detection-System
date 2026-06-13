import requests
from config import BACKEND_URL, API_KEY

def send_log(data):
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    response = requests.post(f"{BACKEND_URL}/email", json=data, headers=headers)

    if response.status_code == 200:
        print("[AGENT] Log sent successfully")
    else:
        print("[AGENT] Error:", response.status_code, response.text)

# ✅ NEW: USB-specific sender
def send_usb_log(data):
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    response = requests.post(f"{BACKEND_URL}/usb", json=data, headers=headers)

    if response.status_code in (200, 201):
        print("[USB-AGENT] USB log sent successfully")
    else:
        print("[USB-AGENT] Error:", response.status_code, response.text)