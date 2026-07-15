<template>
  <div class="otp-header">
    <div class="otp-header-logo">
      <img src="../../assets/logo.png"/>
      <span class="otp-header-logo-text">ArborTab | 树签</span>
    </div>
    <div class="otp-header-center">
      <div class="otp-header-search">
        <i class="el-icon-search"></i>
        <input v-model="filterKey" @input="onFilter" placeholder="搜索标签页..."/>
      </div>
    </div>
    <div class="otp-header-actions">
      <div class="otp-header-newtab" @click="onToggleNewTab" :title="newtabEnabled ? '当前：开启，点击关闭' : '当前：关闭，点击开启'">
        <span class="otp-header-newtab-label">自定义新标签页</span>
        <span class="otp-header-newtab-switch" :class="{ active: newtabEnabled }">
          <span class="otp-header-newtab-dot"></span>
        </span>
      </div>
      <div class="otp-header-guide" @click="goGuide">操作指引</div>
    </div>

    <!-- 确认弹窗 -->
    <div class="otp-newtab-dialog-overlay" v-if="showNewTabDialog" @click.self="showNewTabDialog = false">
      <!-- 开启弹窗 -->
      <div class="otp-newtab-dialog" v-if="!newtabEnabled">
        <h3>开启自定义新标签页</h3>
        <p>将替换浏览器默认新标签页，显示您保存的标签组</p>
        <div class="otp-newtab-dialog-options">
          <label class="otp-newtab-dialog-check">
            <input type="checkbox" v-model="newtabSetDefault"/>
            <span>设为默认新标签页</span>
          </label>
          <label class="otp-newtab-dialog-check">
            <input type="checkbox" v-model="newtabImportTabs"/>
            <span>导入现有标签组</span>
          </label>
        </div>
        <div class="otp-newtab-dialog-actions">
          <button class="otp-newtab-dialog-cancel" @click="showNewTabDialog = false">取消</button>
          <button class="otp-newtab-dialog-confirm" @click="confirmNewTab">确认开启</button>
        </div>
      </div>
      <!-- 关闭弹窗 -->
      <div class="otp-newtab-dialog" v-else>
        <h3>关闭自定义新标签页</h3>
        <p>将恢复浏览器默认新标签页，已打开的自定义标签页也将被替换</p>
        <div class="otp-newtab-dialog-actions">
          <button class="otp-newtab-dialog-cancel" @click="showNewTabDialog = false">取消</button>
          <button class="otp-newtab-dialog-confirm" @click="confirmDisableNewTab">确认关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import EventBus from '@/libs/EventBus';
import { getStorage, setStorage, CACHE_TABS_GROUP } from '@/libs/Storage';

export default {
  name: 'SelfHeader',
  data () {
    return {
      filterKey: null,
      newtabEnabled: false,
      showNewTabDialog: false,
      newtabSetDefault: true,
      newtabImportTabs: true
    };
  },
  methods: {
    goGuide () {
      this.$router.push({ name: '/guide' });
    },
    onFilter () {
      EventBus.$emit('filter', this.filterKey);
    },
    onToggleNewTab () {
      if (this.newtabEnabled) {
        // 关闭 - 弹出确认窗
        this.showNewTabDialog = true;
      } else {
        // 开启 - 弹出确认窗
        this.newtabSetDefault = true;
        this.newtabImportTabs = true;
        this.showNewTabDialog = true;
      }
    },
    confirmDisableNewTab () {
      this.newtabEnabled = false;
      this.saveNewTabConfig();
      this.showNewTabDialog = false;
      // 通知 service_worker 将所有已打开的自定义新标签页重定向回系统默认
      try {
        chrome.runtime.sendMessage({ type: 'RESTORE_NATIVE_NEWTABS' });
      } catch (e) {}
      // 打开一个系统默认新标签页
      chrome.tabs.create({ url: 'edge://newtab' });
    },
    confirmNewTab () {
      if (!this.newtabSetDefault && !this.newtabImportTabs) {
        this.showNewTabDialog = false;
        return;
      }
      this.newtabEnabled = true;
      this.saveNewTabConfig();

      // 导入现有标签组到 chrome.storage
      if (this.newtabImportTabs) {
        const cache = getStorage(CACHE_TABS_GROUP);
        if (cache) {
          try {
            const tabs = JSON.parse(cache);
            this.syncTabCache(tabs);
          } catch (e) {}
        }
      }

      this.showNewTabDialog = false;

      // 打开自定义新标签页预览
      if (this.newtabSetDefault) {
        chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
      }
    },
    saveNewTabConfig () {
      try {
        chrome.storage.local.set({ otp_newtab_enabled: this.newtabEnabled });
      } catch (e) {}
    },
    syncTabCache (data) {
      try {
        chrome.storage.local.set({ otp_tab_cache: data });
      } catch (e) {}
    },
    loadNewTabConfig () {
      try {
        chrome.storage.local.get(['otp_newtab_enabled'], (result) => {
          this.newtabEnabled = result.otp_newtab_enabled === true;
        });
      } catch (e) {}
    }
  },
  mounted () {
    this.loadNewTabConfig();
  }
};
</script>

