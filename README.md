# faizan-mcp-mongodb

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0+-47A248)

An MCP (Model Context Protocol) server that connects AI assistants like GitHub Copilot to MongoDB databases. Query collections, analyze performance, and manage documents — all through natural language.

## ✨ Features

- **8 MongoDB Tools** — Full CRUD operations plus aggregation and query analysis
- **Environment Variable Support** — Secure credential handling via `.env`
- **Atlas & Local Support** — Works with MongoDB Atlas or local instances
- **Query Analysis** — Built-in `explain_query` tool with plain-English performance tips
- **Dual Transport** — Run via stdio (local) or HTTP/SSE (network)

## 🛠️ Available Tools

| Tool | Description |
|------|-------------|
| `list_collections` | List all collections in a database |
| `find_documents` | Query documents with filters |
| `insert_document` | Insert a single document |
| `update_documents` | Update documents matching a filter |
| `delete_documents` | Delete documents matching a filter |
| `run_aggregation` | Run aggregation pipelines |
| `explain_query` | Analyze query performance with recommendations |
| `get_collection_stats` | Get collection stats (count, size, indexes) |

## 📋 Prerequisites

- [Bun](https://bun.sh/) runtime installed
- MongoDB Atlas account or local MongoDB instance
- VS Code with GitHub Copilot extension

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone https://github.com/faizan8684/faizan-mcp-mongodb.git
cd faizan-mcp-mongodb
bun install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and add your MongoDB connection string:

```
MONGODB_URI=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net
```

### 3. Add to VS Code

Create or update `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "faizan-mcp-mongodb": {
      "type": "stdio",
      "command": "bun",
      "args": ["run", "start"],
      "cwd": "/path/to/faizan-mcp-mongodb",
      "envFile": "/path/to/faizan-mcp-mongodb/.env"
    }
  }
}
```

### 4. Start and test

1. Open VS Code Command Palette → `MCP: List Servers`
2. Start `faizan-mcp-mongodb`
3. Open Copilot Chat and try:

```
List all collections in the "mydb" database
```

## 💬 Usage Examples

### List collections
```
List all collections in database "ecommerce"
```

### Find documents
```
Find all users where age is greater than 25 in the "users" collection of "myapp" database
```

### Insert a document
```
Insert a new product with name "Widget" and price 29.99 into the "products" collection
```

### Run aggregation
```
Group orders by status and count them in the "orders" collection
```

### Analyze query performance
```
Explain the query for finding users with status "active" in the "users" collection
```

## 📁 Project Structure

```
faizan-mcp-mongodb/
├── src/
│   ├── index.ts              # Stdio entry point
│   ├── server/
│   │   ├── server.ts         # Server setup and registration
│   │   └── http-server.ts    # HTTP/SSE entry point
│   └── core/
│       ├── tools.ts          # MongoDB tool definitions
│       ├── resources.ts      # MCP resources (extensible)
│       └── prompts.ts        # MCP prompts (extensible)
├── .vscode/
│   └── mcp.json              # Local MCP config
├── .env.example              # Environment template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes (or pass per-request) |

### Running Modes

**Stdio mode** (default, for local use):
```bash
bun run start
```

**HTTP/SSE mode** (for network access):
```bash
bun run start:http
# Server runs at http://localhost:3001/sse
```

**Development mode** (auto-reload):
```bash
bun run dev        # stdio
bun run dev:http   # HTTP
```

## 🔒 Security Notes

- Never commit `.env` files with real credentials
- Use `.env.example` as a template for collaborators
- MongoDB credentials are read from environment, not from prompts
- For production, use IP whitelisting in MongoDB Atlas

## 🛣️ Future Roadmap

- [ ] `create_index` tool
- [ ] `drop_collection` tool
- [ ] Schema inference resource
- [ ] Connection pooling
- [ ] Multiple database support

**Contributions welcome!** Feel free to submit a PR if you'd like to tackle any of these before I get to them.

## 📚 Resources

- [Model Context Protocol](https://modelcontextprotocol.io/)
- [FastMCP Framework](https://github.com/punkpeye/fastmcp)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

Built by [Faizan Akhtar](https://github.com/faizan8684) • Part of the [faizan-mcp](https://github.com/faizan8684?tab=repositories&q=faizan-mcp) collection
