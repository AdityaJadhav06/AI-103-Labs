from flask import Flask, request, jsonify

app = Flask(__name__)

@app.post("/rpc")
def rpc():
    data = request.get_json(silent=True)
    def error(code, message):
        return jsonify(jsonrpc="2.0", id=data.get("id") if isinstance(data,dict) else None,
                       error={"code":code,"message":message})
    if not isinstance(data, dict) or data.get("jsonrpc") != "2.0" or "id" not in data:
        return error(-32600, "Expected a JSON-RPC 2.0 request with id")
    if data.get("method") != "add":
        return error(-32601, "Unknown method")
    params = data.get("params")
    if not isinstance(params,dict) or any(type(params.get(k)) not in (int,float) for k in ("a","b")):
        return error(-32602, "Expected numeric a and b")
    return jsonify(jsonrpc="2.0", id=data["id"], result=params["a"]+params["b"])

if __name__ == "__main__":
    app.run(port=5000)