<style lang="less" scoped>
.otp-header {
  background: var(--otp-sidebar-bg);
  height: 56px;
  width: 100%;
  display: flex;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  position: relative;
  z-index: 100;
  box-sizing: border-box;

  .otp-header-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--otp-text-white);
    flex-shrink: 0;
    width: 280px;
    padding-right: 16px;
    box-sizing: border-box;

    > img {
      width: 32px;
      height: 32px;
      border-radius: var(--otp-radius-sm);
    }

    .otp-header-logo-text {
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.3px;
    }
  }

  .otp-header-center {
    flex: 1;
    display: flex;
    justify-content: center;
    min-width: 0;

    .otp-header-search {
      width: 100%;
      max-width: 520px;
      display: flex;
      align-items: center;
      border-radius: var(--otp-radius);
      height: 36px;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.08);
      padding: 0 12px;
      transition: all var(--otp-transition);
      flex-shrink: 0;

      &:focus-within {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.2);
        box-shadow: 0 0 0 3px rgba(79, 107, 246, 0.15);
      }

      > i {
        font-size: 16px;
        color: rgba(255, 255, 255, 0.45);
        margin-right: 8px;
        transition: color var(--otp-transition);
      }

      &:focus-within > i {
        color: rgba(255, 255, 255, 0.7);
      }

      > input {
        background: transparent;
        outline: none;
        border: none;
        height: 100%;
        width: 100%;
        color: var(--otp-text-white);
        font-size: 13px;
        letter-spacing: 0.2px;

        &::placeholder {
          color: rgba(255, 255, 255, 0.35);
        }
      }
    }
  }

  .otp-header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;

    .otp-header-newtab {
      display: flex; align-items: center; gap: 8px;
      padding: 5px 12px; border-radius: var(--otp-radius-sm);
      cursor: pointer; transition: all var(--otp-transition);
      user-select: none;

      .otp-header-newtab-label {
        font-size: 13px; color: rgba(255,255,255,0.8);
      }

      .otp-header-newtab-switch {
        width: 32px; height: 18px; border-radius: 9px;
        background: rgba(255,255,255,0.2); position: relative;
        transition: background var(--otp-transition);
        .otp-header-newtab-dot {
          position: absolute; top: 2px; left: 2px;
          width: 14px; height: 14px; border-radius: 50%;
          background: #fff; transition: left var(--otp-transition);
        }
        &.active {
          background: var(--otp-primary);
          .otp-header-newtab-dot { left: 16px; }
        }
      }
      &:hover { background: rgba(255,255,255,0.08); }
    }

    .otp-header-guide {
      padding: 6px 12px; border-radius: var(--otp-radius-sm);
      color: rgba(255,255,255,0.7); font-size: 13px;
      cursor: pointer; transition: all var(--otp-transition);
      white-space: nowrap;
      &:hover { color: var(--otp-text-white); background: rgba(255,255,255,0.1); }
    }
  }
}

/* ===== 确认弹窗 ===== */
.otp-newtab-dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.otp-newtab-dialog {
  background: var(--otp-bg-white);
  border-radius: var(--otp-radius-lg);
  box-shadow: var(--otp-shadow-lg);
  padding: 28px;
  width: 380px;
  max-width: 90vw;

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: var(--otp-text-primary);
    margin: 0 0 8px;
  }

  > p {
    font-size: 13px;
    color: var(--otp-text-secondary);
    margin: 0 0 20px;
  }

  .otp-newtab-dialog-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 24px;
  }

  .otp-newtab-dialog-check {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    font-size: 14px;
    color: var(--otp-text-primary);

    input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: var(--otp-primary);
      cursor: pointer;
    }
  }

  .otp-newtab-dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .otp-newtab-dialog-cancel {
    padding: 8px 16px;
    border: 1px solid var(--otp-border);
    border-radius: var(--otp-radius-sm);
    background: transparent;
    color: var(--otp-text-secondary);
    font-size: 13px;
    cursor: pointer;
    transition: all var(--otp-transition);

    &:hover { border-color: var(--otp-text-tertiary); color: var(--otp-text-primary); }
  }

  .otp-newtab-dialog-confirm {
    padding: 8px 16px;
    border: none;
    border-radius: var(--otp-radius-sm);
    background: var(--otp-primary);
    color: #fff;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--otp-transition);

    &:hover { background: var(--otp-primary-light); }
  }
}
</style>
