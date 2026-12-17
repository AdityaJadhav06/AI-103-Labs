from flask import Flask, request

app = Flask(__name__)


@app.post("/webhook")
def webhook():
    data = request.json

    print("Webhook received:")
    print(data)

    return "OK"


if __name__ == "__main__":
    app.run(port=9000)
