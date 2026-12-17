import os

from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient


def get_key_vault_credential() -> DefaultAzureCredential:
	"""Create a credential using the standard Azure identity chain."""
	return DefaultAzureCredential()


def get_key_vault_secret(vault_url: str, secret_name: str) -> str:
	"""Retrieve a secret from Azure Key Vault."""
	credential = get_key_vault_credential()
	client = SecretClient(vault_url=vault_url, credential=credential)
	return client.get_secret(secret_name).value


if __name__ == "__main__":
	vault_url = os.environ["AZURE_KEY_VAULT_URL"]
	secret_name = os.environ["AZURE_KEY_VAULT_SECRET_NAME"]
	secret_value = get_key_vault_secret(vault_url, secret_name)
	print(f"Retrieved secret '{secret_name}' ({len(secret_value)} characters).")
