// Trim white margins from a rendered tab and save it at most 1800 px wide, with a small white border.
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/")("sharp");
const [, , src, dst] = process.argv;
const buf = await sharp(src).trim({ background: "#ffffff", threshold: 10 }).toBuffer();
const m = await sharp(buf).metadata();
await sharp(buf).resize({ width: Math.min(m.width, 1800) }).extend({ top: 24, bottom: 24, left: 24, right: 24, background: "#ffffff" }).png({ compressionLevel: 9 }).toFile(dst);
