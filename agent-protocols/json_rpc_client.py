import requests

payload = {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "add",
    "params": {
        "a": 20,
        "b": 30
    }
}

response = requests.post(
    "http://127.0.0.1:5000/rpc",
    json=payload, timeout=5
)

print(response.json())
