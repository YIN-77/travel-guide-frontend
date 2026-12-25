<template>
  <header class="navbar">
    <div class="navbar-content">
      <div class="navbar-left">
        <div class="navbar-search">
          <div class="search-input-wrapper">
            <span class="search-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
              </svg>
            </span>
            <input
              type="text"
              class="navbar-search-input"
              placeholder="搜索目的地、攻略、行程..."
              v-model="searchQuery"
              @input="handleSearchInput"
              @keyup.enter="handleSearch"
              @focus="showSearchPanel = true"
              @blur="hideSuggestions"
            />
            <button class="search-btn" @click="handleSearch">搜索</button>
          </div>

          <!-- 搜索下拉面板 -->
          <div v-if="showSearchPanel" class="search-panel">
            <!-- 搜索建议（有输入时显示） -->
            <div
              v-if="searchQuery.trim() && searchSuggestions.length > 0"
              class="search-suggestions"
            >
              <div
                v-for="dest in searchSuggestions"
                :key="dest.id"
                class="suggestion-item"
                @mousedown.prevent="selectSuggestion(dest)"
              >
                <img
                  :src="processImageUrl(dest.image)"
                  :alt="dest.name"
                  class="suggestion-img"
                />
                <div class="suggestion-info">
                  <div class="suggestion-name">{{ dest.name }}</div>
                  <div class="suggestion-location">{{ dest.location }}</div>
                </div>
              </div>
            </div>

            <!-- 搜索历史 + 热门搜索（输入为空时显示） -->
            <div v-if="!searchQuery.trim()" class="search-panel-content">
              <!-- 搜索历史 -->
              <div v-if="searchHistory.length > 0" class="search-section-block">
                <div class="search-section-header">
                  <span class="search-section-title">搜索历史</span>
                  <button
                    class="clear-all-btn"
                    @mousedown.prevent="clearSearchHistory"
                  >
                    清除全部
                  </button>
                </div>
                <div class="history-list">
                  <div
                    v-for="(item, index) in searchHistory"
                    :key="index"
                    class="history-item"
                    @mousedown.prevent="searchFromHistory(item)"
                  >
                    <span class="history-text">{{ item }}</span>
                    <button
                      class="history-delete-btn"
                      @mousedown.prevent.stop="removeSearchHistory(index)"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </div>

              <!-- 热门搜索 -->
              <div v-if="hotSearches.length > 0" class="search-section-block">
                <div class="search-section-header">
                  <span class="search-section-title">热门搜索</span>
                </div>
                <div class="hot-tags">
                  <span
                    v-for="item in hotSearches"
                    :key="item.id"
                    class="hot-tag"
                    @mousedown.prevent="searchFromHot(item.keyword)"
                  >
                    {{ item.keyword }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="navbar-right">
        <div v-if="authStore.isUserLoggedIn" class="user-menu">
          <router-link to="/itinerary" class="itinerary-btn" title="我的行程">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M7 7h10"
              />
            </svg>
            <span>行程</span>
          </router-link>
          <router-link
            to="/profile?tab=notifications"
            class="notification-btn"
            title="消息通知"
            @click="onNotificationClick"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span v-if="unreadCount > 0" class="notification-badge">{{
              unreadCount > 99 ? "99+" : unreadCount
            }}</span>
          </router-link>
          <router-link to="/profile" class="user-info">
            <div class="user-avatar">
              <img
                v-if="authStore.user?.avatar"
                :src="processAvatarUrl(authStore.user.avatar)"
                alt="头像"
              />
              <span v-else>{{
                (authStore.user?.nickname || authStore.user?.username || "U")
                  .charAt(0)
                  .toUpperCase()
              }}</span>
            </div>
            <span class="user-name">{{
              authStore.user?.nickname || authStore.user?.username
            }}</span>
            <span
              class="level-badge-mini"
              :class="'level-' + (authStore.user?.level || 1)"
              :title="levelName"
              >{{ levelIcon }}</span
            >
          </router-link>
          <button class="logout-btn" @click="handleLogout">退出</button>
        </div>

        <div v-else class="auth-buttons">
          <button class="auth-btn" @click="showAuthModal = true">
            登录 / 注册
          </button>
        </div>
        <!-- 移动端菜单按钮 -->
        <button class="mobile-menu-btn" @click="toggleMobileMenu">
          <span class="menu-line" :class="{ open: mobileMenuOpen }"></span>
        </button>
      </div>

      <!-- 移动端菜单 -->
      <div
        v-if="mobileMenuOpen"
        class="mobile-menu-overlay"
        @click="mobileMenuOpen = false"
      >
        <div class="mobile-menu" @click.stop>
          <div
            v-for="menu in mobileMenus"
            :key="menu.id"
            class="mobile-menu-item"
            @click="navigateMobile(menu)"
          >
            <span class="mobile-menu-icon" v-html="menu.icon"></span>
            <span class="mobile-menu-text">{{ menu.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <AuthModal
      v-if="showAuthModal"
      @close="showAuthModal = false"
      @success="onAuthSuccess"
    />
  </header>
</template>

<script setup>
import { ref, onMounted, watch, computed } from "vue";
import { useAuthStore } from "../stores/auth";
import AuthModal from "./AuthModal.vue";
import { useRouter } from "vue-router";
import { notificationAPI } from "../api/notifications";
import { destinationAPI } from "../api/destinations";
import { searchAPI } from "../api/search";
import { useSharedDestinations } from "../composables/useSharedDestinations";

const authStore = useAuthStore();
const router = useRouter();
const showAuthModal = ref(false);
const { destinations: sharedDestinations, loaded: sharedLoaded } =
  useSharedDestinations();
const unreadCount = ref(0);
const searchQuery = ref("");
const showSuggestions = ref(false);
const searchSuggestions = ref([]);
const allDestinations = ref([]);
const mobileMenuOpen = ref(false);

const allSearchDestinations = computed(() => {
  // 优先使用共享数据（从首页加载的），否则使用本地加载的
  if (sharedLoaded.value && sharedDestinations.value.length > 0) {
    return sharedDestinations.value;
  }
  return allDestinations.value;
});

const levelNames = [
  "",
  "初级旅行者",
  "背包客",
  "旅行达人",
  "资深玩家",
  "环球旅行家",
  "至尊旅行家",
];
const levelLabels = ["", "L1", "L2", "L3", "L4", "L5", "L6"];

const levelName = computed(() => {
  const level = authStore.user?.level || 1;
  return levelNames[level] || "初级旅行者";
});

const levelIcon = computed(() => {
  const level = authStore.user?.level || 1;
  return levelLabels[level] || "L1";
});
const searchHistory = ref([]);
const hotSearches = ref([]);
const showSearchPanel = ref(false);

const mobileIcon = {
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>`,
  map: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 4 3 6.5v13L9 17l6 2.5L21 17V4l-6 2.5L9 4z"/><path d="M9 4v13M15 6.5V19.5"/></svg>`,
  route: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 7.5c4 0 3 9 7 9"/></svg>`,
  book: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5V21.5"/></svg>`,
  news: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg>`,
};

const mobileMenus = [
  { id: 1, name: "首页", icon: mobileIcon.home, path: "/" },
  { id: 2, name: "景点浏览", icon: mobileIcon.map, path: "/destinations" },
  { id: 3, name: "行程规划", icon: mobileIcon.route, path: "/itinerary" },
  { id: 4, name: "旅游攻略", icon: mobileIcon.book, path: "/guide" },
  { id: 5, name: "旅游资讯", icon: mobileIcon.news, path: "/news" },
  { id: 6, name: "个人中心", icon: mobileIcon.user, path: "/profile" },
];

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value;
};

const navigateMobile = (menu) => {
  mobileMenuOpen.value = false;
  router.push(menu.path);
};

const processAvatarUrl = (url) => {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  return `http://localhost:3000${url.startsWith("/") ? "" : "/"}${url}`;
};

const fetchUnreadCount = async () => {
  if (!authStore.isUserLoggedIn) {
    unreadCount.value = 0;
    return;
  }
  try {
    const res = await notificationAPI.getUnreadCount();
    if (res.code === 200) {
      unreadCount.value = res.data.unreadCount;
    }
  } catch (error) {
    console.error("获取未读消息失败:", error);
  }
};

const handleLogout = () => {
  authStore.logout();
  unreadCount.value = 0;
  router.push("/");
};

const handleSearch = () => {
  showSearchPanel.value = false;
  if (searchQuery.value.trim()) {
    const keyword = searchQuery.value.trim();
    saveSearchHistory(keyword);
    router.push({ path: "/", query: { search: keyword } });
  } else {
    router.push("/");
  }
};

const searchFromHistory = (keyword) => {
  searchQuery.value = keyword;
  showSearchPanel.value = false;
  saveSearchHistory(keyword);
  router.push({ path: "/", query: { search: keyword } });
};

const searchFromHot = (keyword) => {
  searchQuery.value = keyword;
  showSearchPanel.value = false;
  saveSearchHistory(keyword);
  router.push({ path: "/", query: { search: keyword } });
};

const handleSearchInput = () => {
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    searchSuggestions.value = allSearchDestinations.value
      .filter(
        (dest) =>
          dest.name.toLowerCase().includes(query) ||
          dest.location.toLowerCase().includes(query)
      )
      .slice(0, 6);
    showSearchPanel.value = true;
  } else {
    searchSuggestions.value = [];
    showSearchPanel.value = true;
  }
};

const hideSuggestions = () => {
  setTimeout(() => {
    showSearchPanel.value = false;
  }, 200);
};

const selectSuggestion = (dest) => {
  showSearchPanel.value = false;
  searchQuery.value = "";
  searchSuggestions.value = [];
  router.push({ path: "/", query: { id: dest.id } });
};

const processImageUrl = (url) => {
  if (!url) return "https://via.placeholder.com/60x60?text=No+Image";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  return `http://localhost:3000${url.startsWith("/") ? "" : "/"}${url}`;
};

const loadDestinations = async () => {
  try {
    const res = await destinationAPI.getList({ page: 1, limit: 100 });
    if (res.code === 200) {
      allDestinations.value = res.data.list;
    }
  } catch (error) {
    console.error("加载景点列表失败:", error);
  }
};

// 搜索历史管理
const loadSearchHistory = () => {
  try {
    const history = localStorage.getItem("search_history");
    if (history) {
      searchHistory.value = JSON.parse(history).slice(0, 5);
    }
  } catch (e) {
    console.error("加载搜索历史失败:", e);
    searchHistory.value = [];
  }
};

const saveSearchHistory = (keyword) => {
  try {
    const history = JSON.parse(localStorage.getItem("search_history") || "[]");
    // 去重：如果已存在，先移除
    const filtered = history.filter((item) => item !== keyword);
    // 添加到开头
    filtered.unshift(keyword);
    // 最多存 10 条
    const saved = filtered.slice(0, 10);
    localStorage.setItem("search_history", JSON.stringify(saved));
    // 更新显示（仅显示最近 5 条）
    searchHistory.value = saved.slice(0, 5);
  } catch (e) {
    console.error("保存搜索历史失败:", e);
  }
};

const removeSearchHistory = (index) => {
  try {
    const history = JSON.parse(localStorage.getItem("search_history") || "[]");
    history.splice(index, 1);
    localStorage.setItem("search_history", JSON.stringify(history));
    searchHistory.value = history.slice(0, 5);
  } catch (e) {
    console.error("删除搜索历史失败:", e);
  }
};

const clearSearchHistory = () => {
  localStorage.removeItem("search_history");
  searchHistory.value = [];
};

// 加载热门搜索
const loadHotSearches = async () => {
  try {
    const res = await searchAPI.getHotSearches();
    if (res.code === 200) {
      hotSearches.value = res.data || [];
    }
  } catch (error) {
    console.error("加载热门搜索失败:", error);
  }
};

const onAuthSuccess = () => {
  // 登录或注册成功后，获取未读消息
  fetchUnreadCount();
};

const onNotificationClick = () => {
  // 点击通知后，3秒后刷新未读数量（假设用户会查看一些通知）
  setTimeout(fetchUnreadCount, 3000);
};

// 监听登录状态变化
watch(
  () => authStore.isUserLoggedIn,
  () => {
    fetchUnreadCount();
  }
);

onMounted(() => {
  fetchUnreadCount();
  // 只在共享数据不可用时才独立加载（兜底）
  if (!sharedLoaded.value || sharedDestinations.value.length === 0) {
    loadDestinations();
  }
  loadSearchHistory();
  loadHotSearches();
  // 每30秒刷新一次未读消息
  setInterval(fetchUnreadCount, 30000);
});
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: var(--tg-navbar-height, 52px);
  background: var(--tg-paper);
  border-bottom: 1px solid var(--tg-border);
}

.navbar-content {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-left: calc(var(--tg-sidebar-width, 240px) + 20px);
  transition: padding-left 0.22s ease;
}

@media (max-width: 1200px) {
  .navbar-content {
    padding-left: 24px;
  }
}

.navbar-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  margin-right: 20px;
}

