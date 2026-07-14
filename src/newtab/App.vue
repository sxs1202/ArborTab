<template>
  <div class="arbortab-newtab" :class="{ 'arbortab-dark': isDark }"
       @mousemove="onMouseMove" @mouseup="onMouseUp" ref="canvas">

    <!-- 功能关闭时 -->
    <div v-if="!enabled" class="arbortab-newtab-disabled">
      <div class="arbortab-newtab-disabled-card">
        <img src="../assets/logo.png" class="arbortab-newtab-disabled-logo"/>
        <h2>ArborTab | 树签</h2>
        <p>自定义新标签页已关闭</p>
        <button @click="goOptions">前往设置开启</button>
      </div>
    </div>

    <!-- 自由排版画布 -->
    <div v-else class="arbortab-canvas" :style="canvasStyle">
      <!-- 顶栏 -->
      <div class="arbortab-topbar">
        <div class="arbortab-topbar-brand">
          <img src="../assets/logo.png"/>
          <span>ArborTab | 树签</span>
        </div>
        <div class="arbortab-topbar-actions">
          <button @click="showSettings=!showSettings" title="设置" class="arbortab-topbar-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
          <button @click="goOptions" title="完整管理页面" class="arbortab-topbar-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
          </button>
        </div>
      </div>

      <!-- 组件容器 -->
      <div v-for="w in widgets" :key="w.id"
           class="arbortab-widget"
           :class="{
             'arbortab-widget-clean': widgetTypes[w.type].hideHeader,
             'arbortab-widget-noresize': widgetTypes[w.type].noResize,
             'arbortab-widget-search-type': w.type === 'search'
           }"
           :style="widgetStyle(w)"
           @mousedown="bringToFront(w)">

        <!-- 有标题栏的组件 -->
        <template v-if="!widgetTypes[w.type].hideHeader">
          <div class="arbortab-widget-header" :style="{ background: themeColorLight }" @mousedown.prevent="startDrag($event, w)">
            <span class="arbortab-widget-title">{{ widgetTypes[w.type].label }}</span>
            <button class="arbortab-widget-delete" @mousedown.stop @click="removeWidget(w.id)" title="删除组件">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </template>

        <!-- 无标题栏组件的删除按钮 -->
        <button v-else class="arbortab-widget-delete-float" @mousedown.stop @click="removeWidget(w.id)" title="删除组件">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        <!-- 内容 -->
        <div class="arbortab-widget-body"
             :class="{ 'arbortab-widget-body-draggable': widgetTypes[w.type].hideHeader && !widgetTypes[w.type].noDrag }"
             @mousedown="onBodyMouseDown($event, w)">
          <!-- 时钟 -->
          <div v-if="w.type==='clock'" class="arbortab-w-clock" :style="{ color: cleanWidgetColor }">
            <div class="arbortab-w-clock-time">{{ clockTime }}</div>
            <div class="arbortab-w-clock-date" :style="{ color: cleanWidgetSubColor }">{{ clockDate }}</div>
          </div>
          <!-- 搜索框 -->
          <div v-else-if="w.type==='search'" class="arbortab-w-search">
            <form @submit.prevent="doSearch(w)" class="arbortab-w-search-inner" @mousedown.stop>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input v-model="w.config.keyword" placeholder="搜索..." ref="searchInputs"/>
            </form>
          </div>
          <!-- 天气 -->
          <div v-else-if="w.type==='weather'" class="arbortab-w-weather" :style="{ color: cleanWidgetColor }">
            <div v-if="weatherLoading" class="arbortab-w-weather-loading">加载中...</div>
            <div v-else-if="weatherError" class="arbortab-w-weather-error">
              <span>{{ weatherError }}</span>
              <button @click="fetchWeather">重试</button>
            </div>
            <template v-else-if="weatherData">
              <div class="arbortab-w-weather-main">
                <span class="arbortab-w-weather-icon" v-html="weatherIcon"></span>
                <span class="arbortab-w-weather-temp">{{ weatherData.temp }}°</span>
              </div>
              <div class="arbortab-w-weather-desc" :style="{ color: cleanWidgetSubColor }">{{ weatherData.desc }}</div>
              <div class="arbortab-w-weather-loc" :style="{ color: cleanWidgetSubColor }">{{ weatherData.city }}{{ weatherData.region ? ' · ' + weatherData.region : '' }}</div>
            </template>
          </div>
          <!-- 标签组 -->
          <div v-else-if="w.type==='tabgroup'" class="arbortab-w-tabgroup">
            <div v-if="tabGroups.length===0" class="arbortab-w-empty">暂无标签组</div>
            <div v-for="(g, gi) in tabGroups" :key="gi" class="arbortab-w-tg-item">
              <div class="arbortab-w-tg-name">{{ g.name || '未命名' }}</div>
              <div class="arbortab-w-tg-links">
                <a v-for="(t, ti) in g.tabs.slice(0,8)" :key="ti" :href="t.path||t.url" target="_blank" rel="noopener">
                  <img v-if="t.favIconUrl" :src="t.favIconUrl" @error="hideImg"/>
                  <span>{{ t.title || '无标题' }}</span>
                </a>
              </div>
            </div>
          </div>
          <!-- 便签 -->
          <div v-else-if="w.type==='note'" class="arbortab-w-note">
            <textarea v-model="w.config.text" @input="scheduleSave" placeholder="写点什么..."></textarea>
          </div>
          <!-- 快捷网站 -->
          <div v-else-if="w.type==='quicklinks'" class="arbortab-w-quicklinks">
            <div v-for="(link, li) in w.config.links" :key="li" class="arbortab-w-ql-wrap">
              <a :href="link.url" target="_blank" rel="noopener" class="arbortab-w-ql-item">
                <img v-if="link.favicon" :src="link.favicon" class="arbortab-w-ql-favicon" @error="onFaviconError($event, link)"/>
                <div v-else class="arbortab-w-ql-letter">{{ (link.name||'?')[0] }}</div>
                <span class="arbortab-w-ql-name">{{ link.name }}</span>
              </a>
              <button class="arbortab-w-ql-del" @click="removeQuickLink(w, li)" title="删除">×</button>
            </div>
            <button class="arbortab-w-ql-add" @click="addQuickLink(w)">+</button>
          </div>
          <!-- 待办事项 -->
          <div v-else-if="w.type==='todo'" class="arbortab-w-todo" @mousedown.stop>
            <div v-for="(item, ti) in w.config.items" :key="ti" class="arbortab-w-todo-item">
              <label class="arbortab-w-todo-check">
                <input type="checkbox" v-model="item.done" @change="scheduleSave"/>
                <span class="arbortab-w-todo-box" :class="{ checked: item.done }"></span>
              </label>
              <span class="arbortab-w-todo-text" :class="{ done: item.done }">{{ item.text }}</span>
              <button class="arbortab-w-todo-del" @click="removeTodo(w, ti)">×</button>
            </div>
            <button class="arbortab-w-todo-add" @click="addTodo(w)">+ 添加待办</button>
          </div>
        </div>
        <!-- 四角缩放手柄（noResize 组件不显示） -->
        <template v-if="!widgetTypes[w.type].noResize">
          <div class="arbortab-resize arbortab-resize-nw" @mousedown.prevent.stop="startResize($event, w, 'nw')"></div>
          <div class="arbortab-resize arbortab-resize-ne" @mousedown.prevent.stop="startResize($event, w, 'ne')"></div>
          <div class="arbortab-resize arbortab-resize-sw" @mousedown.prevent.stop="startResize($event, w, 'sw')"></div>
          <div class="arbortab-resize arbortab-resize-se" @mousedown.prevent.stop="startResize($event, w, 'se')"></div>
        </template>
      </div>

      <!-- 添加组件按钮 -->
      <button class="arbortab-add-btn" :style="addBtnStyle" @click="showPicker=!showPicker">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>

      <!-- 组件选择面板 -->
      <div v-if="showPicker" class="arbortab-picker-overlay" @click.self="showPicker=false">
        <div class="arbortab-picker">
          <h3>添加组件</h3>
          <div class="arbortab-picker-list">
            <button v-for="(wt, key) in widgetTypes" :key="key" @click="addWidget(key)">
              <span class="arbortab-picker-icon" v-html="wt.icon"></span>
              <span class="arbortab-picker-label">{{ wt.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 设置面板 - 从设置图标下方弹出 -->
      <div v-if="showSettings" class="arbortab-settings-overlay" @click.self="showSettings=false">
        <div class="arbortab-settings">
          <h3>设置</h3>
          <!-- 夜间模式 -->
          <div class="arbortab-settings-section">
            <div class="arbortab-settings-label">夜间模式</div>
            <div class="arbortab-settings-toggle" @click="isDark=!isDark; saveSettings()" :class="{ active: isDark }">
              <span class="arbortab-settings-toggle-dot"></span>
            </div>
          </div>
          <!-- 背景色 -->
          <div class="arbortab-settings-section">
            <div class="arbortab-settings-label">背景色</div>
            <div class="arbortab-settings-colors">
              <button v-for="c in bgColors" :key="c"
                      class="arbortab-settings-color-btn"
                      :class="{ active: bgColor === c }"
                      :style="{ background: c }"
                      @click="bgColor = c; bgImage = ''; saveSettings()">
              </button>
            </div>
          </div>
          <!-- 背景图片 -->
          <div class="arbortab-settings-section">
            <div class="arbortab-settings-label">背景图片</div>
            <div class="arbortab-settings-bg">
              <div v-if="bgImage" class="arbortab-settings-bg-preview" :style="{ backgroundImage: 'url(' + bgImage + ')' }"></div>
              <label class="arbortab-settings-upload">
                <input type="file" accept="image/*" @change="onBgUpload" class="arbortab-settings-file"/>
                <span>{{ bgImage ? '更换图片' : '上传图片' }}</span>
              </label>
              <button v-if="bgImage" class="arbortab-settings-bg-clear" @click="bgImage=''; saveSettings()">清除</button>
            </div>
          </div>
          <!-- 组件透明度 -->
          <div class="arbortab-settings-section">
            <div class="arbortab-settings-label">组件透明度 <span class="arbortab-settings-val">{{ widgetOpacity }}%</span></div>
            <input type="range" min="20" max="100" v-model.number="widgetOpacity" @input="saveSettings" class="arbortab-settings-slider"/>
          </div>
          <!-- 主题色 -->
          <div class="arbortab-settings-section">
            <div class="arbortab-settings-label">主题色</div>
            <div class="arbortab-settings-colors">
              <button v-for="c in themeColors" :key="c"
                      class="arbortab-settings-color-btn"
                      :class="{ active: themeColor === c }"
                      :style="{ background: c }"
                      @click="themeColor = c; saveSettings()">
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
let _uid = 0;
const MIN_W = 160, MIN_H = 100;

const WMO_CODES = {
  0:  { desc: '晴',   icon: '&#9728;' },
  1:  { desc: '大部晴', icon: '&#127780;' },
  2:  { desc: '多云', icon: '&#9925;' },
  3:  { desc: '阴',   icon: '&#9729;' },
  45: { desc: '雾',   icon: '&#127787;' },
  48: { desc: '冻雾', icon: '&#127787;' },
  51: { desc: '小毛毛雨', icon: '&#127783;' },
  53: { desc: '毛毛雨',   icon: '&#127783;' },
  55: { desc: '大毛毛雨', icon: '&#127783;' },
  56: { desc: '冻毛毛雨', icon: '&#127783;' },
  57: { desc: '冻毛毛雨', icon: '&#127783;' },
  61: { desc: '小雨', icon: '&#127783;' },
  63: { desc: '中雨', icon: '&#127783;' },
  65: { desc: '大雨', icon: '&#127783;' },
  66: { desc: '冻雨', icon: '&#127783;' },
  67: { desc: '冻雨', icon: '&#127783;' },
  71: { desc: '小雪', icon: '&#127784;' },
  73: { desc: '中雪', icon: '&#127784;' },
  75: { desc: '大雪', icon: '&#127784;' },
  77: { desc: '雪粒', icon: '&#127784;' },
  80: { desc: '小阵雨', icon: '&#127783;' },
  81: { desc: '阵雨',   icon: '&#127783;' },
  82: { desc: '大阵雨', icon: '&#127783;' },
  85: { desc: '小阵雪', icon: '&#127784;' },
  86: { desc: '大阵雪', icon: '&#127784;' },
  95: { desc: '雷阵雨', icon: '&#127785;' },
  96: { desc: '雷阵雨伴冰雹', icon: '&#127785;' },
  99: { desc: '雷阵雨伴冰雹', icon: '&#127785;' }
};

export default {
  name: 'ArborTabNewTab',
  data() {
    return {
      enabled: false,
      isDark: false,
      tabGroups: [],
      widgets: [],
      showPicker: false,
      showSettings: false,
      clockTime: '',
      clockDate: '',
      clockTimer: null,
      dragState: null,
      // 天气
      weatherData: null,
      weatherLoading: false,
      weatherError: '',
      weatherIcon: '&#9728;',
      weatherCoords: null,
      // 设置
      bgImage: '',
      bgColor: '#F3F4F8',
      bgColors: ['#F3F4F8', '#E8EDDF', '#D4DFC7', '#C2D1AE', '#B0C49A', '#9EB886'],
      widgetOpacity: 85,
      themeColor: '#A4B87E',
      themeColors: ['#C8CCD4', '#C8D6B0', '#A4B87E', '#7BA08F', '#5E8A72', '#3D6651'],
      sidePanelOpen: false,
      windowWidth: window.innerWidth,
      // 组件类型定义
      widgetTypes: {
        clock:      { label: '时钟',      icon: '&#128336;', hideHeader: true,  noResize: true,  defaults: { width: 280, height: 130 } },
        search:     { label: '搜索框',    icon: '&#128269;', hideHeader: true,  noResize: false, defaults: { width: 460, height: 56 } },
        weather:    { label: '天气',      icon: '&#9925;',   hideHeader: true,  noResize: true,  defaults: { width: 280, height: 180 } },
        tabgroup:   { label: '标签组',    icon: '&#128194;', hideHeader: false, noResize: false, defaults: { width: 340, height: 300 } },
        note:       { label: '便签',      icon: '&#128221;', hideHeader: false, noResize: false, defaults: { width: 260, height: 220 } },
        quicklinks: { label: '快捷网站',  icon: '&#127760;', hideHeader: false, noResize: false, defaults: { width: 320, height: 180 } },
        todo:       { label: '待办事项',  icon: '&#9745;',   hideHeader: false, noResize: false, defaults: { width: 280, height: 260 } }
      },
      _saveTimer: null
    };
  },
  computed: {
    themeColorLight() {
      return this.themeColor + '18';
    },
    // 侧边栏打开时的缩放比例
    // Edge侧边栏会压缩主页面，windowWidth已是压缩后的值
    // 原始宽度 = windowWidth + 340，scale = 压缩后 / 原始
    sidebarScale() {
      if (!this.sidePanelOpen) return 1;
      return Math.max(0.5, this.windowWidth / (this.windowWidth + 340));
    },
    canvasStyle() {
      const style = {};
      // 不设置 canvas 宽度，避免灰色间隙
      // 组件位置通过 sidebarScale 缩放，避免被侧边栏遮挡
      if (this.isDark) {
        style.backgroundColor = '#18191c';
      } else if (this.bgImage) {
        style.backgroundImage = 'url(' + this.bgImage + ')';
        style.backgroundSize = 'cover';
        style.backgroundPosition = 'center';
      } else {
        style.backgroundColor = this.bgColor;
      }
      return style;
    },
    cleanWidgetColor() {
      return this.isDark ? '#e4e5e7' : '#1A1D26';
    },
    cleanWidgetSubColor() {
      return this.isDark ? '#e4e5e7' : '#6B7280';
    },
    addBtnStyle() {
      return { background: this.themeColor };
    }
  },
  methods: {
    goOptions() { chrome.runtime.openOptionsPage(); },
    hideImg(e) { e.target.style.display = 'none'; },
    // 计算组件样式（含透明度和侧边栏缩放）
    widgetStyle(w) {
      const opacity = this.widgetOpacity / 100;
      const s = this.sidebarScale;
      const style = {
        left: Math.round(w.x * s) + 'px', top: w.y + 'px',
        width: Math.round(w.width * s) + 'px', height: w.height + 'px',
        zIndex: w.z
      };
      if (!this.widgetTypes[w.type].hideHeader) {
        style.opacity = opacity;
      }
      return style;
    },
    onBodyMouseDown(e, w) {
      if (this.widgetTypes[w.type].hideHeader && !this.widgetTypes[w.type].noDrag) {
        e.preventDefault();
        this.startDrag(e, w);
      }
    },

    // ===== 时钟 =====
    updateClock() {
      const now = new Date();
      this.clockTime = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      this.clockDate = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
    },

    // ===== 搜索（必应） =====
    doSearch(w) {
      const q = (w.config.keyword || '').trim();
      if (!q) return;
      window.open('https://www.bing.com/search?q=' + encodeURIComponent(q), '_blank');
    },

    // ===== 天气 =====
    fetchWeather() {
      this.weatherLoading = true;
      this.weatherError = '';
      if (this.weatherCoords) {
        this._loadWeather(this.weatherCoords.lat, this.weatherCoords.lon);
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            this.weatherCoords = { lat, lon };
            this._loadWeather(lat, lon);
          },
          () => {
            this.weatherError = '无法获取定位';
            this.weatherLoading = false;
          },
          { timeout: 5000, maximumAge: 300000 }
        );
      } else {
        this.weatherError = '浏览器不支持定位';
        this.weatherLoading = false;
      }
    },
    _loadWeather(lat, lon) {
      const weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,weather_code&timezone=auto';
      const geoUrl = 'https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lon + '&format=json&accept-language=zh';
      Promise.all([
        fetch(weatherUrl).then(r => { if (!r.ok) throw new Error('天气请求失败'); return r.json(); }),
        fetch(geoUrl).then(r => { if (!r.ok) return null; return r.json(); }).catch(() => null)
      ]).then(([wData, gData]) => {
        const cur = wData.current;
        const temp = Math.round(cur.temperature_2m);
        const code = cur.weather_code;
        const wmo = WMO_CODES[code] || { desc: '未知', icon: '&#9728;' };
        let city = '', region = '';
        if (gData && gData.address) {
          city = gData.address.city || gData.address.town || gData.address.village || gData.address.county || '';
          region = gData.address.state || gData.address.province || '';
        }
        this.weatherData = { temp, desc: wmo.desc, city, region };
        this.weatherIcon = wmo.icon;
        this.weatherLoading = false;
      }).catch(() => {
        this.weatherError = '无法获取天气';
        this.weatherLoading = false;
      });
    },

    // ===== 快捷网站 =====
    getFaviconUrl(url) {
      try {
        const u = new URL(url);
        return u.origin + '/favicon.ico';
      } catch (e) { return ''; }
    },
    onFaviconError(e, link) {
      e.target.style.display = 'none';
      link._faviconFailed = true;
    },
    addQuickLink(w) {
      const name = prompt('网站名称:');
      if (!name) return;
      const url = prompt('网站地址 (URL):');
      if (!url) return;
      if (!w.config.links) w.config.links = [];
      const favicon = this.getFaviconUrl(url);
      w.config.links.push({ name, url, favicon });
      this.scheduleSave();
    },
    removeQuickLink(w, index) {
      w.config.links.splice(index, 1);
      this.scheduleSave();
    },

    // ===== 待办事项 =====
    addTodo(w) {
      const text = prompt('待办内容:');
      if (!text || !text.trim()) return;
      if (!w.config.items) w.config.items = [];
      w.config.items.push({ text: text.trim(), done: false });
      this.scheduleSave();
    },
    removeTodo(w, index) {
      w.config.items.splice(index, 1);
      this.scheduleSave();
    },

    // ===== 设置 =====
    onBgUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.bgImage = ev.target.result;
        this.saveSettings();
      };
      reader.readAsDataURL(file);
    },
    saveSettings() {
      try {
        chrome.storage.local.set({
          otp_newtab_settings: {
            bgImage: this.bgImage,
            bgColor: this.bgColor,
            widgetOpacity: this.widgetOpacity,
            themeColor: this.themeColor,
            isDark: this.isDark
          }
        });
      } catch (e) {}
    },
    loadSettings() {
      try {
        chrome.storage.local.get(['otp_newtab_settings'], (result) => {
          if (result.otp_newtab_settings) {
            const s = result.otp_newtab_settings;
            if (s.bgImage) this.bgImage = s.bgImage;
            if (s.bgColor) this.bgColor = s.bgColor;
            if (s.widgetOpacity !== undefined) this.widgetOpacity = s.widgetOpacity;
            if (s.themeColor) this.themeColor = s.themeColor;
            if (s.isDark !== undefined) this.isDark = s.isDark;
          }
        });
      } catch (e) {}
    },

    // ===== 组件操作 =====
    addWidget(type) {
      const wt = this.widgetTypes[type];
      const id = 'w_' + (++_uid) + '_' + Date.now();
      const base = { id, type, x: 60 + (this.widgets.length % 5) * 30, y: 60 + (this.widgets.length % 5) * 30,
                     width: wt.defaults.width, height: wt.defaults.height, z: this.widgets.length + 1,
                     config: {} };
      if (type === 'note') base.config = { text: '' };
      if (type === 'search') base.config = { keyword: '' };
      if (type === 'quicklinks') base.config = { links: [] };
      if (type === 'todo') base.config = { items: [] };
      this.widgets.push(base);
      this.showPicker = false;
      this.scheduleSave();
      if (type === 'weather' && !this.weatherData && !this.weatherLoading) {
        this.fetchWeather();
      }
    },
    removeWidget(id) {
      this.widgets = this.widgets.filter(w => w.id !== id);
      this.scheduleSave();
    },
    bringToFront(w) {
      const maxZ = Math.max(...this.widgets.map(ww => ww.z || 0), 0);
      w.z = maxZ + 1;
    },

    // ===== 拖拽移动 =====
    startDrag(e, w) {
      this.bringToFront(w);
      this.dragState = { mode: 'move', widget: w, startX: e.clientX, startY: e.clientY, origX: w.x, origY: w.y };
    },

    // ===== 边角缩放 =====
    startResize(e, w, dir) {
      this.bringToFront(w);
      this.dragState = { mode: 'resize', widget: w, dir, startX: e.clientX, startY: e.clientY,
                         origX: w.x, origY: w.y, origW: w.width, origH: w.height };
    },

    onMouseMove(e) {
      if (!this.dragState) return;
      const ds = this.dragState;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const s = this.sidebarScale;
      const w = ds.widget;
      if (ds.mode === 'move') {
        w.x = Math.max(0, ds.origX + dx / s);
        w.y = Math.max(0, ds.origY + dy);
      } else {
        let nx = ds.origX, ny = ds.origY, nw = ds.origW, nh = ds.origH;
        if (ds.dir.includes('e')) nw = Math.max(MIN_W, ds.origW + dx / s);
        if (ds.dir.includes('w')) { nw = Math.max(MIN_W, ds.origW - dx / s); nx = ds.origX + ds.origW - nw; }
        if (ds.dir.includes('s')) nh = Math.max(MIN_H, ds.origH + dy);
        if (ds.dir.includes('n')) { nh = Math.max(MIN_H, ds.origH - dy); ny = ds.origY + ds.origH - nh; }
        w.x = nx; w.y = ny; w.width = nw; w.height = nh;
      }
    },

    onMouseUp() {
      if (this.dragState) {
        this.dragState = null;
        this.scheduleSave();
      }
    },

    // ===== 持久化 =====
    scheduleSave() {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => this.saveLayout(), 300);
    },
    saveLayout() {
      const data = this.widgets.map(w => ({ id: w.id, type: w.type, x: w.x, y: w.y, width: w.width, height: w.height, z: w.z, config: w.config }));
      try { chrome.storage.local.set({ otp_newtab_layout: data }); } catch (e) {}
    },
    loadLayout() {
      try {
        chrome.storage.local.get(['otp_newtab_layout'], (result) => {
          if (result.otp_newtab_layout && result.otp_newtab_layout.length > 0) {
            this.widgets = result.otp_newtab_layout;
            if (this.widgets.some(w => w.type === 'weather')) {
              this.fetchWeather();
            }
          }
        });
      } catch (e) {}
    },

    // ===== 配置加载 =====
    loadConfig() {
      try {
        chrome.storage.local.get(['otp_newtab_enabled', 'otp_dark_mode'], (result) => {
          this.enabled = result.otp_newtab_enabled === true;
          this.isDark = result.otp_dark_mode || false;
          // sidePanelOpen 初始为 false，仅通过 onChanged 实时监听
          if (!this.enabled) return;
          this.loadTabs();
          this.loadLayout();
          this.loadSettings();
        });
      } catch (e) {
        this.enabled = localStorage.getItem('otp_newtab_enabled') === 'true';
        if (this.enabled) { this.loadTabs(); this.loadLayout(); this.loadSettings(); }
      }
    },
    loadTabs() {
      try {
        chrome.storage.local.get(['otp_tab_cache'], (result) => {
          if (result.otp_tab_cache) this.tabGroups = result.otp_tab_cache;
        });
      } catch (e) {}
    }
  },
  mounted() {
    this.loadConfig();
    this.updateClock();
    this.clockTimer = setInterval(this.updateClock, 1000);
    // 监听窗口大小变化，通过debounce累计检测侧边栏开关
    // Edge侧边栏开关时有动画，resize会渐进触发多次，单次diff不够大
    let resizeStartWidth = this.windowWidth;
    let resizeTimer = null;
    this._resizeHandler = () => {
      this.windowWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const totalDiff = this.windowWidth - resizeStartWidth;
        if (totalDiff < -200) {
          this.sidePanelOpen = true;
        } else if (totalDiff > 200) {
          this.sidePanelOpen = false;
        }
        resizeStartWidth = this.windowWidth;
      }, 300);
    };
    window.addEventListener('resize', this._resizeHandler);
    // 重置侧边栏状态，因为新标签页打开时侧边栏不一定开着
    try { chrome.storage.local.set({ otp_sidepanel_open: false }); } catch (e) {}
    try {
      chrome.storage.onChanged.addListener((changes) => {
        if (changes.otp_newtab_enabled) {
          this.enabled = changes.otp_newtab_enabled.newValue === true;
        }
        if (changes.otp_dark_mode) this.isDark = changes.otp_dark_mode.newValue;
        if (changes.otp_tab_cache) this.tabGroups = changes.otp_tab_cache.newValue || [];
        if (changes.otp_sidepanel_open) this.sidePanelOpen = changes.otp_sidepanel_open.newValue === true;
        if (changes.otp_newtab_settings) {
          const s = changes.otp_newtab_settings.newValue;
          if (s) {
            if (s.bgImage !== undefined) this.bgImage = s.bgImage;
            if (s.bgColor !== undefined) this.bgColor = s.bgColor;
            if (s.widgetOpacity !== undefined) this.widgetOpacity = s.widgetOpacity;
            if (s.themeColor !== undefined) this.themeColor = s.themeColor;
            if (s.isDark !== undefined) this.isDark = s.isDark;
          }
        }
      });
    } catch (e) {}
  },
  beforeDestroy() {
    clearInterval(this.clockTimer);
    window.removeEventListener('resize', this._resizeHandler);
  }
};
</script>

