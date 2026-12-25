import { ref, watch } from "vue";

const STORAGE_KEY = "tg-sidebar-collapsed";
const EXPANDED_WIDTH = "240px";
const COLLAPSED_WIDTH = "64px";

const collapsed = ref(false);
let inited = false;

function applyWidth(isCollapsed) {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty(
    "--tg-sidebar-width",
    isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH
  );
}

function initSidebar() {
  if (inited || typeof window === "undefined") return;
  inited = true;
  try {
    collapsed.value = localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    collapsed.value = false;
  }
  applyWidth(collapsed.value);
}

function toggleSidebar() {
  collapsed.value = !collapsed.value;
}

function setSidebarCollapsed(value) {
  collapsed.value = !!value;
}

watch(collapsed, (val) => {
  applyWidth(val);
  try {
    localStorage.setItem(STORAGE_KEY, val ? "1" : "0");
  } catch {
    /* ignore */
  }
});

export function useSidebar() {
  initSidebar();
  return {
    collapsed,
    toggleSidebar,
    setSidebarCollapsed,
    EXPANDED_WIDTH,
    COLLAPSED_WIDTH,
  };
}