.navbar-search {
  position: relative;
  flex: 1;
  width: 100%;
  max-width: 920px;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  color: var(--tg-muted-2);
  z-index: 1;
}

.navbar-search-input {
  width: 100%;
  height: 34px;
  padding: 0 84px 0 38px;
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius-sm);
  font-size: 13px;
  background: var(--tg-graphite);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.navbar-search-input:focus {
  outline: none;
  border-color: var(--tg-cobalt);
  background: var(--tg-paper);
}

.navbar-search-input::placeholder {
  color: var(--tg-muted-2);
}

.search-btn {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  height: 26px;
  padding: 0 12px;
  background: var(--tg-carbon);
  color: var(--tg-paper);
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
  z-index: 1;
}

.search-btn:hover {
  background: var(--tg-cobalt);
}

.search-suggestions {
  max-height: 400px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
  border-bottom: 1px solid var(--tg-border);
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background: var(--tg-graphite);
}

.suggestion-img {
  width: 48px;
  height: 48px;
  border-radius: var(--tg-radius-sm);
  object-fit: cover;
  flex-shrink: 0;
}

.suggestion-info {
  flex: 1;
  min-width: 0;
}

.suggestion-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--tg-carbon);
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-location {
  font-size: 12px;
  color: var(--tg-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 搜索下拉面板 */
.search-panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: var(--tg-paper);
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius);
  z-index: 1000;
  overflow: hidden;
}

