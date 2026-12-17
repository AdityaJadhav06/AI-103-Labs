"""Exercise the Azure SDK with a synthetic response, without cloud credentials."""
import unittest
from unittest.mock import patch
from azure.core.pipeline.transport import HttpResponse, HttpTransport
from azure.keyvault.secrets import SecretClient
import main


class Reply(HttpResponse):
    def __init__(self, request):
        super().__init__(request, None)
        self.status_code = 200
        self.headers = {"content-type": "application/json"}
        self.content_type = "application/json"

    def json(self):
        import json
        return json.loads(self.body())

    def body(self):
        return b'{"value":"synthetic","id":"https://demo.vault.azure.net/secrets/lab/1"}'


class LocalTransport(HttpTransport):
    def open(self): pass
    def close(self): pass
    def __exit__(self, *args): pass

    def send(self, request, **kwargs):
        if request.method != "GET" or "/secrets/lab" not in request.url:
            raise AssertionError("Unexpected vault request")
        return Reply(request)


class VaultTest(unittest.TestCase):
    def test_read(self):
        def client(**kwargs):
            return SecretClient(**kwargs, transport=LocalTransport())
        with patch.object(main, "SecretClient", client), patch.object(main, "get_key_vault_credential"):
            value = main.get_key_vault_secret("https://demo.vault.azure.net", "lab")
        self.assertEqual(value, "synthetic")
