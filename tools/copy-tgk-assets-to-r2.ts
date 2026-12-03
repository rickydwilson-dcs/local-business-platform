#!/usr/bin/env tsx
/**
 * Re-home The Graphic Kings' site assets from the approved prototype's R2 prefix to the
 * production prefix, server-side inside the bucket (no download/upload).
 *
 * Copies only what sites/tgk references: the page images (IMAGE_KEYS), the brand logos and the
 * portfolio full/thumb webp pair for every item in content/portfolio.json. Relative paths under
 * `assets/` are preserved, so the site change is a one-line edit to R2_ASSET_BASE.
 *
 * Never overwrites: a destination key that already exists is skipped and reported. Every copied
 * object is verified to return 200 from the public host before the run reports success.
 *
 * Usage:
 *   npx tsx tools/copy-tgk-assets-to-r2.ts --dry-run   # always first
 *   npx tsx tools/copy-tgk-assets-to-r2.ts
 */
import * as fs from "fs";
import * as dotenv from "dotenv";
import { S3Client, HeadObjectCommand, CopyObjectCommand } from "@aws-sdk/client-s3";
import { IMAGE_KEYS } from "../sites/tgk/lib/content-schemas";

dotenv.config({ path: ".env.local" });

const SRC_PREFIX = "prototypes/2026-11-08_tgk-prototype/assets";
const DST_PREFIX = "tgk";
const PUBLIC_HOST = "pub-a159d5c51e44442897e06986a53dda1d.r2.dev";
const CACHE_CONTROL = "public, max-age=31536000, immutable";
const BRAND_FILES = ["tgk-logo.svg", "ttk-logo.png", "tck-logo.png"];

const dryRun = process.argv.includes("--dry-run");

function relativeKeys(): string[] {
  const portfolio = JSON.parse(fs.readFileSync("sites/tgk/content/portfolio.json", "utf8")) as {
    items: { id: string }[];
  };
  return [
    ...IMAGE_KEYS.map((k) => `img/web/${k}.jpg`),
    ...BRAND_FILES.map((f) => `img/brand/${f}`),
    ...portfolio.items.flatMap((i) => [
      `img/portfolio/full/${i.id}.webp`,
      `img/portfolio/thumb/${i.id}.webp`,
    ]),
  ];
}

async function exists(s3: S3Client, bucket: string, key: string) {
  try {
    const r = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return { ok: true as const, contentType: r.ContentType };
  } catch (e) {
    const status = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404) return { ok: false as const };
    throw e;
  }
}

async function main() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME || "local-business-platform";
  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2_ACCOUNT_ID / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY missing in .env.local"
    );
  }
  const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "";
  if (!publicUrl.includes(PUBLIC_HOST)) {
    throw new Error(
      `NEXT_PUBLIC_R2_PUBLIC_URL host is not ${PUBLIC_HOST}: refusing to run against the wrong bucket`
    );
  }
  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  const rels = relativeKeys();
  const plan: { rel: string; src: string; dst: string; contentType?: string }[] = [];
  const missingSource: string[] = [];
  const alreadyThere: string[] = [];

  for (const rel of rels) {
    const src = `${SRC_PREFIX}/${rel}`;
    const dst = `${DST_PREFIX}/${rel}`;
    const s = await exists(s3, bucket, src);
    if (!s.ok) {
      missingSource.push(src);
      continue;
    }
    if ((await exists(s3, bucket, dst)).ok) {
      alreadyThere.push(dst);
      continue;
    }
    plan.push({ rel, src, dst, contentType: s.contentType });
  }

  console.log(`bucket: ${bucket}`);
  console.log(`referenced assets: ${rels.length}`);
  console.log(`to copy: ${plan.length}`);
  console.log(`destination already exists (skipped): ${alreadyThere.length}`);
  console.log(`MISSING at source: ${missingSource.length}`);
  for (const p of plan.slice(0, 5)) console.log(`  ${p.src} -> ${p.dst}`);
  if (missingSource.length) {
    for (const m of missingSource.slice(0, 20)) console.log(`  MISSING ${m}`);
    throw new Error(`${missingSource.length} referenced assets missing at source: aborting`);
  }
  if (dryRun) {
    console.log("DRY RUN: nothing written");
    return;
  }

  let copied = 0;
  for (const p of plan) {
    await s3.send(
      new CopyObjectCommand({
        Bucket: bucket,
        Key: p.dst,
        CopySource: `${bucket}/${p.src}`,
        MetadataDirective: "REPLACE",
        ContentType: p.contentType,
        CacheControl: CACHE_CONTROL,
      })
    );
    copied++;
  }

  const failures: string[] = [];
  for (const rel of rels) {
    const url = `https://${PUBLIC_HOST}/${DST_PREFIX}/${rel}`;
    const res = await fetch(url, { method: "HEAD" });
    if (res.status !== 200) failures.push(`${res.status} ${url}`);
  }
  console.log(`copied: ${copied}, verified 200: ${rels.length - failures.length}/${rels.length}`);
  if (failures.length) {
    for (const f of failures.slice(0, 20)) console.log(`  ${f}`);
    throw new Error(`${failures.length} destination URLs did not return 200`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
