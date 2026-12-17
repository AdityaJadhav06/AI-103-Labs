# Agent communication labs

Create a separate virtual environment in this directory. Run the commands below with Python 3.11 or later.

~~~sh
python -m pip install -r requirements.txt
python -m unittest test_protocols
python main.py
~~~



| Lab | What to observe |
| --- | --- |
| REST and JSON-RPC | Compare a resource request with a named method call and invalid parameters |
| WebSocket and gRPC | Compare a persistent connection with a typed call defined in employee.proto |
| SQLite and JWT | Inspect local persistence and verification with an ephemeral signing key |
| Webhook | Send an event to a local Flask receiver |
| MQTT and Kafka | Start local brokers on ports 1883 and 9092 first. Launch mqtt_subscriber.py separately. |

For optional labs install requirements-extra.txt. Run rabbitmq_producer.py against local RabbitMQ or register mcp_server.py as a stdio tool in an MCP client. These are teaching examples for loopback use.
