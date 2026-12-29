<template>
  <div class="guide-page">
    <Navbar />
    <div class="container">
      <Sidebar />
      <main class="main-content">
        <div class="scrollable-content">
          <div class="page-header">
            <div class="header-left">
              <h1>旅游攻略</h1>
              <p>真实旅行者的长文经验，按兴趣阅读与筛选</p>
            </div>
            <div v-if="authStore.isUserLoggedIn">
              <el-button type="primary" @click="handleCreateGuide"
                >+ 发布攻略</el-button
              >
            </div>
          </div>

          <!-- 我的攻略：紧凑行 -->
          <div v-if="isLoggedIn && myGuides.length > 0" class="section">
            <div class="section-header">
              <h2 class="section-title">我的攻略</h2>
              <span class="section-subtitle">草稿与已发布</span>
            </div>
            <div class="my-guide-list">
              <div
                v-for="(item, index) in myGuides"
                :key="item.id || index"
                class="my-guide-row"
                @click="openGuideDetail(item)"
              >
                <div class="my-guide-thumb">
                  <img :src="coverOf(item)" :alt="item.title" />
                </div>
                <div class="my-guide-body">
                  <div class="my-guide-top">
                    <h3>{{ item.title }}</h3>
                    <span class="status-chip" :class="item.status">
                      {{
                        item.status === "published"
                          ? "已发布"
                          : item.status === "draft"
                          ? "草稿"
                          : "归档"
                      }}
                    </span>
                  </div>
                  <div class="my-guide-meta">
                    <span>赞 {{ item.likes || 0 }}</span>
                    <span>评 {{ item.comments || 0 }}</span>
                    <span>阅 {{ item.views || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 封面故事 -->
          <div v-if="coverStory" class="section">
            <div class="section-header">
              <h2 class="section-title">封面故事</h2>
              <span class="section-subtitle">{{
                coverStory.is_official ? "官方精选" : "编辑推荐"
              }}</span>
            </div>
            <article class="cover-story" @click="openGuideDetail(coverStory)">
              <img
                class="cover-story-img"
                :src="coverOf(coverStory)"
                :alt="coverStory.title"
              />
              <div class="cover-story-overlay">
                <div class="cover-story-tags">
                  <span
                    v-for="(tag, i) in parseTags(coverStory.tags).slice(0, 4)"
                    :key="i"
                    >{{ tag }}</span
                  >
                </div>
                <h3>{{ coverStory.title }}</h3>
                <p>{{ coverStory.description }}</p>
                <div class="cover-story-meta">
                  <span>{{ getAuthorName(coverStory) }}</span>
                  <span>阅 {{ coverStory.views || 0 }}</span>
                  <span>赞 {{ coverStory.likes || 0 }}</span>
                </div>
              </div>
            </article>
          </div>

          <!-- 热门：宽图文交错 -->
          <div v-if="featuredForLayout.length > 0" class="section">
            <div class="section-header">
              <h2 class="section-title">热门阅读</h2>
              <span class="section-subtitle">左右交错的图文故事</span>
            </div>
            <div class="feature-stream">
              <article
                v-for="(item, index) in featuredForLayout"
                :key="item.id || index"
                class="feature-row"
                :class="{ reverse: index % 2 === 1 }"
                @click="openGuideDetail(item)"
              >
                <div class="feature-media">
                  <img :src="coverOf(item)" :alt="item.title" />
                </div>
                <div class="feature-copy">
                  <div class="feature-tags">
                    <span
                      v-for="(tag, i) in parseTags(item.tags).slice(0, 3)"
                      :key="i"
                      >{{ tag }}</span
                    >
                  </div>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.description }}</p>
                  <div class="feature-footer">
                    <div class="guide-author">
                      <div class="author-avatar">
                        {{ (getAuthorName(item) || "作")[0] }}
                      </div>
                      <span>{{ getAuthorName(item) }}</span>
                    </div>
                    <div class="guide-stats">
                      <span>赞 {{ item.likes || 0 }}</span>
                      <span>评 {{ item.comments || 0 }}</span>
                      <span>阅 {{ item.views || 0 }}</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <!-- 全部：文章流 + 筛选 -->
          <div class="section">
            <div class="section-header">
              <h2 class="section-title">全部攻略</h2>
              <span class="section-subtitle">列表阅读</span>
            </div>
            <div class="filters-bar">
              <div class="filter-group">
                <div class="custom-select">
                  <div
                    class="select-trigger"
                    @click="showTypeDropdown = !showTypeDropdown"
                  >
                    <span>{{ selectedType.label }}</span>
                    <span class="arrow" :class="{ rotated: showTypeDropdown }"
                      >▼</span
                    >
                  </div>
                  <div v-if="showTypeDropdown" class="dropdown-menu">
                    <div
                      v-for="type in typeOptions"
                      :key="type.value"
                      class="dropdown-item"
                      :class="{ active: selectedType.value === type.value }"
                      @click="selectType(type)"
                    >
                      {{ type.label }}
                    </div>
                  </div>
                </div>
                <div class="custom-select">
                  <div
                    class="select-trigger"
                    @click="showSortDropdown = !showSortDropdown"
                  >
                    <span>{{ selectedSort.label }}</span>
                    <span class="arrow" :class="{ rotated: showSortDropdown }"
                      >▼</span
                    >
                  </div>
                  <div v-if="showSortDropdown" class="dropdown-menu">
                    <div
                      v-for="sort in sortOptions"
                      :key="sort.value"
                      class="dropdown-item"
                      :class="{ active: selectedSort.value === sort.value }"
                      @click="selectSort(sort)"
                    >
                      {{ sort.label }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="allGuides.length > 0" class="article-stream">
              <article
                v-for="(item, index) in allGuides"
                :key="item.id || index"
                class="article-row"
                @click="openGuideDetail(item)"
              >
                <div class="article-thumb">
                  <img :src="coverOf(item)" :alt="item.title" />
                </div>
                <div class="article-body">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.description }}</p>
                  <div class="article-footer">
                    <div class="guide-author">
                      <div class="author-avatar">
                        {{ (getAuthorName(item) || "作")[0] }}
                      </div>
                      <span>{{ getAuthorName(item) }}</span>
                    </div>
                    <div class="guide-stats">
                      <span>赞 {{ item.likes || 0 }}</span>
                      <span>评 {{ item.comments || 0 }}</span>
                      <span>阅 {{ item.views || 0 }}</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
            <div v-else class="empty-state">
              <p>暂无旅游攻略</p>
              <span>快来分享你的旅行经验吧</span>
            </div>
          </div>
        </div>
      </main>
    </div>

    <AuthModal
      v-if="authModalVisible"
      @close="authModalVisible = false"
      @success="handleAuthSuccess"
    />
    <MobileBottomNav />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import MobileBottomNav from "../components/MobileBottomNav.vue";
