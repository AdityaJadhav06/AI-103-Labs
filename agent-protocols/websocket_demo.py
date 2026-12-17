import asyncio
import websockets


async def hello(ws):
    async for msg in ws:
        print("Client says:", msg)

        await ws.send("Received: " + msg)


async def main():
    async with websockets.serve(
        hello,
        "localhost",
        8765
    ):
        print("WebSocket server running on ws://localhost:8765")

        await asyncio.Future()


asyncio.run(main())
