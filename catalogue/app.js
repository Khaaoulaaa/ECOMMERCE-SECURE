import express from "express";
import { MongoClient } from "mongodb";
import client from "prom-client";
import { createClient } from "redis";

const app = express();
const port = Number(process.env.PORT || 4000);
const mongoUrl = process.env.MONGO_URL || "mongodb://mongodb:27017/catalogue";
const redisUrl = process.env.REDIS_URL || "redis://redis:6379";

app.use(express.json({ limit: "32kb" }));

const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });

const mongo = new MongoClient(mongoUrl);
const redis = createClient({ url: redisUrl });

let products;

async function connect() {
  await mongo.connect();
  products = mongo.db().collection("products");
  await products.createIndex({ sku: 1 }, { unique: true });
  await redis.connect();
}

app.get("/health", (_req, res) => {
  res.json({ service: "catalogue", status: "ok" });
});

app.get("/products", async (_req, res, next) => {
  try {
    const cached = await redis.get("products");
    if (cached) {
      res.json(JSON.parse(cached));
      return;
    }

    const result = await products.find({}, { projection: { _id: 0 } }).limit(50).toArray();
    await redis.set("products", JSON.stringify(result), { EX: 30 });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

app.post("/products", async (req, res, next) => {
  try {
    const { sku, name, price } = req.body;
    if (!sku || !name || typeof price !== "number") {
      res.status(400).json({ error: "sku, name and numeric price are required" });
      return;
    }

    await products.insertOne({ sku, name, price, createdAt: new Date() });
    await redis.del("products");
    res.status(201).json({ sku, name, price });
  } catch (error) {
    next(error);
  }
});

app.get("/metrics", async (_req, res) => {
  res.set("Content-Type", registry.contentType);
  res.end(await registry.metrics());
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "internal error" });
});

connect()
  .then(() => {
    app.listen(port, () => console.log(`catalogue-api listening on ${port}`));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
