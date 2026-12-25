const fs = require("fs");
const p = "D:/work/travel-guide/travel-guide-frontend/src/views/Home.vue";
let s = fs.readFileSync(p, "utf8");

if (!s.includes("LineFieldMark.vue")) {
  s = s.replace(
    'import MobileBottomNav from "../components/MobileBottomNav.vue";',
    'import MobileBottomNav from "../components/MobileBottomNav.vue";\nimport LineFieldMark from "../components/LineFieldMark.vue";'
  );
}

const reps = [
  ["🔍 搜索结果：", "搜索结果："],
  ["🗺️ 相关景点", "相关景点"],
  [
    "highlightKeyword('📍 ' + dest.location)",
    "highlightKeyword(dest.location || '')",
  ],
  ["⭐ {{ dest.rating }}", "{{ dest.rating }} 分"],
  ["📅 相关行程规划", "相关行程规划"],
  ["📖 相关旅游攻略", "相关旅游攻略"],
  ["📰 相关旅游资讯", "相关旅游资讯"],
  ["👍 {{ item.likes || 0 }}", "赞 {{ item.likes || 0 }}"],
];

for (const [a, b] of reps) {
  if (!s.includes(a)) console.log("MISS:", a);
  else {
    s = s.split(a).join(b);
    console.log("OK:", a);
  }
}

// author emoji spans (multi-line)
s = s.replace(
  />👤\s*\n\s*\{\{ item\.author_name \|\| item\.author \|\| "匿名" \}\}<\/span/g,
  '>{{ item.author_name || item.author || "匿名" }}</span'
);

s = s.replace(
  /<div class="no-results-icon">🔍<\/div>\s*<p>未找到与"\{\{ searchQuery \}\}"相关的内容<\/p>/,
  "<p>未找到与「{{ searchQuery }}」相关的内容</p>"
);

// also add plate class on search cards if missing
s = s.replace(
  /class="search-card destination-card"/g,
  'class="search-card destination-card tg-plate-card"'
);
s = s.replace(/class="search-card"/g, 'class="search-card tg-plate-card"');
s = s.replace(
  /class="search-card news-card"/g,
  'class="search-card news-card tg-plate-card"'
);

fs.writeFileSync(p, s);
console.log("done, has import:", s.includes("LineFieldMark.vue"));
