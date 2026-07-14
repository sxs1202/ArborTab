<template>
  <div class="otp-setting">
    <el-dialog title="设置" :visible.sync="settingDialogVisible" width="480px"
               :before-close="closeDialog" custom-class="otp-setting-dialog">
      <div class="otp-setting-body">
        <!-- 切换主题 -->
        <div class="otp-theme-section">
          <div class="otp-theme-title">切换主题</div>
          <div class="otp-theme-colors">
            <div v-for="(t, key) in themes" :key="key"
                 class="otp-theme-swatch"
                 :class="{ active: currentTheme === key }"
                 :style="{ background: t.accent }"
                 @click="selectTheme(key)"
                 :title="t.name">
              <svg v-if="currentTheme === key" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
          </div>
          <div class="otp-theme-dark-row" @click="toggleDark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <span>深色模式</span>
            <div class="otp-theme-switch" :class="{ on: isDark }"></div>
          </div>
        </div>
        <div class="otp-setting-divider"></div>
        <div class="otp-setting-item">
          <div class="otp-setting-label">点击图标立即收起</div>
          <el-radio-group v-model="receiveTab" size="mini" @change="settingReceiveTab">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="2">否</el-radio>
          </el-radio-group>
        </div>
        <div class="otp-setting-item">
          <div class="otp-setting-label">打开标签后删除标签</div>
          <el-radio-group v-model="radio" size="mini" @change="settingOpenDeleteSite">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="2">否</el-radio>
          </el-radio-group>
        </div>
        <div class="otp-setting-item">
          <div class="otp-setting-label">收起时忽略固定标签</div>
          <el-radio-group v-model="fixedTab" size="mini" @change="settingOpenFixedTab">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="2">否</el-radio>
          </el-radio-group>
        </div>
        <div class="otp-setting-divider"></div>
        <div class="otp-setting-item">
          <div class="otp-setting-label">导入数据文件</div>
          <div class="otp-setting-file">
            <input type="file" ref="fileInput" @change="onChange" id="otp-file-input" class="otp-file-input"/>
            <label for="otp-file-input" class="otp-file-label">选择文件</label>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { setStorage, getStorage } from '../../../libs/Storage';
import { isEmpty, parseXmlString, toast } from '../../../libs/util';
import EventBus from '../../../libs/EventBus';
import { collectImportApi } from '../../../api/OtherApi';

export default {
  name: 'SettingDialog',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    show (v) {
      if (v) {
        this.settingDialogVisible = v;
      }
    }
  },
  data () {
    return {
      activeNames: [],
      radio: 2,
      fixedTab: 2,
      receiveTab: 2,
      settingDialogVisible: false,
      currentTheme: 'olive',
      isDark: false,
      themes: {
        'olive': { name: '淡黄绿', accent: '#A4B87E', accentHover: '#B8CC96', accentLight: 'rgba(164,184,126,0.12)', sidebarBg: '#33382A', sidebarHover: '#42483A', sidebarActive: '#51584A' },
        'glaze-green': { name: '琉璃绿', accent: '#5E9E8C', accentHover: '#76B5A3', accentLight: 'rgba(94,158,140,0.12)', sidebarBg: '#2A3B36', sidebarHover: '#354D46', sidebarActive: '#405F56' },
        'moss': { name: '苔藓绿', accent: '#6B8F5E', accentHover: '#82A576', accentLight: 'rgba(107,143,94,0.12)', sidebarBg: '#2D3628', sidebarHover: '#3A4434', sidebarActive: '#475240' }
      }
    };
  },
  methods: {
    selectTheme (key) {
      this.currentTheme = key;
      this.applyTheme();
      this.saveThemeToStorage();
    },
    toggleDark () {
      this.isDark = !this.isDark;
      this.applyTheme();
      this.saveThemeToStorage();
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
      const mainApp = document.querySelector('.main_app');
      if (mainApp) {
        if (this.isDark) mainApp.classList.add('otp-options-dark');
        else mainApp.classList.remove('otp-options-dark');
      }
    },
    saveThemeToStorage () {
      try {
        if (chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ otp_theme: this.currentTheme, otp_dark_mode: this.isDark });
        }
      } catch (e) {}
    },
    onChange (e) {
      let reader = new FileReader();
      reader.readAsText(e.target.files[0], 'UTF-8');
      reader.onload = (e) => {
        let fileContent = e.target.result;
        if (fileContent.indexOf('one-tab-pro-group-item') < 0) {
          return toast('文件格式错误（只允许导出后的文件格式）', 'error');
        }
        let dom = parseXmlString(fileContent);
        let groupDom = dom.getElementsByClassName('one-tab-pro-group-item');
        let groupData = [];
        let collectTabs = [];
        for (let i = 0; i < groupDom.length; i++) {
          let baseTime = new Date().getTime();
          ++baseTime;
          let groupElement = groupDom[i];
          let groups = groupElement.getElementsByClassName('one-tab-pro-group-item-title')[0].childNodes[1].innerText;
          let tabGroupName = groups.replace(/\s/g, '').split('-');
          let siteDom = groupElement.getElementsByClassName('one-tab-pro-a-item');
          let res = [];
          for (let siteDomElement of siteDom) {
            let image = siteDomElement.children[0].src;
            let path = siteDomElement.children[1].href;
            let title = siteDomElement.children[1].innerText;
            let tabItem = {
              url: path,
              path: path,
              favIconUrl: image,
              title: title,
              id: ++baseTime,
              index: i,
              tabGroup: baseTime,
              tabGroupName: tabGroupName[0]
            };
            tabItem.tabGroupName = tabGroupName[0];
            res.push(tabItem);
          }
          if (i === 0 && groups.indexOf('我的收藏') >= 0) {
            for (let item of res) {
              collectTabs.push(item);
            }
            continue;
          }
          let time = groups.split('个标签页 ')[1].replace(/\n/g, '');
          let sites = res.filter(s => !s.path.startsWith('chrome://newtab/') && !s.path.startsWith('chrome-extension://'));
          if (isEmpty(sites)) {
            continue;
          }

          let groupItem = {
            createDate: new Date().getTime() / 1000,
            time: time,
            tabGroup: new Date().getTime() + i,
            lock: false,
            tabs: sites,
            tabGroupName: tabGroupName[0],
            name: tabGroupName[0]
          };
          groupData.push(groupItem);
        }
        if (!isEmpty(collectTabs)) {
          collectImportApi(collectTabs);
        }
        for (let reverseElement of groupData.reverse()) {
          EventBus.$emit('saveTabs', reverseElement);
        }
        toast('导入成功');
        this.$refs.fileInput.value = null;
        this.closeDialog();
      };
    },
    settingOpenDeleteSite () {
      setStorage('delete_site', this.radio);
    },
    settingOpenFixedTab () {
      setStorage('fixed_tab', this.fixedTab);
    },
    settingReceiveTab () {
      setStorage('receive_tab', this.receiveTab);
    },
    closeDialog () {
      this.settingDialogVisible = false;
      this.$emit('close');
    }
  },
  mounted () {
    let ds = getStorage('delete_site') || 2;
    this.radio = +ds;
    let fixedTab = getStorage('fixed_tab') || 2;
    this.fixedTab = +fixedTab;
    let receiveTab = getStorage('receive_tab') || 2;
    this.receiveTab = +receiveTab;
    try {
      if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['otp_theme', 'otp_dark_mode'], (result) => {
          if (result.otp_theme && this.themes[result.otp_theme]) this.currentTheme = result.otp_theme;
          else this.saveThemeToStorage();
          if (typeof result.otp_dark_mode === 'boolean') this.isDark = result.otp_dark_mode;
        });
      }
    } catch (e) {}
  }
};
</script>

