<template>
  <nav class="mobile-bottom-nav">
    <div
      v-for="menu in menus"
      :key="menu.id"
      class="bottom-nav-item"
      :class="{ active: activeMenu === menu.id }"
      @click="handleClick(menu)"
    >
      <span class="nav-icon" v-html="menu.icon"></span>
      <span class="nav-label">{{ menu.name }}</span>
    </div>
  </nav>
</template>

<script setup>
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";

const route = useRoute();
const router = useRouter();

const icon = {
  home: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>`,
  map: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 4 3 6.5v13L9 17l6 2.5L21 17V4l-6 2.5L9 4z"/><path d="M9 4v13M15 6.5V19.5"/></svg>`,
  route: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 7.5c4 0 3 9 7 9"/></svg>`,
  book: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5V21.5"/></svg>`,
  news: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>`,
};

const activeMenu = computed(() => {
  const path = route.path;
  if (path === "/") return 1;
  if (path === "/destinations") return 2;
  if (path.startsWith("/itinerary")) return 3;
  if (path.startsWith("/guide")) return 4;
  if (path.startsWith("/news")) return 5;
  if (path.startsWith("/profile")) return 6;
  return 1;
});

const menus = [
  { id: 1, name: "首页", icon: icon.home, path: "/" },
  { id: 2, name: "景点", icon: icon.map, path: "/destinations" },
  { id: 3, name: "行程", icon: icon.route, path: "/itinerary" },
  { id: 4, name: "攻略", icon: icon.book, path: "/guide" },
  { id: 5, name: "资讯", icon: icon.news, path: "/news" },
];

const handleClick = (menu) => {
  router.push(menu.path);
};
</script>

<style scoped>
.mobile-bottom-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: var(--tg-paper);
  border-top: 1px solid var(--tg-border);
  padding: 6px 0;
  padding-bottom: env(safe-area-inset-bottom, 6px);
}

.bottom-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex: 1;
  cursor: pointer;
  padding: 4px 0;
  color: var(--tg-muted-2);
  transition: color 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.bottom-nav-item .nav-icon {
  display: inline-flex;
  line-height: 1;
}

.bottom-nav-item .nav-label {
  font-size: 11px;
  font-weight: 500;
}

.bottom-nav-item.active {
  color: var(--tg-cobalt);
}

.bottom-nav-item.active .nav-label {
  font-weight: 600;
}

.bottom-nav-item:active {
  opacity: 0.7;
}

@media (max-width: 768px) {
  .mobile-bottom-nav {
    display: flex;
  }
}
</style>
