# Verification guide

These checks use disposable databases and synthetic data. The integration run used Windows, Python 3.13 and Node.js 24.

| Lab | Verified path |
| --- | --- |
| [Résumé retrieval](resume-search/) | Five generated PDFs and one DOCX → Ollama nomic-embed-text → 768-element vectors in MySQL 8.4. Two imports kept six rows. The query for PyTorch, NLP and embeddings ranked the machine learning profile first. |
| [Protocols](agent-protocols/) | REST, JSON-RPC, gRPC, WebSocket echo, SQLite, JWT verification, webhook delivery and an MCP stdio tool call. Local MQTT, Kafka and RabbitMQ messages were received and checked. |
| [FraudShield](fraudshield/) | Rule boundaries, account separation and future event exclusion. Loaded all 13 tables and inserted a sample tenant in embedded PostgreSQL using PGlite with pgcrypto. |
| [Fintech](fintech-platform/) | FastAPI and SQLite with mock providers. Tested readable and rejected uploads, eight domain summaries, scoring, approvals, saved results and repeated PDF downloads. |
| [MiniBank](minibank/) | Built both packages. Applied the schema and migration on MariaDB 10.11, seeded a disposable tenant and ran the Node API integration script. |

## Repeat the checks

Run each command in its listed directory after following that project's installation guide.

| Directory | Command |
| --- | --- |
| resume-search | python -m unittest test_similarity |
| agent-protocols | python -m unittest test_protocols |
| fraudshield | python -m unittest test_demo |
| fintech-platform | python -m pytest tests -q |
| minibank/backend | npm run build, then npm test |
| minibank/frontend | npm run build |
| minibank/backend with isolated services | node test/integration.mjs |
| azure-key-vault | python -m unittest test_vault |

The unit suites do not launch external brokers. For the live checks use the setup steps in each folder. No real credentials or datasets are distributed.

## Limits

The optional Azure exercise used the real SDK with a synthetic transport response. The optional Llama explanation, live cloud providers, Docker Compose startup and an interactive browser walkthrough were outside the verified paths. MiniBank ran directly against MariaDB. Treat these projects as local teaching material. They have not undergone production security or compliance certification.
