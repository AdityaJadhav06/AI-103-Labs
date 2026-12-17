from flask import Flask, jsonify

app = Flask(__name__)


@app.get("/employee")
def employee():
    return jsonify({
        "id": 101,
        "name": "Sachin",
        "dept": "AI"
    })


if __name__ == "__main__":
    app.run(port=5001)
