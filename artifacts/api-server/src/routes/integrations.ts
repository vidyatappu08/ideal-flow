import { Router } from "express";
import { db } from "@workspace/db";
import { integrationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const PLATFORM_URLS: Record<string, string> = {
  instagram: "https://instagram.com",
  youtube: "https://youtube.com",
  pinterest: "https://pinterest.com",
  chatgpt: "https://chat.openai.com",
  tiktok: "https://tiktok.com",
  facebook: "https://facebook.com",
  webhook: "",
};

// GET /integrations
router.get("/integrations", async (req, res) => {
  const items = await db.select().from(integrationsTable);
  res.json(items.map(i => ({
    ...i,
    id: String(i.id),
  })));
});

// POST /integrations/:id/connect
router.post("/integrations/:id/connect", async (req, res) => {
  const id = Number(req.params.id);
  const [item] = await db.select().from(integrationsTable).where(eq(integrationsTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });

  const [updated] = await db.update(integrationsTable).set({
    connected: true,
    connectedAt: new Date(),
    accountUrl: PLATFORM_URLS[item.platform] || "",
    updatedAt: new Date(),
  }).where(eq(integrationsTable.id, id)).returning();

  res.json({ ...updated, id: String(updated.id) });
});

// POST /integrations/:id/disconnect
router.post("/integrations/:id/disconnect", async (req, res) => {
  const id = Number(req.params.id);
  const [updated] = await db.update(integrationsTable).set({
    connected: false,
    connectedAt: null,
    accountName: null,
    updatedAt: new Date(),
  }).where(eq(integrationsTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json({ ...updated, id: String(updated.id) });
});

export default router;
