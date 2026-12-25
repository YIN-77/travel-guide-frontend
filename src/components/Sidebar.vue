<template>
  <aside class="sidebar" :class="{ collapsed: collapsed }">
    <div class="sidebar-header">
      <div class="logo-mark" aria-hidden="true">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
          <path d="M12 12l4.5-2.5" stroke-linecap="round" />
        </svg>
      </div>
      <div v-show="!collapsed" class="logo-text">
        <span class="logo-eyebrow">Travel Guide</span>
        <h1>旅游指南</h1>
      </div>
      <button
        type="button"
        class="collapse-btn"
        :title="collapsed ? '展开侧栏' : '收起侧栏'"
        :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
        @click="toggleSidebar"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path
            v-if="collapsed"
            d="M9 6l6 6-6 6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            v-else
            d="M15 6l-6 6 6 6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
    <nav class="sidebar-nav">
      <div class="menu-section">
        <div
          v-for="menu in mainMenus"
          :key="menu.id"
          class="menu-item"
          :class="{ active: activeMenu === menu.id, disabled: menu.disabled }"
          :title="collapsed ? menu.name : undefined"
          @click="handleMenuClick(menu)"
        >
          <span class="menu-icon" v-html="menu.icon"></span>
          <span v-show="!collapsed" class="menu-text">{{ menu.name }}</span>
        </div>
      </div>
    </nav>
    <div v-show="!collapsed" class="sidebar-footer">
      <p>Find the structure beneath the journey.</p>
    </div>
  </aside>
</template>

<script setup>
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useSidebar } from "../composables/useSidebar";

const route = useRoute();
const router = useRouter();
const { collapsed, toggleSidebar } = useSidebar();

const icon = {
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>`,
  map: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 4 3 6.5v13L9 17l6 2.5L21 17V4l-6 2.5L9 4z"/><path d="M9 4v13M15 6.5V19.5"/></svg>`,
  route: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 7.5c4 0 3 9 7 9"/></svg>`,
  book: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5V21.5"/></svg>`,
  news: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg>`,
};

const activeMenu = computed(() => {
  const path = route.path;
  if (path === "/") return 1;
  if (path === "/destinations") return 2;
  if (path === "/itinerary") return 3;
  if (path === "/guide") return 4;
  if (path === "/news") return 5;
  if (path === "/profile") return 6;
  return 1;
});

const mainMenus = [
  { id: 1, name: "首页", icon: icon.home, path: "/" },
  { id: 2, name: "景点浏览", icon: icon.map, path: "/destinations" },
  { id: 3, name: "行程规划", icon: icon.route, path: "/itinerary" },
  { id: 4, name: "旅游攻略", icon: icon.book, path: "/guide" },
  { id: 5, name: "旅游资讯", icon: icon.news, path: "/news" },
  { id: 6, name: "个人中心", icon: icon.user, path: "/profile" },
];

const handleMenuClick = (menu) => {
  if (menu.disabled) return;
  router.push(menu.path);
};
</script>

<style scoped>
.sidebar {
  width: var(--tg-sidebar-width, 240px);
  background: var(--tg-paper);
  color: var(--tg-ink);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  height: 100vh;
  overflow: hidden;
  border-right: 1px solid var(--tg-border);
  z-index: 110;
  transition: width 0.22s ease;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--tg-navbar-height, 52px);
  padding: 0 12px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--tg-border);
}

.logo-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--tg-border);
  background: var(--tg-graphite);
  color: var(--tg-cobalt);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-mark svg {
  width: 18px;
  height: 18px;
}

.logo-text {
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.logo-eyebrow {
  display: block;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tg-muted-2);
  margin-bottom: 2px;
  white-space: nowrap;
}

.sidebar-header h1 {
  font-family: var(--tg-font-serif);
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: var(--tg-carbon);
  line-height: 1.2;
  white-space: nowrap;
}

.collapse-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-left: auto;
  flex-shrink: 0;
  border: 1px solid var(--tg-border);
  border-radius: 6px;
  background: var(--tg-paper);
  color: var(--tg-muted);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.collapse-btn:hover {
  color: var(--tg-cobalt);
  border-color: var(--tg-cobalt);
  background: var(--tg-cobalt-soft);
}

.sidebar.collapsed .sidebar-header {
  padding: 0;
  justify-content: center;
  position: relative;
}

.sidebar.collapsed .logo-mark {
  display: none;
}

.sidebar.collapsed .collapse-btn {
  margin-left: 0;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.menu-section {
  padding: 0 12px;
}

.sidebar.collapsed .menu-section {
  padding: 0 8px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 11px 14px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
  border-radius: 10px;
  margin-bottom: 4px;
  border-left: 2px solid transparent;
  color: var(--tg-muted);
}

.sidebar.collapsed .menu-item {
  justify-content: center;
  padding: 11px 0;
  border-left-color: transparent;
}

.menu-item:hover:not(.disabled) {
  background: var(--tg-graphite);
  color: var(--tg-carbon);
}

.menu-item.active {
  background: var(--tg-cobalt-soft);
  color: var(--tg-cobalt);
  border-left-color: var(--tg-cobalt);
}

.sidebar.collapsed .menu-item.active {
  border-left-color: transparent;
}

.menu-item.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.menu-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.sidebar.collapsed .menu-icon {
  margin-right: 0;
}

.menu-text {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.sidebar-footer {
  padding: 16px 18px;
  border-top: 1px solid var(--tg-border);
}

.sidebar-footer p {
  font-size: 11px;
  color: var(--tg-muted-2);
  margin: 0;
  line-height: 1.5;
}

@media (max-width: 1200px) {
  .sidebar {
    display: none !important;
  }
}
</style>
