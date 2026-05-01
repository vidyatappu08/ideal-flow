import { Router } from "express";
import { db } from "@workspace/db";
import { contentTable } from "@workspace/db";
import { eq, desc, count, sum } from "drizzle-orm";
import { z } from "zod/v4";

const router = Router();

const PINTEREST_SUGGESTIONS = [
  { id: "p1", title: "Japandi Living Room", imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400", style: "japandi", saves: 12400 },
  { id: "p2", title: "Boho Bedroom Sanctuary", imageUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400", style: "boho", saves: 9800 },
  { id: "p3", title: "Modern Minimalist Kitchen", imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400", style: "minimalist", saves: 15600 },
  { id: "p4", title: "Cozy Rustic Den", imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400", style: "rustic", saves: 7200 },
  { id: "p5", title: "Art Deco Dining Room", imageUrl: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400", style: "art_deco", saves: 5400 },
  { id: "p6", title: "Coastal Breeze Bathroom", imageUrl: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400", style: "coastal", saves: 8900 },
];

const STYLE_PRESETS = [
  { id: "s1", name: "Luxury Modern", description: "Editorial photography with warm tones and soft shadows", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300", tags: ["luxury", "warm", "editorial"] },
  { id: "s2", name: "Boho Natural", description: "Earthy textures, rattan, macrame, golden hour lighting", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300", tags: ["boho", "natural", "earthy"] },
  { id: "s3", name: "Japandi Calm", description: "Japanese minimalism meets Scandinavian functionality", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=300", tags: ["japandi", "minimal", "zen"] },
  { id: "s4", name: "Maximalist Glam", description: "Rich jewel tones, bold patterns, statement pieces", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300", tags: ["maximalist", "glam", "bold"] },
  { id: "s5", name: "Industrial Loft", description: "Exposed brick, steel accents, raw concrete textures", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300", tags: ["industrial", "loft", "urban"] },
  { id: "s6", name: "Coastal Retreat", description: "Breezy whites, blues, natural wood and woven textures", category: "Photography", thumbnailUrl: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=300", tags: ["coastal", "beach", "airy"] },
  { id: "s7", name: "2D Illustrated", description: "Flat design, bold outlines, architectural illustration style", category: "2D/Animated", thumbnailUrl: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?w=300", tags: ["2d", "illustrated", "flat"] },
  { id: "s8", name: "3D Render", description: "Photorealistic 3D architectural visualization", category: "3D", thumbnailUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=300", tags: ["3d", "render", "realistic"] },
];

const MUSIC_OPTIONS = [
  { id: "m1", name: "Arijit Singh - Channa Mereya", category: "Bollywood", duration: "4:30" },
  { id: "m2", name: "AR Rahman - Jai Ho", category: "Bollywood", duration: "5:00" },
  { id: "m3", name: "Atif Aslam - Tere Sang Yaara", category: "Bollywood", duration: "3:50" },
  { id: "m4", name: "The Weeknd - Blinding Lights", category: "Hollywood", duration: "3:20" },
  { id: "m5", name: "Billie Eilish - lovely", category: "Hollywood", duration: "3:40" },
  { id: "m6", name: "Doja Cat - Streets", category: "Hollywood", duration: "2:50" },
  { id: "m7", name: "Ambient Chill - Focus Flow", category: "Ambient", duration: "5:00" },
  { id: "m8", name: "Lo-Fi Beats - Study Vibes", category: "Ambient", duration: "4:00" },
];

const AI_CAPTIONS: Record<string, string[]> = {
  living_room: [
    "Transform your space with these stunning living room ideas \u2014 warm tones, plush textures, and curated details that make every corner feel intentional.",
    "This is what happens when function meets soul. A living room that holds you.",
    "Design isn't decoration. It's how a space makes you feel. And this? This feels like home.",
  ],
  kitchen: [
    "The kitchen is the heart of the home, and this one? Pure art. Marble, light, and morning coffee perfection.",
    "When your kitchen looks this good, you actually want to cook in it.",
    "Minimalist doesn't mean cold. It means intentional. This kitchen proves it.",
  ],
  bedroom: [
    "Your bedroom should be your sanctuary. These tones, these textures \u2014 pure rest energy.",
    "Sleep better in a room that was designed for it. Boho meets serene.",
    "Golden hour, rattan details, and a bedroom that feels like a warm hug.",
  ],
};

function getAiCaption(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes("kitchen")) return AI_CAPTIONS.kitchen[Math.floor(Math.random() * 3)];
  if (lower.includes("bed")) return AI_CAPTIONS.bedroom[Math.floor(Math.random() * 3)];
  return AI_CAPTIONS.living_room[Math.floor(Math.random() * 3)];
}

function getHashtags(prompt: string, style?: string): string[] {
  const base = ["#InteriorDesign", "#HomeDecor", "#IDEALFLOWCreator", "#DesignInspiration", "#AestheticHome"];
  const styleMap: Record<string, string[]> = {
    boho: ["#BohoDecor", "#BohemianHome", "#EarthyVibes"],
    minimalist: ["#MinimalistHome", "#MinimalDesign", "#LessIsMore"],
    japandi: ["#Japandi", "#JapandiStyle", "#ZenHome"],
    luxury: ["#LuxuryHome", "#LuxuryInteriors", "#EditorialDesign"],
    coastal: ["#CoastalHome", "#BeachHouse", "#CoastalVibes"],
    rustic: ["#RusticDecor", "#FarmhouseStyle", "#CottageLiving"],
  };
  const styleKey = (style || "").toLowerCase();
  const extra = styleMap[styleKey] || ["#HomeInspo", "#DesignGoals", "#StyleYourSpace"];
  return [...base, ...extra].slice(0, 8);
}

const THUMBNAIL_URLS = [
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600",
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
  "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600",
  "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600",
  "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=600",
];

// Free stock interior-style video URLs (no CORS issues)
const VIDEO_URLS = [
  "https://assets.mixkit.co/videos/preview/mixkit-cozy-bedroom-with-a-wooden-wall-41894-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-a-beautiful-girl-is-looking-at-a-window-and-talking-on-43027-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-panning-shot-of-a-decorated-office-space-42397-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-zoom-in-on-a-desktop-setup-42401-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-interior-of-a-house-seen-through-a-wooden-door-42975-large.mp4",
  "https://assets.mixkit.co/videos/preview/mixkit-woman-at-home-sitting-at-a-table-by-a-window-43107-large.mp4",
];

const VIDEO_THUMBNAILS = [
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600",
  "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600",
  "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600",
];

// POST /automation/generate
router.post("/automation/generate", async (req, res) => {
  const body = req.body;
  const prompt = body.prompt || "Interior design content";
  const contentType = body.contentType || "image";
  const style = body.style || "modern";

  const isVideo = contentType === "video";
  const randomIdx = Math.floor(Math.random() * (isVideo ? VIDEO_URLS.length : THUMBNAIL_URLS.length));
  const mediaUrl = isVideo ? VIDEO_URLS[randomIdx] : THUMBNAIL_URLS[Math.floor(Math.random() * THUMBNAIL_URLS.length)];
  const thumbnailUrl = isVideo ? VIDEO_THUMBNAILS[randomIdx % VIDEO_THUMBNAILS.length] : mediaUrl;

  const aiCaption = getAiCaption(prompt);
  const hashtags = getHashtags(prompt, style);

  const title = `${style.charAt(0).toUpperCase() + style.slice(1)} ${isVideo ? "Reel" : "Image"} — ${prompt.slice(0, 40)}`;

  const [inserted] = await db.insert(contentTable).values({
    title,
    prompt,
    contentType: contentType as "image" | "video",
    status: "draft",
    mediaUrl,
    thumbnailUrl,
    videoFormat: body.videoFormat,
    videoDuration: body.videoDuration,
    style,
    aiCaption,
    hashtags,
    publishedPlatforms: [],
    likes: Math.floor(Math.random() * 500),
    views: Math.floor(Math.random() * 5000),
    saves: Math.floor(Math.random() * 300),
    generationSettings: body,
  }).returning();

  res.status(201).json({
    id: String(inserted.id),
    status: "completed",
    message: "Content generated successfully",
  });
});

// GET /automation/pinterest-suggestions
router.get("/automation/pinterest-suggestions", (req, res) => {
  const query = (req.query.query as string || "").toLowerCase();
  const filtered = query
    ? PINTEREST_SUGGESTIONS.filter(s =>
        s.title.toLowerCase().includes(query) || s.style.includes(query)
      )
    : PINTEREST_SUGGESTIONS;
  res.json(filtered.length ? filtered : PINTEREST_SUGGESTIONS);
});

// GET /automation/style-presets
router.get("/automation/style-presets", (req, res) => {
  res.json(STYLE_PRESETS);
});

// GET /content
router.get("/content", async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const typeFilter = req.query.type as string;
  const statusFilter = req.query.status as string;
  const offset = (page - 1) * limit;

  let query = db.select().from(contentTable).orderBy(desc(contentTable.createdAt));

  const allItems = await db.select().from(contentTable).orderBy(desc(contentTable.createdAt));
  const filtered = allItems.filter(item => {
    if (typeFilter && typeFilter !== "all" && item.contentType !== typeFilter) return false;
    if (statusFilter && statusFilter !== "all" && item.status !== statusFilter) return false;
    return true;
  });

  const items = filtered.slice(offset, offset + limit).map(item => ({
    ...item,
    id: String(item.id),
    hashtags: (item.hashtags as string[]) || [],
    publishedPlatforms: (item.publishedPlatforms as string[]) || [],
  }));

  res.json({ items, total: filtered.length, page, limit });
});

// GET /content/summary
router.get("/content/summary", async (req, res) => {
  const all = await db.select().from(contentTable);
  const totalGenerated = all.length;
  const totalVideos = all.filter(i => i.contentType === "video").length;
  const totalImages = all.filter(i => i.contentType === "image").length;
  const totalPublished = all.filter(i => i.status === "published").length;
  const totalDrafts = all.filter(i => i.status === "draft").length;
  const totalViews = all.reduce((s, i) => s + (i.views || 0), 0);
  const totalLikes = all.reduce((s, i) => s + (i.likes || 0), 0);
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyGenerated = all.filter(i => new Date(i.createdAt) > oneWeekAgo).length;

  res.json({ totalGenerated, totalVideos, totalImages, totalPublished, totalDrafts, totalViews, totalLikes, weeklyGenerated });
});

// GET /content/:id
router.get("/content/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [item] = await db.select().from(contentTable).where(eq(contentTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json({
    ...item,
    id: String(item.id),
    hashtags: (item.hashtags as string[]) || [],
    publishedPlatforms: (item.publishedPlatforms as string[]) || [],
  });
});

// PATCH /content/:id
router.patch("/content/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body;
  const [updated] = await db.update(contentTable).set({
    ...body,
    updatedAt: new Date(),
  }).where(eq(contentTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json({
    ...updated,
    id: String(updated.id),
    hashtags: (updated.hashtags as string[]) || [],
    publishedPlatforms: (updated.publishedPlatforms as string[]) || [],
  });
});

// DELETE /content/:id
router.delete("/content/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(contentTable).where(eq(contentTable.id, id));
  res.status(204).send();
});

// POST /content/:id/publish
router.post("/content/:id/publish", async (req, res) => {
  const id = Number(req.params.id);
  const { platforms } = req.body;
  const [updated] = await db.update(contentTable).set({
    status: "published",
    publishedPlatforms: platforms || [],
    updatedAt: new Date(),
  }).where(eq(contentTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  res.json({
    ...updated,
    id: String(updated.id),
    hashtags: (updated.hashtags as string[]) || [],
    publishedPlatforms: (updated.publishedPlatforms as string[]) || [],
  });
});

// POST /content/:id/regenerate
router.post("/content/:id/regenerate", async (req, res) => {
  const id = Number(req.params.id);
  const [original] = await db.select().from(contentTable).where(eq(contentTable.id, id));
  if (!original) return res.status(404).json({ error: "Not found" });

  const isVideoRegen = original.contentType === "video";
  const regenIdx = Math.floor(Math.random() * (isVideoRegen ? VIDEO_URLS.length : THUMBNAIL_URLS.length));
  const regenMediaUrl = isVideoRegen ? VIDEO_URLS[regenIdx] : THUMBNAIL_URLS[Math.floor(Math.random() * THUMBNAIL_URLS.length)];
  const regenThumbUrl = isVideoRegen ? VIDEO_THUMBNAILS[regenIdx % VIDEO_THUMBNAILS.length] : regenMediaUrl;
  const [regenerated] = await db.insert(contentTable).values({
    title: `${original.title} (Regenerated)`,
    prompt: original.prompt,
    contentType: original.contentType as "image" | "video",
    status: "draft",
    mediaUrl: regenMediaUrl,
    thumbnailUrl: regenThumbUrl,
    videoFormat: original.videoFormat,
    videoDuration: original.videoDuration,
    style: original.style,
    aiCaption: getAiCaption(original.prompt),
    hashtags: (original.hashtags as string[]) || [],
    publishedPlatforms: [],
    likes: 0,
    views: 0,
    saves: 0,
    generationSettings: (original.generationSettings as Record<string, unknown>) || {},
  }).returning();

  res.status(201).json({
    ...regenerated,
    id: String(regenerated.id),
    hashtags: (regenerated.hashtags as string[]) || [],
    publishedPlatforms: (regenerated.publishedPlatforms as string[]) || [],
  });
});

export default router;
