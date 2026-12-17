import paho.mqtt.publish as publish

publish.single(
    "office/temp",
    "27",
    hostname="127.0.0.1",
    port=1883
)

print("Temperature published")