<style lang="less" scoped>
/* ===== 全局 ===== */
.arbortab-newtab {
  min-height: 100vh; background: #F3F4F8;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #1A1D26; user-select: none;
  -webkit-font-smoothing: antialiased;
}
.arbortab-newtab.arbortab-dark { background: #18191c; color: #e4e5e7; }

/* ===== Disabled ===== */
.arbortab-newtab-disabled {
  display: flex; align-items: center; justify-content: center; min-height: 100vh;
  .arbortab-newtab-disabled-card { text-align: center; padding: 48px; }
  .arbortab-newtab-disabled-logo { width: 52px; height: 52px; border-radius: 13px; margin-bottom: 16px; }
  h2 { font-size: 18px; font-weight: 600; margin: 0 0 6px; }
  p { color: #9CA3AF; font-size: 13px; margin: 0 0 20px; }
  button { background: #A4B87E; color: #fff; border: none; padding: 7px 18px; border-radius: 8px; font-size: 13px; cursor: pointer; transition: all 0.15s; &:hover { background: #B8CC96; } }
}
.arbortab-dark .arbortab-newtab-disabled button { background: #5E9E8C; &:hover { background: #76B5A3; } }

/* ===== Canvas ===== */
.arbortab-canvas { position: relative; min-height: 100vh; overflow: hidden; }

/* ===== Top Bar ===== */
.arbortab-topbar {
  position: absolute; top: 0; left: 0; right: 0; height: 40px; z-index: 999;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px; background: rgba(243,244,248,0.6); backdrop-filter: blur(20px) saturate(180%);
  .arbortab-topbar-brand {
    display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600; color: #9CA3AF;
    img { width: 18px; height: 18px; border-radius: 4px; opacity: 0.8; }
  }
  .arbortab-topbar-actions { display: flex; gap: 2px; }
  .arbortab-topbar-btn {
    width: 28px; height: 28px; border: none; border-radius: 7px; background: transparent; color: #B0B7C3;
    cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s;
    &:hover { background: rgba(0,0,0,0.04); color: #6B7280; }
    svg { width: 15px; height: 15px; }
  }
}
.arbortab-dark .arbortab-topbar { background: rgba(24,25,28,0.6); .arbortab-topbar-btn { &:hover { background: rgba(255,255,255,0.06); color: #e4e5e7; } } }

/* ===== Widget Container ===== */
.arbortab-widget {
  position: absolute; background: #fff; border-radius: 12px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.03);
  display: flex; flex-direction: column; overflow: hidden;
  transition: box-shadow 0.2s, transform 0.15s, left 0.3s ease, width 0.3s ease;
  &:hover > .arbortab-resize { opacity: 1; }
  &:hover > .arbortab-widget-delete-float { opacity: 1; }
}
.arbortab-dark .arbortab-widget { background: #222326; box-shadow: 0 1px 2px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.12); }

/* clean 模式 */
.arbortab-widget.arbortab-widget-clean {
  background: transparent; box-shadow: none; border-radius: 0;
  &:hover { box-shadow: none; transform: none; }
}
.arbortab-dark .arbortab-widget.arbortab-widget-clean { background: transparent; }

/* noresize */
.arbortab-widget.arbortab-widget-noresize { &:hover > .arbortab-resize { opacity: 0; pointer-events: none; } }
/* 搜索框聚焦时隐藏删除按钮 */
.arbortab-widget.arbortab-widget-search-type { &:focus-within > .arbortab-widget-delete-float { opacity: 0 !important; } }

/* 浮动删除按钮 */
.arbortab-widget-delete-float {
  position: absolute; top: 2px; right: 2px; z-index: 3;
  width: 16px; height: 16px; border: none; border-radius: 4px; background: rgba(0,0,0,0.06);
  color: #aaa; cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: all 0.15s; opacity: 0;
  svg { width: 9px; height: 9px; }
  &:hover { background: rgba(239,68,68,0.8); color: #fff; }
}
.arbortab-dark .arbortab-widget-delete-float { background: rgba(255,255,255,0.06); }

/* ===== Widget Header ===== */
.arbortab-widget-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 7px 11px; cursor: grab; flex-shrink: 0;
  .arbortab-widget-title { font-size: 11px; font-weight: 600; color: #8B8F9A; letter-spacing: 0.2px; }
  .arbortab-widget-delete {
    width: 16px; height: 16px; border: none; border-radius: 3px; background: transparent;
    color: #D1D5DB; cursor: pointer; display: flex; align-items: center; justify-content: center;
    transition: all 0.12s; opacity: 0;
    svg { width: 10px; height: 10px; }
    &:hover { color: #EF4444; }
  }
  &:hover .arbortab-widget-delete { opacity: 1; }
  &:active { cursor: grabbing; }
}

/* ===== Widget Body ===== */
.arbortab-widget-body { flex: 1; overflow: auto; padding: 12px; min-height: 0; }
.arbortab-widget-body-draggable { cursor: grab; &:active { cursor: grabbing; } }

/* ===== Resize Handles ===== */
.arbortab-resize {
  position: absolute; width: 10px; height: 10px; opacity: 0; transition: opacity 0.12s; z-index: 2;
  &::after {
    content: ''; position: absolute; width: 3px; height: 3px; border-radius: 50%;
    background: rgba(0,0,0,0.18); top: 50%; left: 50%; transform: translate(-50%, -50%);
  }
}
.arbortab-resize-nw { top: 0; left: 0; cursor: nw-resize; }
.arbortab-resize-ne { top: 0; right: 0; cursor: ne-resize; }
.arbortab-resize-sw { bottom: 0; left: 0; cursor: sw-resize; }
.arbortab-resize-se { bottom: 0; right: 0; cursor: se-resize; }

/* ===== Clock Widget ===== */
.arbortab-w-clock { text-align: center; padding: 8px 0; }
.arbortab-w-clock-time { font-size: 56px; font-weight: 200; letter-spacing: 2px; line-height: 1; }
.arbortab-w-clock-date { font-size: 13px; margin-top: 6px; letter-spacing: 0.3px; font-weight: 400; }

/* ===== Search Widget ===== */
.arbortab-w-search { display: flex; align-items: center; height: 100%; }
.arbortab-w-search-inner {
  display: flex; align-items: center; gap: 9px; width: 100%;
  background: rgba(255,255,255,0.7); backdrop-filter: blur(8px);
  border: 1px solid rgba(0,0,0,0.06); border-radius: 24px; padding: 0 16px; height: 40px;
  transition: all 0.2s;
  &:focus-within {
    background: rgba(255,255,255,0.88); border-color: rgba(164,184,126,0.4);
    box-shadow: 0 0 0 3px rgba(164,184,126,0.08);
  }
  svg { width: 16px; height: 16px; color: #9CA3AF; flex-shrink: 0; }
  input {
    flex: 1; border: none; outline: none; background: transparent; font-size: 14px;
    color: inherit; height: 100%; cursor: text;
    &::placeholder { color: #B0B7C3; }
  }
}
.arbortab-dark .arbortab-w-search-inner {
  background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.08);
  &:focus-within { background: rgba(255,255,255,0.1); border-color: rgba(94,158,140,0.4); box-shadow: 0 0 0 3px rgba(94,158,140,0.08); }
}

/* ===== Weather Widget ===== */
.arbortab-w-weather { text-align: center; padding: 8px 0; }
.arbortab-w-weather-main { display: flex; align-items: baseline; justify-content: center; gap: 8px; }
.arbortab-w-weather-icon { font-size: 56px; line-height: 1; }
.arbortab-w-weather-temp { font-size: 56px; font-weight: 200; line-height: 1; }
.arbortab-w-weather-desc { font-size: 13px; margin-top: 6px; }
.arbortab-w-weather-loc { font-size: 11px; margin-top: 2px; opacity: 0.7; }
.arbortab-w-weather-loading { color: #9CA3AF; font-size: 12px; padding: 20px 0; }
.arbortab-w-weather-error {
  display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 0;
  span { color: #9CA3AF; font-size: 11px; }
  button {
    border: none; background: rgba(0,0,0,0.04); color: #6B7280; padding: 3px 12px;
    border-radius: 5px; font-size: 11px; cursor: pointer; transition: all 0.12s;
    &:hover { background: rgba(164,184,126,0.1); color: #A4B87E; }
  }
}

/* ===== Tab Group Widget ===== */
.arbortab-w-empty { color: #C8CCD4; font-size: 12px; text-align: center; padding: 32px 0; }
.arbortab-w-tg-item { margin-bottom: 12px; }
.arbortab-w-tg-name { font-size: 11px; font-weight: 600; color: #9CA3AF; margin-bottom: 6px; letter-spacing: 0.2px; }
.arbortab-w-tg-links { display: flex; flex-wrap: wrap; gap: 2px; }
.arbortab-w-tg-links a {
  display: flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 6px;
  text-decoration: none; color: inherit; font-size: 12px; max-width: 100%; overflow: hidden;
  transition: background 0.12s;
  &:hover { background: rgba(0,0,0,0.03); }
  img { width: 14px; height: 14px; border-radius: 3px; flex-shrink: 0; }
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
.arbortab-dark .arbortab-w-tg-links a { &:hover { background: rgba(255,255,255,0.04); } }

/* ===== Note Widget ===== */
.arbortab-w-note { height: 100%; }
.arbortab-w-note textarea {
  width: 100%; height: 100%; border: none; outline: none; background: transparent;
  font-size: 13px; color: inherit; resize: none; line-height: 1.65; font-family: inherit;
  &::placeholder { color: #C8CCD4; }
}

/* ===== Quick Links Widget ===== */
.arbortab-w-quicklinks { display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; }
.arbortab-w-ql-wrap { position: relative; }
.arbortab-w-ql-del {
  position: absolute; top: -2px; right: -2px; z-index: 2;
  width: 14px; height: 14px; border: none; border-radius: 50%;
  background: rgba(239,68,68,0.8); color: #fff; font-size: 9px; line-height: 1;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: opacity 0.12s;
}
.arbortab-w-ql-wrap:hover .arbortab-w-ql-del { opacity: 1; }
.arbortab-w-ql-item {
  display: flex; flex-direction: column; align-items: center; gap: 5px; width: 60px;
  text-decoration: none; color: inherit; padding: 8px 4px 5px; border-radius: 10px;
  transition: background 0.12s;
  &:hover { background: rgba(0,0,0,0.03); }
}
.arbortab-dark .arbortab-w-ql-item { &:hover { background: rgba(255,255,255,0.04); } }
.arbortab-w-ql-favicon {
  width: 34px; height: 34px; border-radius: 9px; object-fit: contain;
  background: rgba(0,0,0,0.02); padding: 3px;
}
.arbortab-w-ql-letter {
  width: 34px; height: 34px; border-radius: 9px; background: rgba(164,184,126,0.08);
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; font-weight: 600; color: #A4B87E;
}
.arbortab-dark .arbortab-w-ql-favicon { background: rgba(255,255,255,0.03); }
.arbortab-dark .arbortab-w-ql-letter { background: rgba(94,158,140,0.1); color: #5E9E8C; }
.arbortab-w-ql-name {
  font-size: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  max-width: 60px; text-align: center; color: #9CA3AF;
}
.arbortab-w-ql-add {
  width: 34px; height: 34px; border-radius: 9px; border: 1.5px dashed #D1D5DB; background: transparent;
  color: #D1D5DB; font-size: 16px; cursor: pointer; transition: all 0.12s; margin-top: 8px;
  display: flex; align-items: center; justify-content: center;
  &:hover { border-color: #A4B87E; color: #A4B87E; }
}

/* ===== Todo Widget ===== */
.arbortab-w-todo { height: 100%; overflow-y: auto; }
.arbortab-w-todo-item {
  display: flex; align-items: center; gap: 8px; padding: 6px 0;
  border-bottom: 1px solid rgba(0,0,0,0.03);
  &:last-of-type { border-bottom: none; }
}
.arbortab-w-todo-check {
  position: relative; width: 16px; height: 16px; flex-shrink: 0; cursor: pointer;
  input { position: absolute; opacity: 0; width: 0; height: 0; }
}
.arbortab-w-todo-box {
  display: block; width: 16px; height: 16px; border-radius: 4px;
  border: 1.5px solid #D1D5DB; background: transparent; transition: all 0.15s;
  &.checked {
    border-color: #A4B87E; background: #A4B87E;
    &::after {
      content: ''; position: absolute; top: 2px; left: 5px;
      width: 3px; height: 7px; border: solid #fff; border-width: 0 1.5px 1.5px 0;
      transform: rotate(45deg);
    }
  }
}
.arbortab-dark .arbortab-w-todo-box { border-color: #4B5563; &.checked { border-color: #5E9E8C; background: #5E9E8C; } }
.arbortab-w-todo-text { flex: 1; font-size: 12px; line-height: 1.5; word-break: break-word; }
.arbortab-w-todo-text.done { text-decoration: line-through; color: #C8CCD4; }
.arbortab-w-todo-del {
  width: 16px; height: 16px; border: none; border-radius: 3px;
  background: transparent; color: #D1D5DB; font-size: 12px; line-height: 1;
  cursor: pointer; flex-shrink: 0; opacity: 0; transition: opacity 0.12s;
  display: flex; align-items: center; justify-content: center;
  &:hover { color: #EF4444; }
}
.arbortab-w-todo-item:hover .arbortab-w-todo-del { opacity: 1; }
.arbortab-w-todo-add {
  width: 100%; border: 1.5px dashed #E5E7EB; border-radius: 7px; background: transparent;
  color: #9CA3AF; font-size: 11px; padding: 6px; cursor: pointer; margin-top: 8px;
  transition: all 0.12s;
  &:hover { border-color: #A4B87E; color: #A4B87E; }
}
.arbortab-dark .arbortab-w-todo-item { border-color: rgba(255,255,255,0.04); }
.arbortab-dark .arbortab-w-todo-add { border-color: #3a3d42; &:hover { border-color: #5E9E8C; color: #5E9E8C; } }

/* ===== Add Button ===== */
.arbortab-add-btn {
  position: fixed; bottom: 24px; right: 24px; z-index: 998;
  width: 54px; height: 54px; border-radius: 50%; border: none;
  color: #fff; cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12), 0 6px 20px rgba(0,0,0,0.08);
  display: flex; align-items: center; justify-content: center;
  transition: right 0.3s ease, filter 0.2s, transform 0.2s;
  svg { width: 28px; height: 28px; }
  &:hover { filter: brightness(1.12); transform: scale(1.06); }
}

/* ===== Picker Panel ===== */
.arbortab-picker-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.2); z-index: 9999;
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(6px);
}
.arbortab-picker {
  background: #fff; border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  padding: 28px; width: 420px; max-width: 90vw;
  h3 { font-size: 16px; font-weight: 600; margin: 0 0 20px; color: #6B7280; }
}
.arbortab-dark .arbortab-picker { background: #222326; }
.arbortab-picker-list {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
  button {
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    padding: 18px 8px; border: 1px solid #F0F1F3; border-radius: 12px;
    background: transparent; color: inherit; cursor: pointer; transition: all 0.12s;
    &:hover { border-color: #A4B87E; background: rgba(164,184,126,0.03); }
    .arbortab-picker-icon { font-size: 30px; }
    .arbortab-picker-label { font-size: 13px; color: #9CA3AF; }
  }
}
.arbortab-dark .arbortab-picker-list button { border-color: #2c2d30; &:hover { border-color: #5E9E8C; background: rgba(94,158,140,0.03); } }

/* ===== Settings Panel ===== */
.arbortab-settings-overlay { position: fixed; inset: 0; z-index: 9998; }
.arbortab-settings {
  position: fixed; top: 48px; right: 16px; z-index: 9999;
  background: #fff; border-radius: 12px; box-shadow: 0 4px 24px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.03);
  padding: 20px; width: 280px; max-width: 92vw;
  h3 { font-size: 13px; font-weight: 600; margin: 0 0 16px; color: #6B7280; }
}
.arbortab-dark .arbortab-settings { background: #222326; box-shadow: 0 4px 24px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.04); }
.arbortab-settings-section { margin-bottom: 16px; &:last-child { margin-bottom: 0; } }
.arbortab-settings-label { font-size: 11px; font-weight: 600; color: #9CA3AF; margin-bottom: 7px; letter-spacing: 0.2px; }
.arbortab-dark .arbortab-settings-label { color: #6B7280; }
.arbortab-settings-val { color: #B0B7C3; font-weight: 400; margin-left: 2px; }

/* 夜间模式开关 */
.arbortab-settings-toggle {
  width: 36px; height: 20px; border-radius: 10px; background: #E5E7EB;
  position: relative; cursor: pointer; transition: background 0.2s;
  .arbortab-settings-toggle-dot {
    position: absolute; top: 2px; left: 2px;
    width: 16px; height: 16px; border-radius: 50%; background: #fff;
    transition: left 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.12);
  }
  &.active { background: #5E8A72; .arbortab-settings-toggle-dot { left: 18px; } }
}
.arbortab-dark .arbortab-settings-toggle { background: #3a3d42; &.active { background: #5E8A72; } }

/* 背景图 */
.arbortab-settings-bg { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.arbortab-settings-bg-preview {
  width: 48px; height: 32px; border-radius: 6px; background-size: cover; background-position: center;
  border: 1px solid rgba(0,0,0,0.06);
}
.arbortab-dark .arbortab-settings-bg-preview { border-color: rgba(255,255,255,0.06); }
.arbortab-settings-upload {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 4px 12px; border-radius: 6px; border: 1px solid #E5E7EB;
  background: transparent; color: #6B7280; font-size: 11px; cursor: pointer; transition: all 0.12s;
  &:hover { border-color: #A4B87E; color: #A4B87E; }
}
.arbortab-dark .arbortab-settings-upload { border-color: #3a3d42; color: #6B7280; &:hover { border-color: #5E9E8C; color: #5E9E8C; } }
.arbortab-settings-file { display: none; }
.arbortab-settings-bg-clear {
  border: none; background: transparent; color: #EF4444; font-size: 11px; cursor: pointer;
  padding: 4px 8px; border-radius: 4px; &:hover { background: rgba(239,68,68,0.04); }
}

/* 透明度滑块 */
.arbortab-settings-slider {
  width: 100%; height: 4px; border-radius: 2px; appearance: none; -webkit-appearance: none;
  background: #E5E7EB; outline: none;
  &::-webkit-slider-thumb {
    appearance: none; -webkit-appearance: none;
    width: 16px; height: 16px; border-radius: 50%;
    background: #fff; cursor: pointer; border: 1.5px solid #D1D5DB;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  }
}
.arbortab-dark .arbortab-settings-slider { background: #3a3d42;
  &::-webkit-slider-thumb { background: #2c2d30; border-color: #4B5563; }
}

/* 颜色选择按钮 */
.arbortab-settings-colors { display: flex; gap: 5px; flex-wrap: wrap; }
.arbortab-settings-color-btn {
  width: 28px; height: 28px; border-radius: 7px; border: 2px solid transparent;
  cursor: pointer; transition: all 0.12s; position: relative;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
  &.active { border-color: #1A1D26; transform: scale(1.1); }
  &:hover { transform: scale(1.05); }
}
.arbortab-dark .arbortab-settings-color-btn { box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06); &.active { border-color: #e4e5e7; } }
</style>
