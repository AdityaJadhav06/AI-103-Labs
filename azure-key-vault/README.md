# Azure Key Vault

Run the following exercise from this folder. The main.py uses DefaultAzureCredential. Install the requirements.txt, authenticate to your own Azure environment and set AZURE_KEY_VAULT_URL and AZURE_KEY_VAULT_SECRET_NAME. This optional exercise needs an existing vault with read access. No cloud account is needed for the offline examples.

Run python -m unittest test_vault in this folder to exercise the SDK with a local transport. That check does not require an Azure subscription or test the permissions of a real vault.
