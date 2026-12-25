import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import router from "./router";
import App from "./App.vue";
import "./styles/tokens.css";
import "./style.css";
import { useSidebar } from "./composables/useSidebar";

// 尽早同步侧栏宽度 CSS 变量（含 localStorage 收起态）
useSidebar();

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(ElementPlus);

app.mount("#app");
