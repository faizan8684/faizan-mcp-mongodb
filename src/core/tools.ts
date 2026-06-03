import { FastMCP } from "fastmcp";
import { z } from "zod";
import { MongoClient } from "mongodb";

// Helper to resolve URI from param or env var
function getUri(uri?: string): string {
  const finalUri = uri || process.env.MONGODB_URI;
  if (!finalUri) {
    throw new Error("No MongoDB URI provided. Set MONGODB_URI env var or pass uri parameter.");
  }
  return finalUri;
}

// Helper to get a connected MongoClient
async function getClient(uri?: string): Promise<MongoClient> {
  const client = new MongoClient(getUri(uri));
  await client.connect();
  return client;
}

export function registerTools(server: FastMCP) {

  // ─── LIST COLLECTIONS ───────────────────────────────────────────
  server.addTool({
    name: "list_collections",
    description: "List all collections in a MongoDB database",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
    }),
    execute: async ({ uri, database }) => {
      const client = await getClient(uri);
      try {
        const db = client.db(database);
        const collections = await db.listCollections().toArray();
        return JSON.stringify(collections.map(c => c.name), null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── FIND DOCUMENTS ─────────────────────────────────────────────
  server.addTool({
    name: "find_documents",
    description: "Query documents from a MongoDB collection",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      filter: z.string().describe("JSON filter object e.g. {\"age\": {\"$gt\": 25}}"),
      limit: z.number().optional().describe("Max number of documents to return (default 10)"),
    }),
    execute: async ({ uri, database, collection, filter, limit }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const parsed = JSON.parse(filter || "{}");
        const docs = await col.find(parsed).limit(limit ?? 10).toArray();
        return JSON.stringify(docs, null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── INSERT DOCUMENT ────────────────────────────────────────────
  server.addTool({
    name: "insert_document",
    description: "Insert a single document into a MongoDB collection",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      document: z.string().describe("JSON document to insert e.g. {\"name\": \"Alice\"}"),
    }),
    execute: async ({ uri, database, collection, document }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const parsed = JSON.parse(document);
        const result = await col.insertOne(parsed);
        return JSON.stringify({ insertedId: result.insertedId }, null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── UPDATE DOCUMENTS ───────────────────────────────────────────
  server.addTool({
    name: "update_documents",
    description: "Update documents in a MongoDB collection",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      filter: z.string().describe("JSON filter to match documents"),
      update: z.string().describe("JSON update operator e.g. {\"$set\": {\"status\": \"active\"}}"),
    }),
    execute: async ({ uri, database, collection, filter, update }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const result = await col.updateMany(
          JSON.parse(filter),
          JSON.parse(update)
        );
        return JSON.stringify({
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
        }, null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── DELETE DOCUMENTS ───────────────────────────────────────────
  server.addTool({
    name: "delete_documents",
    description: "Delete documents from a MongoDB collection",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      filter: z.string().describe("JSON filter to match documents to delete"),
    }),
    execute: async ({ uri, database, collection, filter }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const result = await col.deleteMany(JSON.parse(filter));
        return JSON.stringify({ deletedCount: result.deletedCount }, null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── RUN AGGREGATION ────────────────────────────────────────────
  server.addTool({
    name: "run_aggregation",
    description: "Run an aggregation pipeline on a MongoDB collection",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      pipeline: z.string().describe("JSON aggregation pipeline array e.g. [{\"$match\": {\"status\": \"active\"}}, {\"$group\": {\"_id\": \"$category\", \"count\": {\"$sum\": 1}}}]"),
    }),
    execute: async ({ uri, database, collection, pipeline }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const result = await col.aggregate(JSON.parse(pipeline)).toArray();
        return JSON.stringify(result, null, 2);
      } finally {
        await client.close();
      }
    },
  });

  // ─── EXPLAIN QUERY ──────────────────────────────────────────────
  server.addTool({
    name: "explain_query",
    description: "Run explain() on a MongoDB query and return plain-English analysis of index usage and performance",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
      filter: z.string().describe("JSON filter to explain"),
    }),
    execute: async ({ uri, database, collection, filter }) => {
      const client = await getClient(uri);
      try {
        const col = client.db(database).collection(collection);
        const explanation = await col.find(JSON.parse(filter)).explain("executionStats") as any;

        const stage = explanation.executionStats;
        const winningPlan = explanation.queryPlanner.winningPlan;

        const isCollScan = JSON.stringify(winningPlan).includes("COLLSCAN");
        const docsExamined = stage.totalDocsExamined;
        const docsReturned = stage.nReturned;
        const executionTimeMs = stage.executionTimeMillis;

        const tips: string[] = [];

        if (isCollScan) {
          tips.push("⚠️  Full collection scan detected — no index is being used for this query.");
          tips.push(`💡 Consider adding an index on the fields in your filter.`);
        } else {
          tips.push("✅ Index is being used for this query.");
        }

        if (docsExamined > docsReturned * 10) {
          tips.push(`⚠️  Examined ${docsExamined} documents but only returned ${docsReturned} — index may not be selective enough.`);
        }

        if (executionTimeMs > 100) {
          tips.push(`⚠️  Query took ${executionTimeMs}ms — consider optimizing.`);
        } else {
          tips.push(`✅ Query executed in ${executionTimeMs}ms.`);
        }

        return [
          `## Query Analysis`,
          `- Docs examined: ${docsExamined}`,
          `- Docs returned: ${docsReturned}`,
          `- Execution time: ${executionTimeMs}ms`,
          ``,
          `## Recommendations`,
          ...tips,
          ``,
          `## Raw explain output`,
          JSON.stringify(explanation.queryPlanner, null, 2),
        ].join("\n");
      } finally {
        await client.close();
      }
    },
  });

  // ─── GET COLLECTION STATS ───────────────────────────────────────
  server.addTool({
    name: "get_collection_stats",
    description: "Get stats for a MongoDB collection — document count, size, and indexes",
    parameters: z.object({
      uri: z.string().optional().describe("MongoDB connection URI (uses MONGODB_URI env var if not provided)"),
      database: z.string().describe("Database name"),
      collection: z.string().describe("Collection name"),
    }),
    execute: async ({ uri, database, collection }) => {
      const client = await getClient(uri);
      try {
        const db = client.db(database);
        const stats = await db.command({ collStats: collection }) as any;
        const indexes = await db.collection(collection).indexes();
        return JSON.stringify({
          documentCount: stats.count,
          avgDocumentSizeBytes: Math.round(stats.avgObjSize),
          totalSizeBytes: stats.size,
          indexes: indexes.map(i => ({ name: i.name, key: i.key })),
        }, null, 2);
      } finally {
        await client.close();
      }
    },
  });
}