#!/usr/bin/env node
// Points cef-distribution.json (in this checkout only) at our own CEF archive,
// so download-cef.mjs and package-client.mjs verify and record it.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [archivePath, url] = process.argv.slice(2);
if (!archivePath || !url) throw new Error("usage: use-codec-cef.mjs <archive> <release url>");

const manifestPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "cef-distribution.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const archive = path.basename(archivePath);
const expected = `cef_binary_${manifest.cefVersion}_windows32_minimal.tar.bz2`;
if (archive !== expected) throw new Error(`Expected ${expected}, got ${archive}`);

const data = await readFile(archivePath);
Object.assign(manifest, {
  distribution: "minimal",
  codecs: "proprietary (H.264, AAC)",
  archive,
  archiveRoot: archive.replace(/\.tar\.bz2$/, ""),
  url,
  size: data.length,
  sha1: createHash("sha1").update(data).digest("hex"),
  sha256: createHash("sha256").update(data).digest("hex"),
});
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
