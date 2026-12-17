# AI-103 Labs

Five classroom projects exploring how software represents text, exchanges messages and explains decisions. Start with two small Python experiments that run offline. The larger projects add APIs, databases and user interfaces.

| Project | Question | What runs |
| --- | --- | --- |
| [Résumé search](resume-search/) | Can a search find related skills without the same wording? | Cosine baseline and an Ollama + MySQL retrieval lab |
| [Agent protocols](agent-protocols/) | How do tools exchange requests and events? | REST, JSON-RPC, gRPC, WebSockets, messaging and MCP examples |
| [FraudShield AI](fraudshield/) | Which observations explain an unusual event? | Three deterministic rules and a separate PostgreSQL design |
| [Fintech platform](fintech-platform/) | How can specialist analyses feed one review? | FastAPI dashboard, mock providers, document ingestion and PDF export |
| [MiniBank](minibank/) | How do account state and identity flow between services? | TypeScript, React and MariaDB prototype |

## Try two examples in a minute

Run from the repository root with Python 3.11 or later. No installation or account is needed beyond Python.

~~~sh
python resume-search/similarity.py "python embeddings"
python fraudshield/demo.py
~~~

The first example ranks three short fictional documents using word counts. The language example scores about 0.707. Compare that with the [learned embedding workflow](resume-search/README.md). The second example prints the reasons why two transactions differ.

## Verification

[See the integration results and repeatable checks](TESTING.md). The examples use synthetic records and local services.

## Working with the labs

Each folder has its own setup instructions. Keep Python environments separate. The [Azure Key Vault exercise](azure-key-vault/) is an optional companion for learning how to retrieve configuration.

Use fictional data and local services. These experiments are for learning. The scores have no validated use in hiring, lending or fraud enforcement. The banking and fintech projects require integration and authorization testing before any deployment.
