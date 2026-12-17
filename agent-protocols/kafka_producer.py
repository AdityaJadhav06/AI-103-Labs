from kafka import KafkaProducer

producer = KafkaProducer(
    bootstrap_servers="localhost:9092"
)

producer.send(
    "orders",
    b"New Order"
)

producer.flush()

print("Order published")
