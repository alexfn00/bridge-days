#!/usr/bin/env node
/**
 * Bridge Days — brand icon generator (zero dependencies).
 *
 * Renders the "arch bridging two rest blocks" mark (the same geometry the
 * header LogoMark component inlines) and writes:
 *
 *   app/icon.svg        scalable favicon (amber bg, rounded corners)
 *   app/apple-icon.png  180×180 full-bleed square (iOS applies its own mask)
 *   app/favicon.ico     16/32/48 px PNG-embedded ICO for legacy browsers
 *
 * Usage:
 *   node scripts/generate-icons.mjs [previewPath]
 *
 * The optional argument writes an extra 256 px rounded-corner preview PNG,
 * useful for eyeballing the mark without a browser.
 */
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------- Mark geometry (viewBox 0 0 64 64) — mirrors components/LogoMark.tsx ----------
const AMBER = [245, 158, 11]; // amber-500 #f59e0b — background
const INK = [24, 24, 27]; // zinc-900 #18181b — arch + blocks
const CORNER = 14; // favicon background corner radius
const BLOCKS = [
  { x: 10, y: 35, w: 12, h: 14, r: 3 }, // left rest block (holiday / weekend)
  { x: 42, y: 35, w: 12, h: 14, r: 3 }, // right rest block
];
const ARCH = { cx: 32, cy: 35, r: 16, sw: 7 }; // the bridge: upper semicircle, round caps

const hex = ([r, g, b]) =>
  "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");

// ---------- Shape tests ----------
function inRoundedRect(px, py, s) {
  const dx = Math.abs(px - (s.x + s.w / 2));
  const dy = Math.abs(py - (s.y + s.h / 2));
  if (dx > s.w / 2 || dy > s.h / 2) return false;
  const ex = s.w / 2 - s.r;
  const ey = s.h / 2 - s.r;
  if (dx <= ex || dy <= ey) return true;
  const qx = dx - ex;
  const qy = dy - ey;
  return qx * qx + qy * qy <= s.r * s.r;
}

function inArch(px, py, s) {
  const d = Math.hypot(px - s.cx, py - s.cy);
  if (Math.abs(d - s.r) <= s.sw / 2 && py <= s.cy) return true; // band, upper half
  for (const foot of [s.cx - s.r, s.cx + s.r]) {
    // stroke-linecap="round"
    if (Math.hypot(px - foot, py - s.cy) <= s.sw / 2) return true;
  }
  return false;
}

// ---------- Supersampled rasterizer ----------
function render(size, { bleed = false, ss = 8 } = {}) {
  const out = new Uint8Array(size * size * 4);
  const scale = 64 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let hits = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const gx = (x + (sx + 0.5) / ss) * scale;
          const gy = (y + (sy + 0.5) / ss) * scale;
          let color = null;
          if (bleed || inRoundedRect(gx, gy, { x: 0, y: 0, w: 64, h: 64, r: CORNER })) {
            color = AMBER;
          }
          for (const b of BLOCKS) if (inRoundedRect(gx, gy, b)) color = INK;
          if (inArch(gx, gy, ARCH)) color = INK;
          if (color) {
            rSum += color[0];
            gSum += color[1];
            bSum += color[2];
            hits++;
          }
        }
      }
      if (hits === 0) continue; // fully transparent (rounded favicon corner)
      const i = (y * size + x) * 4;
      const n = ss * ss;
      out[i] = Math.round(rSum / hits);
      out[i + 1] = Math.round(gSum / hits);
      out[i + 2] = Math.round(bSum / hits);
      out[i + 3] = Math.round((255 * hits) / n);
    }
  }
  return out;
}

// ---------- PNG / ICO encoding (node:zlib only) ----------
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(size, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  const stride = size * 4;
  const raw = Buffer.alloc(size * (stride + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(
      raw,
      y * (stride + 1) + 1,
    );
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function encodeIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const e = Buffer.alloc(16);
    e[0] = size >= 256 ? 0 : size;
    e[1] = size >= 256 ? 0 : size;
    e[2] = 0; // palette
    e[3] = 0; // reserved
    e.writeUInt16LE(1, 4); // color planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

// ---------- Emit ----------
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- Bridge Days mark — an arch bridging two rest blocks. Generated by scripts/generate-icons.mjs; keep in sync with components/LogoMark.tsx. -->
  <rect width="64" height="64" rx="${CORNER}" fill="${hex(AMBER)}"/>
${BLOCKS.map(
  (b) =>
    `  <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.r}" fill="${hex(INK)}"/>`,
).join("\n")}
  <path d="M${ARCH.cx - ARCH.r} ${ARCH.cy}A${ARCH.r} ${ARCH.r} 0 0 1 ${ARCH.cx + ARCH.r} ${ARCH.cy}" fill="none" stroke="${hex(INK)}" stroke-width="${ARCH.sw}" stroke-linecap="round"/>
</svg>
`;

writeFileSync(join(ROOT, "app/icon.svg"), svg);
writeFileSync(
  join(ROOT, "app/apple-icon.png"),
  encodePng(180, render(180, { bleed: true })),
);
writeFileSync(
  join(ROOT, "app/favicon.ico"),
  encodeIco([16, 32, 48].map((size) => ({ size, png: encodePng(size, render(size)) }))),
);

if (process.argv[2]) {
  writeFileSync(process.argv[2], encodePng(256, render(256)));
  console.log(`preview → ${process.argv[2]}`);
}
console.log("✅ app/icon.svg, app/apple-icon.png (180×180), app/favicon.ico (16/32/48 px)");
