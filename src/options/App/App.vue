<template>
  <div class="main_app" :class="{ 'otp-options-dark': isDark }" id="options">
    <self-header></self-header>
    <router-view/>
  </div>
</template>

<script>

import SelfHeader from '../components/Self-Header.vue';
import EventBus from '../../libs/EventBus';

export default {
  name: 'options',
  components: {
    SelfHeader
  },
  data () {
    return {
      isDark: false,
      currentTheme: 'olive',
      themes: {
        'olive': { name: '淡黄绿', accent: '#A4B87E', accentHover: '#B8CC96', accentLight: 'rgba(164,184,126,0.12)', sidebarBg: '#33382A', sidebarHover: '#42483A', sidebarActive: '#51584A' },
        'glaze-green': { name: '琉璃绿', accent: '#5E9E8C', accentHover: '#76B5A3', accentLight: 'rgba(94,158,140,0.12)', sidebarBg: '#2A3B36', sidebarHover: '#354D46', sidebarActive: '#405F56' },
        'moss': { name: '苔藓绿', accent: '#6B8F5E', accentHover: '#82A576', accentLight: 'rgba(107,143,94,0.12)', sidebarBg: '#2D3628', sidebarHover: '#3A4434', sidebarActive: '#475240' }
      }
    };
  },
  mounted () {
    EventBus.$on('system_message', (res) => {
      this.$message({
        message: res.message,
        type: res.type
      });
    });
    this.initTheme();
  },
  beforeDestroy () {
    try {
      if (this._storageListener && chrome.storage && chrome.storage.onChanged) {
        chrome.storage.onChanged.removeListener(this._storageListener);
      }
    } catch (e) {}
  },
  methods: {
    initTheme () {
      const loadTheme = () => {
        try {
          if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['otp_theme', 'otp_dark_mode'], (result) => {
              if (result.otp_theme && this.themes[result.otp_theme]) this.currentTheme = result.otp_theme;
              else this.saveThemeToStorage();
              if (typeof result.otp_dark_mode === 'boolean') this.isDark = result.otp_dark_mode;
              else try { this.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
              this.applyTheme();
            });
            return;
          }
        } catch (e) {}
        try { this.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
        this.applyTheme();
      };
      loadTheme();
      try {
        if (chrome.storage && chrome.storage.onChanged) {
          this._storageListener = (changes) => {
            if (changes.otp_theme && changes.otp_theme.newValue && this.themes[changes.otp_theme.newValue]) {
              this.currentTheme = changes.otp_theme.newValue;
              this.applyTheme();
            }
            if (changes.otp_dark_mode !== undefined) {
              this.isDark = changes.otp_dark_mode.newValue;
              this.applyTheme();
            }
          };
          chrome.storage.onChanged.addListener(this._storageListener);
        }
      } catch (e) {}
    },
    applyTheme () {
      const theme = this.themes[this.currentTheme];
      if (!theme) return;
      const root = document.documentElement;
      root.style.setProperty('--otp-primary', theme.accent);
      root.style.setProperty('--otp-primary-light', theme.accentHover);
      root.style.setProperty('--otp-primary-bg', theme.accentLight);
      root.style.setProperty('--otp-sidebar-bg', theme.sidebarBg);
      root.style.setProperty('--otp-sidebar-hover', theme.sidebarHover);
      root.style.setProperty('--otp-sidebar-active', theme.sidebarActive);
    }
  }
};
</script>