import { guideAPI } from "../api/guide";
import { useAuthStore } from "../stores/auth";
import AuthModal from "../components/AuthModal.vue";
import { ElMessage } from "element-plus";

const router = useRouter();
const authStore = useAuthStore();

const loading = ref(false);
const myGuides = ref([]);
const officialGuides = ref([]);
const featuredGuides = ref([]);
const allGuides = ref([]);
const authModalVisible = ref(false);

// 筛选状态
const showTypeDropdown = ref(false);
const showSortDropdown = ref(false);

// 类型选项（从现有攻略的标签中提取常见类型）
const typeOptions = ref([
  { label: "全部类型", value: "all" },
  { label: "自由行", value: "自由行" },
  { label: "跟团游", value: "跟团游" },
  { label: "自驾游", value: "自驾游" },
  { label: "美食", value: "美食" },
  { label: "亲子", value: "亲子" },
  { label: "摄影", value: "摄影" },
  { label: "徒步", value: "徒步" },
  { label: "海岛", value: "海岛" },
  { label: "古镇", value: "古镇" },
  { label: "攻略", value: "攻略" },
]);

// 排序选项
const sortOptions = [
  { label: "最新发布", value: "latest" },
  { label: "最热点赞", value: "hot" },
  { label: "最多评论", value: "comments" },
  { label: "最多浏览", value: "views" },
];

const selectedType = ref({ label: "全部类型", value: "all" });
const selectedSort = ref({ label: "最新发布", value: "latest" });

const isLoggedIn = computed(() => authStore.isUserLoggedIn);

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1488646953003-0b223ec08baf?w=800&h=480&fit=crop";

