import { Router } from "express";
import { db } from "@workspace/db";
import { userSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function getOrCreateSettings() {
  const existing = await db.select().from(userSettingsTable).limit(1);
  if (existing.length > 0) return existing[0];

  const [created] = await db.insert(userSettingsTable).values({
    name: "Interior Creator",
    email: "creator@idealflow.io",
    username: "idealflow_creator",
    bio: "Interior design content creator | AI-powered aesthetics",
    theme: "dark",
    language: "en",
    emailNotifications: true,
    pushNotifications: true,
    autoPublish: false,
    defaultPlatforms: ["instagram"],
  }).returning();
  return created;
}

// GET /settings
router.get("/settings", async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({
    ...settings,
    id: String(settings.id),
    defaultPlatforms: (settings.defaultPlatforms as string[]) || [],
  });
});

// PATCH /settings
router.patch("/settings", async (req, res) => {
  const current = await getOrCreateSettings();
  const [updated] = await db.update(userSettingsTable).set({
    ...req.body,
    updatedAt: new Date(),
  }).where(eq(userSettingsTable.id, current.id)).returning();
  res.json({
    ...updated,
    id: String(updated.id),
    defaultPlatforms: (updated.defaultPlatforms as string[]) || [],
  });
});

export default router;