<style lang="less">
/* ===== Global Design Tokens ===== */
:root {
  --otp-primary: #A4B87E;
  --otp-primary-light: #B8CC96;
  --otp-primary-bg: rgba(164, 184, 126, 0.08);
  --otp-danger: #EF4444;
  --otp-success: #10B981;
  --otp-warning: #F59E0B;
  --otp-bg: #F3F4F8;
  --otp-bg-white: #FFFFFF;
  --otp-sidebar-bg: #1E1F26;
  --otp-sidebar-hover: #2A2B35;
  --otp-sidebar-active: #32333F;
  --otp-text-primary: #1A1D26;
  --otp-text-secondary: #6B7280;
  --otp-text-tertiary: #9CA3AF;
  --otp-text-white: #F9FAFB;
  --otp-border: #E5E7EB;
  --otp-border-light: #F0F1F3;
  --otp-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --otp-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
  --otp-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -1px rgba(0, 0, 0, 0.04);
  --otp-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03);
  --otp-radius-sm: 6px;
  --otp-radius: 10px;
  --otp-radius-lg: 14px;
  --otp-radius-xl: 20px;
  --otp-transition: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  --otp-transition-slow: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

iframe {
  border: 0;
}

.main_app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--otp-text-primary);
  height: 100%;
  background: var(--otp-bg);
}

.main_app.otp-options-dark {
  --otp-bg: #1a1b1e;
  --otp-bg-white: #2b2d31;
  --otp-text-primary: #e1e2e4;
  --otp-text-secondary: #9ba0a8;
  --otp-text-tertiary: #6b7078;
  --otp-border: #3a3d42;
  --otp-border-light: #323438;
}

/* ===== Dark Mode Element UI Overrides ===== */
.main_app.otp-options-dark .el-dialog {
  background: var(--otp-bg-white) !important;
}
.main_app.otp-options-dark .el-dialog__header {
  background: var(--otp-bg) !important;
  border-color: var(--otp-border) !important;
}
.main_app.otp-options-dark .el-dialog__title {
  color: var(--otp-text-primary) !important;
}
.main_app.otp-options-dark .el-dialog__body {
  background: var(--otp-bg-white) !important;
}
.main_app.otp-options-dark .el-radio__label {
  color: var(--otp-text-primary) !important;
}
.main_app.otp-options-dark .el-textarea__inner {
  background: var(--otp-bg) !important;
  border-color: var(--otp-border) !important;
  color: var(--otp-text-primary) !important;
}
.main_app.otp-options-dark .el-collapse-item__header {
  background: transparent !important;
  color: var(--otp-text-primary) !important;
  border-color: var(--otp-border) !important;
}
.main_app.otp-options-dark .el-collapse-item__wrap {
  background: transparent !important;
  border-color: var(--otp-border) !important;
}
.main_app.otp-options-dark .el-message-box {
  background: var(--otp-bg-white) !important;
}

/* ===== Element UI Overrides ===== */
.el-button--primary {
  background: var(--otp-primary) !important;
  border-color: var(--otp-primary) !important;
  border-radius: var(--otp-radius-sm) !important;
  font-weight: 500;
  transition: all var(--otp-transition) !important;
}
.el-button--primary:hover {
  background: var(--otp-primary-light) !important;
  border-color: var(--otp-primary-light) !important;
  transform: translateY(-1px);
  box-shadow: var(--otp-shadow-md);
}

.el-button--warning {
  border-radius: var(--otp-radius-sm) !important;
  font-weight: 500;
}

.el-button--mini {
  border-radius: var(--otp-radius-sm) !important;
  font-weight: 500;
}

.el-dialog {
  border-radius: var(--otp-radius-lg) !important;
  overflow: hidden;
  box-shadow: var(--otp-shadow-lg) !important;
}
.el-dialog__header {
  background: var(--otp-bg);
  border-bottom: 1px solid var(--otp-border-light);
  padding: 16px 24px !important;
}
.el-dialog__title {
  font-weight: 600;
  font-size: 15px;
  color: var(--otp-text-primary);
}
.el-dialog__body {
  padding: 24px !important;
}

.el-message-box {
  border-radius: var(--otp-radius-lg) !important;
}

.el-tooltip__popper {
  border-radius: var(--otp-radius-sm) !important;
}

/* ===== Global Scrollbar ===== */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.15);
  transition: background var(--otp-transition);
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.25);
}
::-webkit-scrollbar-track {
  background: transparent;
}

/* ===== Global selection ===== */
::selection {
  background: var(--otp-primary-bg);
  color: var(--otp-primary);
}
</style>