const coverOf = (item) => item?.cover_image || DEFAULT_COVER;

const parseTags = (tags) => {
  if (!tags) return [];
  return String(tags)
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
};

/** 封面故事：官方首条，否则热门首条 */
const coverStory = computed(() => {
  if (officialGuides.value.length) return officialGuides.value[0];
  if (featuredGuides.value.length) return featuredGuides.value[0];
  return null;
});

/** 热门交错列表：优先热门，不足时用其余官方；排除封面故事，最多 2 条 */
const featuredForLayout = computed(() => {
  const coverId = coverStory.value?.id;
  const fromFeatured = (featuredGuides.value || []).filter(
    (g) => g.id !== coverId
  );
  if (fromFeatured.length) return fromFeatured.slice(0, 2);
  return (officialGuides.value || [])
    .filter((g) => g.id !== coverId)
    .slice(0, 2);
});

const getAuthorName = (item) => {
  if (!item) return "匿名";
  if (item.is_official) return "官方平台";
  return item.author_name || "匿名";
};

const selectType = (type) => {
  selectedType.value = type;
  showTypeDropdown.value = false;
  loadAllGuides();
};

const selectSort = (sort) => {
  selectedSort.value = sort;
  showSortDropdown.value = false;
  loadAllGuides();
};

const loadMyGuides = async () => {
  if (!isLoggedIn.value) return;
  try {
    const res = await guideAPI.getMyGuides();
    if (res.code === 200) {
      myGuides.value = res.data || [];
    }
  } catch (error) {
    console.error("加载我的攻略失败:", error);
  }
};

const loadOfficialGuides = async () => {
  try {
    const res = await guideAPI.getOfficialGuides({ limit: 10 });
    if (res.code === 200) {
      officialGuides.value = res.data.list || [];
    }
  } catch (error) {
    console.error("加载官方攻略失败:", error);
  }
};

const loadFeaturedGuides = async () => {
  try {
    const res = await guideAPI.getFeaturedGuides({ limit: 10 });
    if (res.code === 200) {
      featuredGuides.value = res.data.list || [];
    }
  } catch (error) {
    console.error("加载热门攻略失败:", error);
  }
};

const loadAllGuides = async () => {
  loading.value = true;
  try {
    // 构建筛选参数
    const params = {
      limit: 20,
      sort: selectedSort.value.value,
    };

    // 如果选择了具体类型（不是全部），添加标签筛选
    if (selectedType.value.value !== "all") {
      params.tag = selectedType.value.value;
    }

    const res = await guideAPI.getAll(params);
    if (res.code === 200) {
      // 过滤掉官方和热门攻略，避免重复显示
      const officialIds = new Set(officialGuides.value.map((g) => g.id));
      const featuredIds = new Set(featuredGuides.value.map((g) => g.id));
      const myIds = new Set(myGuides.value.map((g) => g.id));

      allGuides.value = (res.data.list || []).filter(
        (g) =>
          !officialIds.has(g.id) && !featuredIds.has(g.id) && !myIds.has(g.id)
      );
    }
  } catch (error) {
    console.error("加载攻略列表失败:", error);
  } finally {
    loading.value = false;
  }
};

const openGuideDetail = (guide) => {
  router.push(`/guide-detail?id=${guide.id}`);
};

const handleCreateGuide = () => {
  if (!authStore.isUserLoggedIn) {
    authModalVisible.value = true;
    return;
  }
  router.push("/guide-edit");
};

const handleAuthSuccess = () => {
  authModalVisible.value = false;
  ElMessage.success("登录成功");
  router.push("/guide-edit");
};

onMounted(() => {
  loadMyGuides();
  loadOfficialGuides();
  loadFeaturedGuides();
  loadAllGuides();

  // 点击外部关闭下拉框
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!target.closest(".custom-select")) {
      showTypeDropdown.value = false;
      showSortDropdown.value = false;
    }
  });
});
</script>

<style scoped>
.guide-page {
  height: 100vh;
  background: #f5f5f5;
  overflow: hidden;
  padding-top: 70px;
}

.container {
  display: flex;
  height: 100%;
  overflow: hidden;
  margin-left: var(--tg-sidebar-width, 240px);
}

.main-content {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 100%;
}

