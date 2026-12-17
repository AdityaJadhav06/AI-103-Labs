import asyncio
import websockets


async def main():

    async with websockets.connect(
        "ws://localhost:8765"
    ) as ws:

        await ws.send("Hello")

        response = await ws.recv()

        print(response)


asyncio.run(main())
