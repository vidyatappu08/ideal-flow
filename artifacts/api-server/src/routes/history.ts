import { Router } from "express";
import { db } from "@workspace/db";
import { contentTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

// GET /history
router.get("/history", async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const all = await db.select().from(contentTable).orderBy(desc(contentTable.createdAt));
  const total = all.length;
  const items = all.slice(offset, offset + limit).map(item => ({
    id: String(item.id),
    contentId: String(item.id),
    title: item.title,
    contentType: item.contentType,
    thumbnailUrl: item.thumbnailUrl,
    style: item.style,
    prompt: item.prompt,
    likes: item.likes || 0,
    views: item.views || 0,
    saves: item.saves || 0,
    status: item.status,
    platforms: (item.publishedPlatforms as string[]) || [],
    createdAt: item.createdAt,
  }));

  res.json({ items, total, page, limit });
});

// GET /history/stats
router.get("/history/stats", async (req, res) => {
  const all = await db.select().from(contentTable).orderBy(desc(contentTable.createdAt));
  const now = new Date();
  const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const totalGenerated = all.length;
  const thisMonth = all.filter(i => new Date(i.createdAt) > monthAgo).length;
  const thisWeek = all.filter(i => new Date(i.createdAt) > weekAgo).length;

  const styleCounts: Record<string, number> = {};
  for (const item of all) {
    if (item.style) {
      styleCounts[item.style] = (styleCounts[item.style] || 0) + 1;
    }
  }
  const topStyle = Object.entries(styleCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || "Boho";

  const totalEngagement = all.reduce((s, i) => s + (i.likes || 0) + (i.saves || 0), 0);
  const avgEngagement = totalGenerated > 0 ? totalEngagement / totalGenerated : 0;

  res.json({ totalGenerated, thisMonth, thisWeek, topStyle, avgEngagement: Math.round(avgEngagement * 10) / 10 });
});

export default router;