<style lang="less" scoped>
.otp-setting-body {
  display: flex;
  flex-direction: column;

  .otp-theme-section {
    padding: 8px 0;

    .otp-theme-title {
      font-size: 14px;
      color: var(--otp-text-primary);
      font-weight: 500;
      margin-bottom: 12px;
    }

    .otp-theme-colors {
      display: flex;
      gap: 14px;
      margin-bottom: 16px;
    }

    .otp-theme-swatch {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      border: 3px solid transparent;

      &:hover {
        transform: scale(1.12);
      }

      &.active {
        border-color: var(--otp-text-primary);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }

      svg {
        width: 18px;
        height: 18px;
      }
    }

    .otp-theme-dark-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 4px;
      cursor: pointer;
      border-radius: var(--otp-radius-sm);
      transition: background 0.15s;

      &:hover {
        background: var(--otp-border-light);
      }

      svg {
        width: 18px;
        height: 18px;
        color: var(--otp-text-secondary);
      }

      span {
        flex: 1;
        font-size: 14px;
        color: var(--otp-text-primary);
      }

      .otp-theme-switch {
        width: 40px;
        height: 22px;
        background: var(--otp-border);
        border-radius: 11px;
        position: relative;
        transition: background 0.2s;
        flex-shrink: 0;

        &::after {
          content: '';
          position: absolute;
          top: 3px;
          left: 3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          transition: transform 0.2s;
        }

        &.on {
          background: var(--otp-primary);
        }

        &.on::after {
          transform: translateX(18px);
        }
      }
    }
  }

  .otp-setting-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 0;
    border-bottom: 1px solid var(--otp-border-light);

    .otp-setting-label {
      font-size: 14px;
      color: var(--otp-text-primary);
      font-weight: 500;
    }

    .otp-setting-file {
      .otp-file-input {
        display: none;
      }

      .otp-file-label {
        display: inline-block;
        padding: 6px 16px;
        background: var(--otp-primary-bg);
        color: var(--otp-primary);
        border-radius: var(--otp-radius-sm);
        cursor: pointer;
        font-size: 13px;
        font-weight: 500;
        transition: all var(--otp-transition);

        &:hover {
          background: rgba(79, 107, 246, 0.15);
        }
      }
    }

    .el-collapse {
      flex: 1;
      border: none;
    }

    .otp-onetab-import {
      text-align: left;

      .otp-onetab-help {
        font-size: 13px;
        color: var(--otp-primary);
        text-decoration: none;
        display: inline-block;
        margin-bottom: 10px;

        &:hover {
          opacity: 0.7;
        }
      }
    }
  }

  .otp-setting-divider {
    height: 8px;
  }

  .otp-setting-tutorial {
    font-size: 13px;
    color: var(--otp-primary);
    text-decoration: none;
    padding: 8px 0;
    display: inline-block;

    &:hover {
      opacity: 0.7;
    }
  }
}
</style>
