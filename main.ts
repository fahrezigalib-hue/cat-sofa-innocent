// One Image: The Cat Who Definitely Didn't Touch the Sofa
// Writes the final 1024x1024 PNG to $MAKEFUN_OUTPUT_DIR/entry.png (default /output).
// Node standard library only. The image ships as entry.png beside this file;
// it is read directly and verified against its SHA-256 before writing.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_SHA256 =
  "32aa0bd6ace0493eaa500b0cce1391694cc416cdfa63395a80922f73e6eaa68a";
const EXPECTED_BYTES = 628722;
const PNG_MAGIC_HEX = "89504e470d0a1a0a";

function loadImage(): Buffer {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "entry.png"),
    join(process.cwd(), "entry.png"),
  ];
  for (const path of candidates) {
    if (existsSync(path)) {
      return readFileSync(path);
    }
  }
  throw new Error("entry.png not found beside main.ts or in cwd");
}

function main(): void {
  const png = loadImage();
  const sha = createHash("sha256").update(png).digest("hex");
  if (png.length !== EXPECTED_BYTES || sha !== EXPECTED_SHA256) {
    throw new Error(`image check failed: ${png.length} bytes, sha256 ${sha}`);
  }
  if (png.subarray(0, 8).toString("hex") !== PNG_MAGIC_HEX) {
    throw new Error("entry.png is not a PNG");
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, "entry.png");
  writeFileSync(out, png);
  console.log(`wrote ${out} (${png.length} bytes, sha256 ${sha})`);
}

// The cat sat upright, stared blankly at the camera, one paw still on the
// shredded sofa arm, stuffing in the air. It definitely did not touch it.
main();