.scrollable-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  background: white;
  padding: 20px 24px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  text-align: left;
}

.header-left {
  flex: 1;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #111;
  margin: 0 0 4px 0;
}

.page-header p {
  font-size: 14px;
  color: #888;
  margin: 0;
}

.filters-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.filter-group {
  display: flex;
  gap: 12px;
}

.custom-select {
  position: relative;
  min-width: 130px;
}

.select-trigger {
  padding: 10px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.select-trigger:hover {
  border-color: #1e293b;
}

.select-trigger.active {
  border-color: #1e293b;
  background: #f8fafc;
}

.arrow {
  font-size: 10px;
  transition: transform 0.3s ease;
}

.arrow.rotated {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  z-index: 100;
  overflow: hidden;
}

.dropdown-item {
  padding: 10px 16px;
  font-size: 14px;
  color: #334155;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background: #f1f5f9;
}

.dropdown-item.active {
  background: #1e293b;
  color: white;
}

/* 区块样式 */
.section {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.section-subtitle {
  font-size: 14px;
  color: #888;
}

/* 我的攻略 · 紧凑行 */
.my-guide-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.my-guide-row {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.my-guide-row:hover {
  border-color: #ccc;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}

.my-guide-thumb {
  width: 72px;
  height: 54px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #eee;
}

.my-guide-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.my-guide-body {
  flex: 1;
  min-width: 0;
}

.my-guide-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.my-guide-top h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #111;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-chip {
  flex-shrink: 0;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
}

.status-chip.published {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-chip.draft {
  background: #fff8e1;
  color: #f57f17;
}

.my-guide-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
}

/* 封面故事 */
.cover-story {
  position: relative;
  height: 200px;
  max-height: 200px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
}

.cover-story-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}

.cover-story:hover .cover-story-img {
  transform: scale(1.03);
}

.cover-story-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px 20px;
  background: linear-gradient(transparent 30%, rgba(0, 0, 0, 0.78));
  color: #fff;
}

.cover-story-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.cover-story-tags span {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.12);
}

.cover-story-overlay h3 {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.cover-story-overlay p {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.5;
  opacity: 0.85;
  max-width: 560px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cover-story-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  opacity: 0.75;
}

/* 热门交错 */
.feature-stream {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  height: 128px;
  transition: box-shadow 0.2s ease;
}

.feature-row:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.07);
}

.feature-row.reverse {
  direction: rtl;
}

.feature-row.reverse > * {
  direction: ltr;
}

.feature-media {
  height: 100%;
  overflow: hidden;
  background: #eee;
}

.feature-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.feature-copy {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.feature-tags span {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
}

.feature-copy h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
  color: #111;
  line-height: 1.35;
}

.feature-copy p {
  margin: 0 0 10px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.feature-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

/* 全部文章流 */
.article-stream {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.article-row {
  display: flex;
  gap: 12px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 10px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.article-row:hover {
  border-color: #ccc;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.article-thumb {
  width: 88px;
  height: 66px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #eee;
}

.article-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.article-body h3 {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: #111;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-body p {
  margin: 0 0 10px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.guide-author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748b;
}

.author-avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #111;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.guide-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #94a3b8;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  border: 1px solid #eee;
}

.empty-state p {
  font-size: 18px;
  color: #2d3748;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.empty-state span {
  color: #718096;
  font-size: 14px;
}

@media (max-width: 1200px) {
  .container {
    margin-left: 0;
  }
}

@media (max-width: 768px) {
  .guide-page .container {
    margin-left: 0;
  }
  .guide-page .main-content {
    padding-bottom: 60px;
  }
  .guide-page .page-header {
    padding: 15px;
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  .guide-page .page-header h1 {
    font-size: 20px;
  }
  .cover-story {
    height: 180px;
  }
  .cover-story-overlay {
    padding: 14px;
  }
  .cover-story-overlay h3 {
    font-size: 16px;
  }
  .feature-row,
  .feature-row.reverse {
    grid-template-columns: 1fr;
    direction: ltr;
    height: auto;
  }
  .feature-media {
    height: 110px;
  }
  .feature-copy {
    padding: 12px 14px;
  }
  .feature-copy h3 {
    font-size: 15px;
  }
  .article-thumb {
    width: 72px;
    height: 54px;
  }
}
</style>
