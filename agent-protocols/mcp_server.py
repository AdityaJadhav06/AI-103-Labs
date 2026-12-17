from mcp.server.mcpserver import MCPServer

mcp = MCPServer("Enterprise Agent Demo")


@mcp.tool()
def add_numbers(a: int, b: int) -> int:
    """Add two numbers."""
    return a + b


if __name__ == "__main__":
    mcp.run()
