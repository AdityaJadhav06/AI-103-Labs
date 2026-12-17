import os
from kafka import KafkaConsumer

consumer = KafkaConsumer(
    "orders",
    bootstrap_servers=os.getenv("KAFKA_BOOTSTRAP_SERVERS", "127.0.0.1:9092"),
    auto_offset_reset="earliest",
    consumer_timeout_ms=10000,
    group_id="ai-agent-group",
)
try:
    for message in consumer:
        print("Received:", message.value.decode())
        break
    else:
        raise SystemExit("No orders received before timeout")
finally:
    consumer.close()