.search-panel-content {
  padding: 16px;
}

.search-section-block {
  margin-bottom: 16px;
}

.search-section-block:last-child {
  margin-bottom: 0;
}

.search-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.search-section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--tg-muted);
}

.clear-all-btn {
  background: none;
  border: none;
  color: var(--tg-muted-2);
  font-size: 12px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.clear-all-btn:hover {
  color: #ef4444;
  background: #fef2f2;
}

.history-list {
  display: flex;
  flex-direction: column;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: var(--tg-radius-sm);
  cursor: pointer;
  transition: background 0.2s ease;
}

.history-item:hover {
  background: var(--tg-graphite);
}

.history-text {
  font-size: 14px;
  color: var(--tg-carbon);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-delete-btn {
  background: none;
  border: none;
  color: var(--tg-muted-2);
  font-size: 16px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  line-height: 1;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.history-delete-btn:hover {
  color: #ef4444;
  background: #fef2f2;
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hot-tag {
  display: inline-block;
  padding: 6px 14px;
  background: var(--tg-graphite);
  border: 1px solid var(--tg-border);
  border-radius: var(--tg-radius-sm);
  font-size: 13px;
  color: var(--tg-ink);
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.hot-tag:hover {
  background: var(--tg-cobalt-soft);
  border-color: var(--tg-cobalt);
  color: var(--tg-cobalt);
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 16px;
}

.itinerary-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--tg-muted);
  padding: 8px 12px;
  border-radius: var(--tg-radius-sm);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.itinerary-btn:hover {
  color: var(--tg-carbon);
  background: var(--tg-graphite);
}

.notification-btn {
  position: relative;
  color: var(--tg-muted);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: var(--tg-radius-sm);
}

.notification-btn:hover {
  color: var(--tg-carbon);
  background: var(--tg-graphite);
}

.notification-badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  line-height: 1;
  transform: translate(25%, -25%);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  transition: opacity 0.2s ease;
}

.user-info:hover {
  opacity: 0.8;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--tg-cobalt);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 13px;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  font-weight: 600;
  color: var(--tg-carbon);
}

.level-badge-mini {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  font-family: var(--tg-font-sans);
  flex-shrink: 0;
  color: var(--tg-carbon);
}

.level-badge-mini.level-1 {
  background: var(--tg-graphite);
}
.level-badge-mini.level-2 {
  background: var(--tg-pale-blue);
}
.level-badge-mini.level-3 {
  background: var(--tg-cobalt-soft);
  color: var(--tg-cobalt);
}
.level-badge-mini.level-4 {
  background: var(--el-color-primary-light-8);
  color: var(--tg-cobalt);
}
.level-badge-mini.level-5 {
  background: var(--tg-cobalt);
  color: #fff;
}
.level-badge-mini.level-6 {
  background: var(--tg-carbon);
  color: #fff;
}

.logout-btn {
  padding: 8px 16px;
  border: 1px solid var(--tg-border);
  background: var(--tg-paper);
  color: var(--tg-carbon);
  border-radius: var(--tg-radius-sm);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  border-color: var(--tg-carbon);
  background: var(--tg-graphite);
}

.auth-btn {
  padding: 6px 14px;
  background: var(--tg-cobalt);
  color: white;
  border: none;
  border-radius: var(--tg-radius-sm);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.auth-btn:hover {
  background: var(--el-color-primary-dark-2);
}

/* 移动端汉堡菜单按钮 */
.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  width: 36px;
  height: 36px;
  position: relative;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-btn .menu-line,
.mobile-menu-btn .menu-line::before,
.mobile-menu-btn .menu-line::after {
  display: block;
  width: 24px;
  height: 2.5px;
  background: var(--tg-carbon);
  border-radius: 2px;
  transition: all 0.3s ease;
  position: absolute;
  left: 6px;
}

.mobile-menu-btn .menu-line {
  top: 50%;
  transform: translateY(-50%);
}

.mobile-menu-btn .menu-line::before {
  content: "";
  top: -7px;
}

.mobile-menu-btn .menu-line::after {
  content: "";
  top: 7px;
}

.mobile-menu-btn .menu-line.open {
  background: transparent;
}

.mobile-menu-btn .menu-line.open::before {
  top: 0;
  transform: rotate(45deg);
}

.mobile-menu-btn .menu-line.open::after {
  top: 0;
  transform: rotate(-45deg);
}

/* 移动端菜单浮层 */
.mobile-menu-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.mobile-menu {
  position: absolute;
  top: var(--tg-navbar-height, 52px);
  right: 0;
  background: var(--tg-paper);
  border: 1px solid var(--tg-border);
  border-radius: 0 0 0 var(--tg-radius);
  padding: 8px 0;
  min-width: 200px;
  max-height: calc(100vh - var(--tg-navbar-height, 52px));
  overflow-y: auto;
  animation: slideIn 0.2s ease;
}

@keyframes slideIn {
  from {
    transform: translateX(20px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.mobile-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  cursor: pointer;
  transition: background 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-item:hover {
  background: var(--tg-graphite);
}

.mobile-menu-item:active {
  background: var(--tg-graphite);
}

.mobile-menu-icon {
  display: inline-flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  color: var(--tg-muted);
}

.mobile-menu-icon :deep(svg) {
  width: 20px;
  height: 20px;
}

.mobile-menu-text {
  font-size: 15px;
  font-weight: 500;
  color: var(--tg-carbon);
}

@media (max-width: 768px) {
  .navbar {
    border-bottom: 1px solid var(--tg-border);
  }

  .navbar-content {
    padding: 0 12px;
    padding-left: 12px;
    flex-wrap: nowrap;
    gap: 8px;
    min-height: 52px;
  }

  .navbar-left {
    width: auto;
    gap: 8px;
    flex: 1;
    min-width: 0;
  }

  .navbar-search {
    flex: 1;
    max-width: none;
  }

  .navbar-search-input {
    padding: 6px 60px 6px 34px;
    font-size: 13px;
    border-radius: 20px;
    border-width: 1px;
  }

  .search-btn {
    padding: 4px 12px;
    font-size: 12px;
    border-radius: 16px;
  }

  .search-icon {
    left: 10px;
    font-size: 12px;
  }

  .user-name {
    display: none;
  }

  .itinerary-btn {
    padding: 6px;
  }

  .itinerary-btn span {
    display: none;
  }

  .itinerary-btn svg {
    width: 18px;
    height: 18px;
  }

  .notification-btn {
    padding: 6px;
  }

  .notification-btn svg {
    width: 18px;
    height: 18px;
  }

  .user-avatar {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .search-suggestions {
    max-height: 280px;
  }

  .search-panel {
    top: calc(100% + 4px);
    border-radius: 10px;
    border-width: 1px;
  }

  .suggestion-img {
    width: 36px;
    height: 36px;
  }

  .suggestion-name {
    font-size: 13px;
  }

  .suggestion-location {
    font-size: 11px;
  }

  .logout-btn {
    display: none;
  }

  .navbar-right {
    gap: 8px;
  }

  .mobile-menu-btn {
    display: block;
    width: 32px;
    height: 32px;
    padding: 6px;
  }

  .mobile-menu-btn .menu-line,
  .mobile-menu-btn .menu-line::before,
  .mobile-menu-btn .menu-line::after {
    width: 20px;
    height: 2px;
    left: 6px;
  }

  .mobile-menu-btn .menu-line::before {
    top: -6px;
  }

  .mobile-menu-btn .menu-line::after {
    top: 6px;
  }

  .mobile-menu-overlay {
    display: block;
  }

  .mobile-menu {
    position: fixed;
    top: 52px;
    right: 12px;
    left: auto;
    bottom: auto;
    width: 220px;
    min-width: unset;
    max-height: 70vh;
    border-radius: 12px;
    padding: 6px 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .mobile-menu-item {
    padding: 12px 16px;
    gap: 10px;
  }

  .mobile-menu-icon {
    font-size: 16px;
    width: 20px;
  }

  .mobile-menu-text {
    font-size: 14px;
  }

  .navbar-right .auth-btn {
    padding: 6px 12px;
    font-size: 12px;
    border-radius: 6px;
  }
}

@media (min-width: 769px) and (max-width: 1660px) {
  .navbar-content {
    padding: 16px 24px;
  }
}
</style>
