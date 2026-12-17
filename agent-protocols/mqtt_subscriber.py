import paho.mqtt.client as mqtt


def on_connect(client, userdata, flags, rc, properties):
    print("Connected to MQTT broker")

    client.subscribe("office/temp")

    print("Subscribed to office/temp")


def on_message(client, userdata, msg):
    print("Received:", msg.payload.decode())


client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)

client.on_connect = on_connect
client.on_message = on_message

client.connect("127.0.0.1", 1883)

client.loop_forever()
