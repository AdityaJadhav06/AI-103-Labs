import os
from kafka import KafkaProducer

broker = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "127.0.0.1:9092")
producer = KafkaProducer(bootstrap_servers=broker, max_block_ms=15000)
try:
    producer.send("orders", b"New Order").get(timeout=10)
    print("Order published")
finally:
    producer.close(timeout=3)
