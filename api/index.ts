import express from "express";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { registerRoutes } from "../server/routes.js";

// Development and Vercel use the same API implementation.
const app = express();
app.use(express.json({ limit: "1mb" }));
const ready = registerRoutes(app);
app.use("/api", (_req, res) => { res.status(404).json({ error: "API endpoint not found" }); });
export default async function handler(req: VercelRequest, res: VercelResponse) {
  await ready;
  return app(req, res);
}
