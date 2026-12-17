import unittest
from json_rpc_demo import app
from rest_demo import app as rest

class ProtocolTests(unittest.TestCase):
    def test_rest(self):
        self.assertEqual(rest.test_client().get("/employee").json["id"],101)
    def test_add(self):
        data = dict(id=7,jsonrpc="2.0",method="add",params=dict(a=1,b=2))
        client = app.test_client()
        self.assertEqual(client.post("/rpc",json=data).json["result"],3)
        for change, code in [({"params":{}},-32602),({"method":"missing"},-32601),({"jsonrpc":"1"},-32600)]:
            self.assertEqual(client.post("/rpc",json={**data,**change}).json["error"]["code"],code)
