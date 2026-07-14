<template>
  <div class="otp-home">
    <template v-if="isTabs">
      <tab-group @change="onChange"></tab-group>
      <tabs class="otp-tabs" :tab-group="tab" :active-group-index="activeGroupIndex"></tabs>
    </template>
    <div v-else class="otp-welcome">
      <div class="otp-welcome-card">
        <img src="../../../assets/logo.png" class="otp-welcome-logo"/>
        <h2>ArborTab | 树签</h2>
        <p class="otp-welcome-desc">更实用的新一代标签页管理工具</p>
        <div class="otp-welcome-features">
          <div class="otp-welcome-feature">
            <i class="el-icon-monitor"></i>
            <span>更友好的管理界面</span>
          </div>
          <div class="otp-welcome-feature">
            <i class="el-icon-star-off"></i>
            <span>更友好的使用体验</span>
          </div>
          <div class="otp-welcome-feature">
            <i class="el-icon-cloudy"></i>
            <span>支持数据云同步</span>
          </div>
        </div>
        <div class="otp-welcome-actions">
          <a href="https://www.miniits.com/note/open?id=1680169521620" target="_blank" class="otp-welcome-link">如何使用？</a>
          <el-button @click="onUpTab" type="primary" size="medium">收起标签页</el-button>
          <span @click="goManage" class="otp-welcome-enter">进入管理页</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TabGroup from './TabGroup.vue';
import Tabs from './Tabs.vue';
import { isEmpty, toast } from '@/libs/util';
import {
  CACHE_TABS_GROUP, COLLECT_TABS,
  getStorage
} from '@/libs/Storage';
import EventBus from '@/libs/EventBus';

export default {
  components: {
    TabGroup, Tabs
  },
  name: 'Index',
  data () {
    return {
      isTabs: true,
      activeGroupIndex: 0,
      tab: {
        time: null, tabs: [{ favIconUrl: null, path: null, title: null }]
      }
    };
  },
  mounted () {
    this.isTabs = !isEmpty(getStorage(CACHE_TABS_GROUP)) || !isEmpty(getStorage(COLLECT_TABS));
    EventBus.$on('refresh', () => {
      this.isTabs = !isEmpty(getStorage(CACHE_TABS_GROUP));
      this.init(true);
    });
  },
  methods: {
    goManage () {
      this.isTabs = true;
    },
    onUpTab () {
      chrome.tabs.query({}, (res) => {
        if (isEmpty(res) || res.length <= 1) {
          toast('暂无标签页可收起');
          return;
        }
        EventBus.$emit('onUpTab');
        setTimeout(() => {
          this.isTabs = true;
        }, 800);
      });
    },
    onChange (item, index) {
      this.tab = item;
      this.activeGroupIndex = index;
    },
    init (isRefresh) {
      setTimeout(() => {
        EventBus.$emit('init_tab_data');
      }, 1200);
    }
  }
};
</script>

<style lang="less" scoped>
.otp-home {
  display: flex;

  .otp-tabs {
    flex: 1;
  }

  .otp-welcome {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: calc(100vh - 56px);
    background: var(--otp-bg);

    .otp-welcome-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 60px 48px;
      background: var(--otp-bg-white);
      border-radius: var(--otp-radius-xl);
      box-shadow: var(--otp-shadow-md);
      max-width: 420px;

      .otp-welcome-logo {
        width: 64px;
        height: 64px;
        border-radius: var(--otp-radius-lg);
        margin-bottom: 20px;
      }

      h2 {
        font-size: 24px;
        font-weight: 700;
        color: var(--otp-text-primary);
        margin: 0 0 8px;
      }

      .otp-welcome-desc {
        font-size: 14px;
        color: var(--otp-text-secondary);
        margin: 0 0 32px;
      }

      .otp-welcome-features {
        display: flex;
        gap: 24px;
        margin-bottom: 40px;

        .otp-welcome-feature {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;

          i {
            font-size: 28px;
            color: var(--otp-primary);
            opacity: 0.7;
          }

          span {
            font-size: 12px;
            color: var(--otp-text-secondary);
            white-space: nowrap;
          }
        }
      }

      .otp-welcome-actions {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        width: 100%;

        .otp-welcome-link {
          font-size: 13px;
          color: var(--otp-primary);
          text-decoration: none;
          transition: opacity var(--otp-transition);

          &:hover {
            opacity: 0.7;
          }
        }

        .otp-welcome-enter {
          font-size: 13px;
          color: var(--otp-primary);
          cursor: pointer;
          transition: opacity var(--otp-transition);

          &:hover {
            opacity: 0.7;
          }
        }
      }
    }
  }
}
</style>
