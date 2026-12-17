from kafka import KafkaConsumer

consumer = KafkaConsumer(
    "orders",
    bootstrap_servers="localhost:9092",
    auto_offset_reset="earliest",
    consumer_timeout_ms=3000,
    group_id="ai-agent-group"
)

print("Waiting for orders...")

for message in consumer:
    print("Received:", message.value.decode())
