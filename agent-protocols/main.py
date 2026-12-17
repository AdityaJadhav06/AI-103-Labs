import secrets
import subprocess
import sys
from pathlib import Path
BASE = Path(__file__).resolve().parent
import time
import requests


def start_process(script):
    """Start another Python script in the background."""
    return subprocess.Popen(
        [sys.executable, str(BASE / script)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )


def stop_process(process):
    """Stop a background process."""
    if process and process.poll() is None:
        process.terminate()

        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def run_rest():
    print("\n--- REST API ---")

    server = start_process("rest_demo.py")

    try:
        time.sleep(2)

        response = requests.get(
            "http://127.0.0.1:5001/employee", timeout=5
        )

        print("Server response:")
        print(response.json())

    except Exception as e:
        print("REST error:", e)

    finally:
        stop_process(server)


def run_jsonrpc():
    print("\n--- JSON-RPC ---")

    server = start_process("json_rpc_demo.py")

    try:
        time.sleep(2)

        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "add",
            "params": {
                "a": 20,
                "b": 30
            }
        }

        response = requests.post(
            "http://127.0.0.1:5000/rpc",
            json=payload, timeout=5
        )

        print("Server response:")
        print(response.json())

    except Exception as e:
        print("JSON-RPC error:", e)

    finally:
        stop_process(server)


def run_sqlite():
    print("\n--- SQLite ---")

    import sqlite3

    conn = sqlite3.connect(BASE / "company.db")
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS employee (
        id INTEGER PRIMARY KEY,
        name TEXT
    )
    """)

    cur.execute(
        "INSERT OR IGNORE INTO employee VALUES (?, ?)",
        (1, "Rahul")
    )

    conn.commit()

    print("Employees:")

    for row in cur.execute("SELECT * FROM employee"):
        print(row)

    conn.close()


def run_websocket():
    import socket
    server = start_process("websocket_demo.py")
    try:
        for _ in range(100):
            if server.poll() is not None:
                raise RuntimeError("WebSocket server stopped before startup")
            try:
                with socket.create_connection(("localhost", 8765), timeout=0.2):
                    break
            except OSError:
                time.sleep(0.1)
        else:
            raise TimeoutError("WebSocket server did not start")
        subprocess.run([sys.executable, str(BASE / "websocket_client.py")],
                       check=True, timeout=10)
    finally:
        stop_process(server)


def run_grpc():
    print("\n--- gRPC ---")

    server = start_process("grpc_server.py")

    try:
        time.sleep(2)

        result = subprocess.run(
            [sys.executable, str(BASE / "grpc_client.py")],
            capture_output=True,
            text=True
        )

        print(result.stdout)

        if result.stderr:
            print(result.stderr)

    except Exception as e:
        print("gRPC error:", e)

    finally:
        stop_process(server)


def run_client(script):
    try:
        subprocess.run([sys.executable, str(BASE / script)], timeout=40, check=True)
        return True
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError):
        print("Check that the corresponding local broker is available.")
        return False


def run_mqtt():
    print("Start mqtt_subscriber.py and a local MQTT broker first.")
    run_client("mqtt_publisher.py")


def run_kafka():
    if run_client("kafka_producer.py"):
        run_client("kafka_consumer.py")


def run_jwt():
    print("\n--- JWT Authentication ---")

    import jwt
    import datetime

    secret = secrets.token_bytes(32)

    token = jwt.encode(
        {
            "user": "admin",
            "exp": datetime.datetime.now(datetime.timezone.utc)
            + datetime.timedelta(minutes=10)
        },
        secret,
        algorithm="HS256"
    )




    decoded = jwt.decode(
        token,
        secret,
        algorithms=["HS256"]
    )

    print("\nDecoded token:")
    print(decoded)


def run_webhook():
    print("\n--- Webhook ---")

    server = start_process("webhook_demo.py")

    try:
        time.sleep(2)

        response = requests.post(
            "http://127.0.0.1:9000/webhook",
            json={
                "event": "order_created",
                "order_id": 101
            }, timeout=5
        )

        print("Webhook response:")
        print(response.text)

    except Exception as e:
        print("Webhook error:", e)

    finally:
        stop_process(server)


def show_menu():
    print("\n")
    print("=" * 50)
    print("       AGENTIC AI PROTOCOL DEMO")
    print("=" * 50)

    print("1. REST API")
    print("2. JSON-RPC")
    print("3. SQLite")
    print("4. WebSocket")
    print("5. gRPC")
    print("6. MQTT")
    print("7. Kafka")
    print("8. JWT Authentication")
    print("9. Webhook")
    print("0. Exit")

    print("=" * 50)


def main():

    while True:

        show_menu()

        choice = input("Choose a protocol: ").strip()

        if choice == "1":
            run_rest()

        elif choice == "2":
            run_jsonrpc()

        elif choice == "3":
            run_sqlite()

        elif choice == "4":
            run_websocket()

        elif choice == "5":
            run_grpc()

        elif choice == "6":
            run_mqtt()

        elif choice == "7":
            run_kafka()

        elif choice == "8":
            run_jwt()

        elif choice == "9":
            run_webhook()

        elif choice == "0":
            print("\nExiting...")
            break

        else:
            print("\nInvalid choice.")

        input("\nPress Enter to return to menu...")


if __name__ == "__main__":
    main()
