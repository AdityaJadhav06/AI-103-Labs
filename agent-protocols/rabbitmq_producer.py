import pika

connection = pika.BlockingConnection(
    pika.ConnectionParameters("127.0.0.1", socket_timeout=5, blocked_connection_timeout=10)
)
try:
    channel = connection.channel()
    channel.queue_declare(queue="lab.hello", durable=True)
    channel.confirm_delivery()
    channel.basic_publish(exchange="", routing_key="lab.hello", body=b"AI Message", mandatory=True)
    print("Message sent")
finally:
    connection.close()
