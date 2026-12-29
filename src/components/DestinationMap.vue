<template>
  <div class="map-container">
    <div v-if="hasCoords" class="map-wrapper">
      <div ref="mapEl" class="map-canvas"></div>
      <div class="map-info-panel">
        <div class="info-header">
          <span class="info-title">{{ title }}</span>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="info-label">纬度</span>
            <span class="info-value">{{ lat.toFixed(5) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">经度</span>
            <span class="info-value">{{ lng.toFixed(5) }}</span>
          </div>
        </div>
        <div v-if="loadError" class="map-error">{{ loadError }}</div>
        <div class="info-actions">
          <button type="button" class="nav-btn amap" @click="openAmap">
            在高德地图打开
          </button>
        </div>
      </div>
    </div>
    <div v-else class="no-map">
      <p>暂无位置信息</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AMapLoader from "@amap/amap-jsapi-loader";

const props = defineProps({
  latitude: {
    type: [String, Number],
    default: "",
  },
  longitude: {
    type: [String, Number],
    default: "",
  },
  title: {
    type: String,
    default: "景点位置",
  },
  zoom: {
    type: Number,
    default: 14,
  },
});

const mapEl = ref(null);
const loadError = ref("");
let map = null;
let marker = null;
let AMapRef = null;

const lat = computed(() => parseFloat(props.latitude));
const lng = computed(() => parseFloat(props.longitude));
const hasCoords = computed(() => !isNaN(lat.value) && !isNaN(lng.value));

const amapKey = import.meta.env.VITE_AMAP_KEY || "";
const amapSecurity = import.meta.env.VITE_AMAP_SECURITY_CODE || "";

const destroyMap = () => {
  if (map) {
    map.destroy();
    map = null;
    marker = null;
  }
};

const initMap = async () => {
  if (!mapEl.value || !hasCoords.value) return;
  loadError.value = "";

  if (!amapKey) {
    loadError.value = "未配置 VITE_AMAP_KEY";
    return;
  }

  destroyMap();

  try {
    if (amapSecurity) {
      window._AMapSecurityConfig = {
        securityJsCode: amapSecurity,
      };
    }

    if (!AMapRef) {
      AMapRef = await AMapLoader.load({
        key: amapKey,
        version: "2.0",
        plugins: ["AMap.ToolBar", "AMap.Scale"],
      });
    }

    const AMap = AMapRef;
    // 高德使用 [经度, 纬度]
    const center = [lng.value, lat.value];

    map = new AMap.Map(mapEl.value, {
      zoom: props.zoom,
      center,
      viewMode: "2D",
      resizeEnable: true,
    });

    marker = new AMap.Marker({
      position: center,
      title: props.title,
    });
    map.add(marker);

    if (props.title) {
      const safeTitle = String(props.title)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      marker.setLabel({
        direction: "top",
        offset: new AMap.Pixel(0, -8),
        content: `<div class="tg-map-bubble"><span class="tg-map-bubble__text">${safeTitle}</span></div>`,
      });
    }

    map.addControl(new AMap.ToolBar({ position: "RB" }));
    map.addControl(new AMap.Scale({ position: "LB" }));
  } catch (err) {
    loadError.value = err?.message || "高德地图加载失败，请检查 Key / 安全密钥";
  }
};

const openAmap = () => {
  window.open(
    `https://uri.amap.com/marker?position=${lng.value},${
      lat.value
    }&name=${encodeURIComponent(props.title)}`,
    "_blank"
  );
};

onMounted(() => {
  initMap();
});

watch([() => props.latitude, () => props.longitude, () => props.zoom], () => {
  initMap();
});

onBeforeUnmount(() => {
  destroyMap();
});
</script>

<style scoped>
.map-container {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #f5f5f5;
}

.map-wrapper {
  display: flex;
  gap: 16px;
}

.map-canvas {
  flex: 1;
  height: 350px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e5e5e5;
  z-index: 0;
}

.map-info-panel {
  width: 220px;
  background: white;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #eee;
  display: flex;
  flex-direction: column;
}

.info-header {
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.info-title {
  font-size: 15px;
  font-weight: 600;
  color: #222;
  line-height: 1.4;
}

.info-content {
  flex: 1;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 13px;
  color: #666;
}

.info-value {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  font-variant-numeric: tabular-nums;
}

.map-error {
  margin-top: 8px;
  padding: 8px;
  font-size: 12px;
  line-height: 1.4;
  color: #c45656;
  background: #fff1f0;
  border-radius: 6px;
}

.info-actions {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-btn {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  background: #fff;
  color: #333;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.nav-btn:hover {
  background: #f7f7f7;
  border-color: #bbb;
}

.nav-btn.amap:hover {
  border-color: #00b37a;
  color: #00b37a;
}

.no-map {
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}

.no-map p {
  margin: 0;
}

@media (max-width: 768px) {
  .map-wrapper {
    flex-direction: column;
  }

  .map-info-panel {
    width: 100%;
  }
}
</style>

<style>
/* 高德 marker label 挂在地图 DOM 上，需全局样式 */
.amap-marker-label {
  border: none !important;
  background: transparent !important;
  padding: 0 !important;
}

.tg-map-bubble {
  position: relative;
  max-width: 200px;
  padding: 6px 10px;
  background: #111;
  color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
  line-height: 1.35;
}

.tg-map-bubble::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -5px;
  transform: translateX(-50%);
  border-width: 5px 5px 0;
  border-style: solid;
  border-color: #111 transparent transparent;
}

.tg-map-bubble__text {
  display: block;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
