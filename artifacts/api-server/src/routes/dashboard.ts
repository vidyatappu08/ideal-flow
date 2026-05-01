import { Router } from "express";
import { db } from "@workspace/db";
import { contentTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

// GET /dashboard/overview
router.get("/dashboard/overview", async (req, res) => {
  const all = await db.select().from(contentTable).orderBy(desc(contentTable.createdAt));
  const totalContent = all.length;
  const totalVideos = all.filter(i => i.contentType === "video").length;
  const totalImages = all.filter(i => i.contentType === "image").length;
  const published = all.filter(i => i.status === "published").length;
  const drafts = all.filter(i => i.status === "draft").length;
  const totalViews = all.reduce((s, i) => s + (i.views || 0), 0);
  const totalLikes = all.reduce((s, i) => s + (i.likes || 0), 0);
  const recentContent = all.slice(0, 6).map(item => ({
    ...item,
    id: String(item.id),
    hashtags: (item.hashtags as string[]) || [],
    publishedPlatforms: (item.publishedPlatforms as string[]) || [],
  }));

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyActivity = days.map((day, i) => ({
    day,
    generated: Math.max(0, Math.floor(Math.random() * 8) + (i === 5 || i === 6 ? 3 : 1)),
    published: Math.max(0, Math.floor(Math.random() * 4)),
  }));

  res.json({
    totalContent,
    totalVideos,
    totalImages,
    published,
    drafts,
    totalViews,
    totalLikes,
    recentContent,
    connectedPlatforms: 2,
    weeklyActivity,
  });
});

export default router;
