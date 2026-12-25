<template>
  <canvas
    ref="canvasRef"
    class="line-field-mark"
    :width="cssWidth * dpr"
    :height="cssHeight * dpr"
    :style="{ width: cssWidth + 'px', height: cssHeight + 'px' }"
    role="img"
    :aria-label="ariaLabel"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @pointerdown="onPointerMove"
  />
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";

const props = defineProps({
  width: { type: Number, default: 280 },
  height: { type: Number, default: 140 },
  cols: { type: Number, default: 60 },
  rows: { type: Number, default: 30 },
  color: { type: String, default: "#111212" },
  ariaLabel: { type: String, default: "Travel Guide 线场标识" },
  interactive: { type: Boolean, default: true },
});

const canvasRef = ref(null);
const cssWidth = ref(props.width);
const cssHeight = ref(props.height);
const dpr =
  typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;

let weights = [];
let rafId = 0;
let visible = true;
let reduceMotion = false;
let springX = 0;
let springY = 0;
let targetX = 0;
let targetY = 0;
let noiseT = 0;
let running = false;

const WEIGHTS = [0.6, 1.2, 2.0, 3.2];

/** 自有 24×24 旅行几何：指南针环 + 路径折线 */
function buildTravelPath() {
  const p = new Path2D();
  // 外环
  p.moveTo(20, 12);
  p.arc(12, 12, 8, 0, Math.PI * 2);
  // 内环
  p.moveTo(16.5, 12);
  p.arc(12, 12, 4.5, 0, Math.PI * 2);
  // 北指针
  p.moveTo(12, 5);
  p.lineTo(13.2, 11);
  p.lineTo(12, 10.2);
  p.lineTo(10.8, 11);
  p.closePath();
  // 南指针
  p.moveTo(12, 19);
  p.lineTo(13, 13);
  p.lineTo(11, 13);
  p.closePath();
  // 路径折线（右下角旅程）
  p.moveTo(3.5, 18.5);
  p.lineTo(7, 15);
  p.lineTo(9.5, 16.5);
  p.lineTo(14, 12.5);
  return p;
}

function sampleLuminance(cols, rows) {
  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return Array.from({ length: cols * rows }, () => 1);

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, cols, rows);
  ctx.fillStyle = "#000";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 0.35;
  const path = buildTravelPath();
  const sx = cols / 24;
  const sy = rows / 24;
  ctx.save();
  ctx.scale(sx, sy);
  ctx.fill(path);
  ctx.stroke(path);
  ctx.restore();

  const { data } = ctx.getImageData(0, 0, cols, rows);
  const out = new Array(cols * rows);
  for (let i = 0; i < out.length; i++) {
    const o = i * 4;
    const lum =
      (data[o] * 0.299 + data[o + 1] * 0.587 + data[o + 2] * 0.114) / 255;
    // 越暗线越粗 → 四档
    const inv = 1 - lum;
    let w = 0;
    if (inv > 0.72) w = 3;
    else if (inv > 0.45) w = 2;
    else if (inv > 0.18) w = 1;
    else w = 0;
    out[i] = w;
  }
  return out;
}

function drawFrame(ctx) {
  const w = cssWidth.value;
  const h = cssHeight.value;
  const cols = props.cols;
  const rows = props.rows;
  const cellW = w / cols;
  const cellH = h / rows;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = props.color;
  ctx.lineCap = "round";

  const ox = springX;
  const oy = springY;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const wi = weights[y * cols + x] ?? 0;
      let lineW = WEIGHTS[wi];
      if (!reduceMotion) {
        const n = Math.sin(noiseT * 0.9 + x * 0.21 + y * 0.17) * 0.15;
        lineW = Math.max(0.4, lineW + n);
      }
      const cx = x * cellW + cellW * 0.5 + ox * (0.35 + wi * 0.08);
      const cy = y * cellH + cellH * 0.5 + oy * (0.35 + wi * 0.08);
      const half = cellH * 0.32;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      ctx.moveTo(cx, cy - half);
      ctx.lineTo(cx, cy + half);
      ctx.stroke();
    }
  }
}

function tick() {
  if (!running || !visible) return;
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (!reduceMotion) {
    noiseT += 0.016;
    // 弹簧回弹
    springX += (targetX - springX) * 0.14;
    springY += (targetY - springY) * 0.14;
    springX *= 0.92;
    springY *= 0.92;
    if (Math.abs(targetX) < 0.01 && Math.abs(targetY) < 0.01) {
      targetX = 0;
      targetY = 0;
    }
  } else {
    springX = 0;
    springY = 0;
    targetX = 0;
    targetY = 0;
  }

  drawFrame(ctx);
  rafId = requestAnimationFrame(tick);
}

function start() {
  if (running) return;
  running = true;
  rafId = requestAnimationFrame(tick);
}

function stop() {
  running = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

function onPointerMove(e) {
  if (!props.interactive || reduceMotion || !visible) return;
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  targetX = nx * 10;
  targetY = ny * 8;
}

function onPointerLeave() {
  targetX = 0;
  targetY = 0;
}

let io = null;
let mq = null;

onMounted(() => {
  weights = sampleLuminance(props.cols, props.rows);
  mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduceMotion = mq.matches;
  const onMq = () => {
    reduceMotion = mq.matches;
    if (reduceMotion) {
      springX = springY = targetX = targetY = 0;
      const canvas = canvasRef.value;
      const ctx = canvas?.getContext("2d");
      if (ctx) drawFrame(ctx);
    }
  };
  mq.addEventListener?.("change", onMq);

  io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    },
    { threshold: 0.05 }
  );
  if (canvasRef.value) io.observe(canvasRef.value);

  const canvas = canvasRef.value;
  const ctx = canvas?.getContext("2d");
  if (ctx) drawFrame(ctx);
  start();
});

onBeforeUnmount(() => {
  stop();
  io?.disconnect();
});

watch(
  () => [props.width, props.height],
  ([w, h]) => {
    cssWidth.value = w;
    cssHeight.value = h;
  }
);
</script>

<style scoped>
.line-field-mark {
  display: block;
  touch-action: none;
  cursor: crosshair;
  border-radius: var(--tg-radius-sm, 10px);
  background: transparent;
}
</style>
