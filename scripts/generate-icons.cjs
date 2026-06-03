#!/usr/bin/env node
/* 言值 · PWA 图标生成脚本 (Pure Node.js, 无外部依赖)
 * 生成 icon-192.png 和 icon-512.png
 *
 * 设计：暖白背景上的珊瑚红知雀剪影 — 简洁的几何小鸟造型
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ICONS_DIR = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(ICONS_DIR)) {
  fs.mkdirSync(ICONS_DIR, { recursive: true });
}

// ── 颜色 ──────────────────────────────────────
const C_BG    = [0xFF, 0xF8, 0xF5, 255]; // 暖白
const C_BODY  = [0xFF, 0x5E, 0x4D, 255]; // 珊瑚红
const C_EYE   = [0xFF, 0xFF, 0xFF, 255]; // 白眼白
const C_PUPIL = [0x2D, 0x1A, 0x14, 255]; // 深棕瞳孔
const C_BEAK  = [0xFF, 0xB8, 0x3D, 255]; // 橙色小喙
const C_WING  = [0xFF, 0x3B, 0x2A, 255]; // 深红翅膀
const C_BELLY = [0xFF, 0xF0, 0xED, 255]; // 浅粉肚皮

function setPixel(pixels, w, x, y, color) {
  if (x < 0 || x >= w || y < 0 || y >= w) return;
  const i = (y * w + x) * 4;
  pixels[i] = color[0];
  pixels[i + 1] = color[1];
  pixels[i + 2] = color[2];
  pixels[i + 3] = color[3];
}

function fillCircle(pixels, w, cx, cy, r, color) {
  const r2 = r * r;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    const dxMax = Math.sqrt(Math.max(0, r2 - dy * dy));
    for (let dx = -Math.ceil(dxMax); dx <= Math.ceil(dxMax); dx++) {
      const dist2 = dx * dx + dy * dy;
      if (dist2 <= r2) {
        setPixel(pixels, w, Math.round(cx + dx), Math.round(cy + dy), color);
      }
    }
  }
}

function fillEllipse(pixels, w, cx, cy, rx, ry, color) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    const dxMax = rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)));
    for (let dx = -Math.ceil(dxMax); dx <= Math.ceil(dxMax); dx++) {
      setPixel(pixels, w, Math.round(cx + dx), Math.round(cy + dy), color);
    }
  }
}

function fillPolygon(pixels, w, points, color) {
  // 简化 fill：bounding box 扫描线
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [px, py] of points) {
    minX = Math.min(minX, px); maxX = Math.max(maxX, px);
    minY = Math.min(minY, py); maxY = Math.max(maxY, py);
  }
  for (let y = Math.round(minY); y <= Math.round(maxY); y++) {
    for (let x = Math.round(minX); x <= Math.round(maxX); x++) {
      if (pointInPolygon(x, y, points)) {
        setPixel(pixels, w, x, y, color);
      }
    }
  }
}

function pointInPolygon(px, py, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i][0], yi = points[i][1];
    const xj = points[j][0], yj = points[j][1];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * 绘制知雀几何小鸟图形
 * 小鸟面朝右侧（经典侧影），圆润可爱
 */
function drawBird(pixels, size) {
  // 坐标系统基于 [0, 1]，方便缩放
  const s = (x) => Math.round(x * size);
  const cx = 0.5, cy = 0.45;

  // ── 身体（椭圆形）──────────────────────
  fillEllipse(pixels, size, s(0.50), s(0.50), s(0.18), s(0.22), C_BODY);

  // ── 肚皮（浅色椭圆叠加）────────────────
  fillEllipse(pixels, size, s(0.48), s(0.56), s(0.12), s(0.14), C_BELLY);

  // ── 头部（圆）──────────────────────────
  fillCircle(pixels, size, s(0.52), s(0.28), s(0.14), C_BODY);

  // ── 翅膀（右侧三角/椭圆）────────────────
  fillEllipse(pixels, size, s(0.56), s(0.46), s(0.08), s(0.16), C_WING);

  // ── 尾羽（多边形）───────────────────────
  fillPolygon(pixels, size, [
    [s(0.30), s(0.42)],
    [s(0.22), s(0.28)],
    [s(0.28), s(0.48)],
  ], C_BODY);
  fillPolygon(pixels, size, [
    [s(0.28), s(0.40)],
    [s(0.18), s(0.22)],
    [s(0.25), s(0.44)],
  ], C_WING);

  // ── 喙（小三角形）───────────────────────
  fillPolygon(pixels, size, [
    [s(0.64), s(0.26)],
    [s(0.72), s(0.28)],
    [s(0.64), s(0.30)],
  ], C_BEAK);

  // ── 眼睛 ──────────────────────────────
  fillCircle(pixels, size, s(0.56), s(0.25), s(0.035), C_EYE);
  fillCircle(pixels, size, s(0.57), s(0.25), s(0.018), C_PUPIL);

  // ── 小脚（底部两点）─────────────────────
  fillEllipse(pixels, size, s(0.42), s(0.72), s(0.02), s(0.03), C_BEAK);
  fillEllipse(pixels, size, s(0.52), s(0.72), s(0.02), s(0.03), C_BEAK);
}

// ── PNG 编码 ─────────────────────────────────────
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc & 1) ? ((crc >>> 1) ^ 0xEDB88320) : (crc >>> 1);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function createPNGChunk(type, data) {
  const lenB = Buffer.alloc(4);
  lenB.writeUInt32BE(data.length, 0);
  const typeB = Buffer.from(type, 'ascii');
  const crcB = Buffer.alloc(4);
  crcB.writeUInt32BE(crc32(Buffer.concat([typeB, data])), 0);
  return Buffer.concat([lenB, typeB, data, crcB]);
}

function encodePNG(pixels, width, height) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // 位深 8
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // 原始数据（每行前加 filter=0）
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = y * (width * 4 + 1) + 1 + x * 4;
      raw[di] = pixels[si];
      raw[di + 1] = pixels[si + 1];
      raw[di + 2] = pixels[si + 2];
      raw[di + 3] = pixels[si + 3];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    createPNGChunk('IHDR', ihdr),
    createPNGChunk('IDAT', compressed),
    createPNGChunk('IEND', Buffer.alloc(0)),
  ]);
}

function generateIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  // 填充背景
  for (let i = 0; i < size * size; i++) {
    const off = i * 4;
    pixels[off] = C_BG[0];
    pixels[off + 1] = C_BG[1];
    pixels[off + 2] = C_BG[2];
    pixels[off + 3] = C_BG[3];
  }

  drawBird(pixels, size);

  const png = encodePNG(pixels, size, size);
  const filename = `icon-${size}.png`;
  fs.writeFileSync(path.join(ICONS_DIR, filename), png);
  console.log(`  ${filename}: ${png.length} bytes`);
  return png.length;
}

// ── Run ──────────────────────────────────────────
console.log('🐦 言值 · PWA 图标生成');
generateIcon(192);
generateIcon(512);
console.log('✅ Done!');