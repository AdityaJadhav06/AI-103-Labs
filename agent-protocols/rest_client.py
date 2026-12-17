import requests

response = requests.get(
    "http://127.0.0.1:5001/employee", timeout=5
)

print(response.json())
