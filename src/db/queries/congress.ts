import { cache } from "react";
import { db } from "@/db";
import { siteMetaInCta as siteMeta } from "@/db/cta/schema";

export const getSiteMeta = cache(async () => {
  const [row] = await db.select().from(siteMeta).limit(1);
  const congresses = [...(row?.congresses ?? [])].sort((a, b) => b - a);
  return { lastUpdate: row?.lastUpdate ?? null, congresses };
});

export const getLatestCongress = cache(async () => {
  const { congresses } = await getSiteMeta();
  return congresses[0];
});

export const parseCongress = cache(async (value: string) => {
  const n = Number(value);
  const { congresses } = await getSiteMeta();
  return Number.isInteger(n) && congresses.includes(n) ? n : null;
});
