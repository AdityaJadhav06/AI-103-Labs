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

## Local broker setup

Use an isolated broker on loopback for each exercise. Start the MQTT subscriber before running the publisher. Create the orders topic in Kafka before starting the demo. KAFKA_BOOTSTRAP_SERVERS defaults to 127.0.0.1:9092. The consumer reads one message and exits. RabbitMQ uses a durable lab.hello queue on 127.0.0.1:5672.

The optional MCP lab uses the version 2 Python SDK. A stdio client should discover add_numbers and return 23 for inputs 17 and 6.
