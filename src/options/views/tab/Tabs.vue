<template>
  <div class="otp-content">
    <div class="otp-content-inner">
      <!-- 工具栏 -->
      <div class="otp-toolbar">
        <template v-if="activeGroupIndex<0">
          <div class="otp-toolbar-info">
            搜索结果：共 {{ tabGroupItem.tabs.length }} 个标签页
          </div>
        </template>
        <template v-else>
          <div class="otp-toolbar-actions">
            <el-tooltip effect="dark" content="创建分组" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(20)">
                <i class="el-icon-circle-plus-outline"></i>
              </div>
            </el-tooltip>
            <el-tooltip effect="dark" content="合并分组" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(60)">
                <i class="el-icon-copy-document"></i>
              </div>
            </el-tooltip>
            <div class="otp-toolbar-divider"></div>
            <el-tooltip effect="dark" content="打开所有" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(0)">
                <i class="el-icon-connection"></i>
              </div>
            </el-tooltip>
            <el-tooltip effect="dark" content="一键去重" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(50)">
                <i class="el-icon-magic-stick"></i>
              </div>
            </el-tooltip>
            <el-tooltip effect="dark" content="名称排序" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(30)">
                <name-sort-icon :color="nameSortColor"></name-sort-icon>
              </div>
            </el-tooltip>
            <el-tooltip effect="dark" content="域名排序" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(40)">
                <url-sort-icon :color="urlSortColor"></url-sort-icon>
              </div>
            </el-tooltip>
            <div class="otp-toolbar-divider"></div>
            <el-tooltip effect="dark" content="设置" placement="bottom">
              <div class="otp-toolbar-btn" @click="toolbarBtn(10)">
                <i class="el-icon-setting"></i>
              </div>
            </el-tooltip>
            <el-tooltip effect="dark" content="删除标签组" placement="bottom">
              <div class="otp-toolbar-btn otp-toolbar-btn-danger" @click="toolbarBtn(1)">
                <i class="el-icon-delete"></i>
              </div>
            </el-tooltip>
          </div>
          <div class="otp-toolbar-meta">
            创建于 {{ formatTime(tabGroupItem.createDate * 1000) }} · {{ tabGroupItem.tabs.length }} 个标签页
          </div>
        </template>
      </div>

      <!-- 标签列表 -->
      <div class="otp-tab-list">
        <template v-if="tabGroupItem.tabs!==null&&tabGroupItem.tabs.length>0">
          <div class="otp-tab-item" v-for="(site,index) in tabGroupItem.tabs" :key="site.id">
            <!-- 拖拽放置区域 -->
            <div v-if="site.dragStatus" @dragover="e=>e.preventDefault()"
                 @drop="changeTabSort($event,site,index)" draggable="true"
                 class="otp-tab-drop-zone"></div>
            <!-- 标签项 -->
            <div v-else class="otp-tab-item-inner">
              <div class="otp-tab-item-actions">
                <i class="el-icon-delete otp-tab-item-delete"
                   v-if="activeGroupIndex>=-1" @click="deleteItem(site,index)"></i>
                <i @click="iconBtn(site)" v-if="tabGroup.tabGroup!=='collect_id'" class="otp-tab-item-collect">
                  <collect :collected="isCollected(site)"></collect>
                </i>
              </div>
              <div class="otp-tab-item-content"
                   @dragend="dragendTab"
                   @dragover="onDragover($event,index)"
                   @dragstart="dragstartTab($event,site,index)" draggable="true"
                   @click="onSite(site,index)">
                <img class="otp-tab-favicon" v-if="site.favIconUrl!=null"
                     :src="site.favIconUrl">
                <div v-else class="otp-tab-favicon otp-tab-favicon-placeholder">
                  <i class="el-icon-link"></i>
                </div>
                <div class="otp-tab-title">{{ site.title }}</div>
                <div class="otp-tab-source" v-if="activeGroupIndex<0&&tabGroupItem.tabGroup!=='collect_id'">
                  {{ site.groupName }}
                </div>
              </div>
            </div>
          </div>
        </template>
        <div v-else class="otp-tab-empty">
          <i class="el-icon-folder-opened"></i>
          <span>暂无标签页</span>
        </div>
      </div>
    </div>
    <setting-dialog :show="isShowSettingDialog" @close="onClose"></setting-dialog>
    <merge-group :show="isShowMergeGroupDialog" @close="onClose"></merge-group>
  </div>
</template>

<script>

import { getStorage, isAuthorization, COLLECT_TABS } from '../../../libs/Storage';
import { dateFormatStr, isEmpty, openSite, toast } from '../../../libs/util';
import { collectApi, deleteApi, deleteTabGroupApi, lockTab, setTabSort } from '../../../api/OtherApi.js';
import EventBus from '@/libs/EventBus';
import Collect from '../../components/icon/Collect.vue';
import NameSortIcon from '../../components/icon/NameSortIcon.vue';
import UrlSortIcon from '../../components/icon/UrlSortIcon.vue';
import SettingDialog from './SettingDialog.vue';
import MergeGroup from './MergeGroup.vue';

export default {
  name: 'tabs',
  components: {
    Collect,
    NameSortIcon,
    UrlSortIcon,
    SettingDialog,
    MergeGroup
  },
  props: {
    activeGroupIndex: {
      type: Number,
      default: 0
    },
    tabGroup: {
      type: Object,
      deep: true,
      immediate: true,
      default () {
        return { time: null, val: [] };
      }
    }
  },
  data () {
    return {
      nameSortColor: '#9CA3AF',
      urlSortColor: '#9CA3AF',
      placeItemIndex: null,
      currentDratIndex: null,
      currentDratItem: null,
      isShowSettingDialog: false,
      isShowMergeGroupDialog: false,
      tabGroupItem: { time: null, tabs: [] },
      tempTabs: null,
      collectedIds: new Set()
    };
  },
  watch: {
    tabGroup (v) {
      this.tabGroupItem = v;
      this.tempTabs = Object.assign({}, v);
    }
  },
  methods: {
    refreshCollectedIds () {
      let ids = new Set();
      let collectTabs = getStorage(COLLECT_TABS);
      if (!isEmpty(collectTabs)) {
        try {
          JSON.parse(collectTabs).forEach(t => {
            if (t.sourceId != null) ids.add(String(t.sourceId));
          });
        } catch (e) {}
      }
      this.collectedIds = ids;
    },
    isCollected (site) {
      return this.collectedIds.has(String(site.id));
    },
    formatTime (v) {
      if (isEmpty(v)) {
        return null;
      }
      return dateFormatStr(new Date(v), 'yyyy-MM-dd');
    },
    onDragover ($event, index) {
      this.placeItemIndex = index;
      $event.preventDefault();
      let temp = this.tabGroupItem.tabs;
      temp = temp.filter((t) => isEmpty(t.dragStatus));
      temp.splice(index, 0, { dragStatus: true });
      this.tabGroupItem.tabs = temp;
    },
    changeTabSort (event, item, index) {
      event.preventDefault();
      let val = this.tabGroupItem.tabs.filter(t => t.id !== this.currentDratItem.id);
      val.splice(this.placeItemIndex, 0, this.currentDratItem);
      this.tabGroupItem.tabs = val.filter((t) => isEmpty(t.dragStatus));
      EventBus.$emit('updateTabItem', this.tabGroupItem);
      if (isAuthorization()) {
        setTabSort(this.tabGroupItem.tabs);
      }
    },
    deleteItem (item, index, message = '删除成功') {
      this.tabGroupItem.tabs = this.tabGroupItem.tabs.filter((t) => isEmpty(t.dragStatus));
      this.tabGroupItem.tabs.splice(index, 1);
      this.tempTabs.tabs = this.tempTabs.tabs.filter(t => t.id !== item.id);
      EventBus.$emit('updateTabItem', this.tabGroupItem);
      toast(message);
      if (isAuthorization()) {
        deleteApi(item.id);
      }
    },
    onSite (item, index) {
      if (isEmpty(item.path)) {
        toast('该链接异常，无URL地址,建议删除');
        return;
      }
      let ds = getStorage('delete_site') || 2;
      if (1 === +ds) {
        this.deleteItem(item, index);
      }
      openSite(item.path);
    },
    iconBtn (item) {
      collectApi(item);
    },
    dragendTab () {
      EventBus.$emit('tab_drop');
      setTimeout(() => {
        EventBus.$emit('dragstartTab', null);
      }, 100);
    },
    dragstartTab (e, site, index) {
      this.currentDratIndex = index;
      this.currentDratItem = site;
      EventBus.$emit('dragstartTab', site);
    },
    toolbarBtn (type) {
      if (0 === type) {
        const rawTabs = JSON.parse(JSON.stringify(this.tabGroupItem.tabs));
        const pathMap = {};
        const validTabs = rawTabs.filter(item => {
          if (isEmpty(item.path)) item.path = 'about:blank';
          if (pathMap[item.path]) return false;
          pathMap[item.path] = true;
          return true;
        });

        validTabs.forEach(item => {
          try {
            if (item.path.startsWith('http')) {
              const url = new URL(item.path);
              const link = document.createElement('link');
              link.rel = 'dns-prefetch';
              link.href = url.origin;
              document.head.appendChild(link);
            }
          } catch (e) {}
        });

        const urlList = validTabs.map(item => item.path);
        chrome.runtime.sendMessage({
          type: "BACKGROUND_OPEN_TABS",
          urls: urlList
        });
      }

      if (1 === type) {
        this.$confirm('是否删除当前标签组？', '确认信息', {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          callback: (res) => {
            if ('confirm' === res) {
              this.deleteTabGroup();
            }
          }
        });
      }
      if (2 === type) {
        this.$emit('upTab');
      }
      if (3 === type) {
        this.tabGroupItem.lock = !this.tabGroupItem.lock;
        EventBus.$emit('updateTabItem', this.tabGroupItem);
        lockTab(this.tabGroupItem.tabGroup, this.tabGroupItem.lock);
      }
      if (10 === type) {
        this.isShowSettingDialog = true;
      }
      if (20 === type) {
        EventBus.$emit('createGroup');
      }
      if (30 === type) {
        this.nameSortColor = this.nameSortColor === '#9CA3AF' ? '#4F6BF6' : '#9CA3AF';
        let tempTabs = [...this.tempTabs.tabs];
        this.sortTab(tempTabs, this.nameSortColor, this.urlSortColor);
      }
      if (40 === type) {
        this.urlSortColor = this.urlSortColor === '#9CA3AF' ? '#4F6BF6' : '#9CA3AF';
        let tempTabs = [...this.tempTabs.tabs];
        this.sortTab(tempTabs, this.nameSortColor, this.urlSortColor);
      }
      if (50 === type) {
        let duplication = Object.assign({}, this.tabGroupItem.tabs);
        const uniqueObjects = Object.values(
          duplication.tabs.reduce((acc, obj) => {
            acc[obj.path] = obj;
            return acc;
          }, {})
        );

        let ids = uniqueObjects.map(t => t.id);

        duplication.tabs = uniqueObjects;
        EventBus.$emit('updateTabItem', duplication);
        toast('已去重');
        if (isAuthorization()) {
          for (let valElement of this.tabGroupItem.tabs) {
            if (!ids.includes(valElement.id)) {
              deleteApi(valElement.id);
            }
          }
        }
        this.tabGroupItem = duplication;
      }
      if (60 === type) {
        this.isShowMergeGroupDialog = true;
      }
    },
    sortTab (tempTabs, nameColor, urlColor) {
      if ('#4F6BF6' === nameColor) {
        tempTabs.sort((a, b) => {
          if (a.title < b.title) {
            return -1;
          } else if (a.title > b.title) {
            return 1;
          } else {
            return 0;
          }
        });
      }
      if ('#4F6BF6' === urlColor) {
        tempTabs.sort((a, b) => {
          if (a.path < b.path) {
            return 1;
          } else if (a.path > b.path) {
            return -1;
          } else {
            return 0;
          }
        });
      }
      this.tabGroupItem.tabs = tempTabs;
    },
    onClose () {
      this.isShowSettingDialog = false;
      this.isShowMergeGroupDialog = false;
    },
    deleteTabGroup () {
      EventBus.$emit('deleteGroup');
      if (isAuthorization()) {
        deleteTabGroupApi(this.tabGroupItem.id);
      }
      toast('标签组已删除');
    },
    deleteDragstartTab () {
      this.deleteItem(this.currentDratItem, this.currentDratIndex, '移动成功');
    }
  },
  mounted () {
    this.refreshCollectedIds();
    EventBus.$on('init_tab_data', this.refreshCollectedIds);
    EventBus.$on('deleteDragstartTab', this.deleteDragstartTab);
  },
  beforeDestroy () {
    EventBus.$off('init_tab_data', this.refreshCollectedIds);
    EventBus.$off('deleteDragstartTab', this.deleteDragstartTab);
  }
};
</script>

<style scoped lang="less">
.otp-content {
  flex: 1;
  height: calc(100vh - 56px);
  overflow-y: auto;

  .otp-content-inner {
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  /* ===== 工具栏 ===== */
  .otp-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 20px;
    background: var(--otp-bg-white);
    border-bottom: 1px solid var(--otp-border-light);
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 10;

    .otp-toolbar-actions {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .otp-toolbar-btn {
      width: 34px;
      height: 34px;
      border-radius: var(--otp-radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--otp-text-secondary);
      transition: all var(--otp-transition);
      font-size: 17px;

      &:hover {
        background: var(--otp-primary-bg);
        color: var(--otp-primary);
      }

      &-danger:hover {
        background: rgba(239, 68, 68, 0.08);
        color: var(--otp-danger);
      }
    }

    .otp-toolbar-divider {
      width: 1px;
      height: 20px;
      background: var(--otp-border);
      margin: 0 6px;
    }

    .otp-toolbar-info {
      font-size: 13px;
      color: var(--otp-text-secondary);
    }

    .otp-toolbar-meta {
      font-size: 12px;
      color: var(--otp-text-tertiary);
    }
  }

  /* ===== 标签列表 ===== */
  .otp-tab-list {
    flex: 1;
    padding: 12px 20px;
  }

  .otp-tab-item {
    margin-bottom: 4px;

    .otp-tab-drop-zone {
      border: 2px dashed var(--otp-border);
      border-radius: var(--otp-radius);
      height: 40px;
      background: var(--otp-primary-bg);
      transition: all var(--otp-transition);
    }

    .otp-tab-item-inner {
      display: flex;
      align-items: center;
      border-radius: var(--otp-radius);
      transition: all var(--otp-transition);
      position: relative;

      .otp-tab-item-actions {
        display: flex;
        align-items: center;
        gap: 2px;
        padding-right: 4px;
        opacity: 0;
        transition: opacity var(--otp-transition);
        flex-shrink: 0;
      }

      &:hover .otp-tab-item-actions {
        opacity: 1;
      }

      .otp-tab-item-delete {
        font-size: 14px;
        cursor: pointer;
        color: var(--otp-text-tertiary);
        padding: 4px;
        border-radius: 4px;
        transition: all var(--otp-transition);

        &:hover {
          color: var(--otp-danger);
          background: rgba(239, 68, 68, 0.08);
        }
      }

      .otp-tab-item-collect {
        font-size: 14px;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        transition: all var(--otp-transition);
      }

      .otp-tab-item-content {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;
        padding: 10px 14px;
        border-radius: var(--otp-radius);
        cursor: pointer;
        transition: all var(--otp-transition);

        &:hover {
          background: var(--otp-bg-white);
          box-shadow: var(--otp-shadow-sm);
        }
      }

      .otp-tab-favicon {
        width: 18px;
        height: 18px;
        border-radius: 3px;
        margin-right: 12px;
        flex-shrink: 0;

        &-placeholder {
          width: 18px;
          height: 18px;
          background: var(--otp-border-light);
          display: flex;
          align-items: center;
          justify-content: center;

          i {
            font-size: 11px;
            color: var(--otp-text-tertiary);
          }
        }
      }

      .otp-tab-title {
        flex: 1;
        font-size: 13px;
        color: var(--otp-text-primary);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: 1.4;
        transition: color var(--otp-transition);
      }

      .otp-tab-source {
        font-size: 11px;
        color: var(--otp-text-tertiary);
        margin-left: 12px;
        flex-shrink: 0;
        background: var(--otp-primary-bg);
        color: var(--otp-primary);
        padding: 2px 8px;
        border-radius: 10px;
      }
    }
  }

  /* ===== 空状态 ===== */
  .otp-tab-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80px 0;
    color: var(--otp-text-tertiary);

    i {
      font-size: 48px;
      margin-bottom: 12px;
      opacity: 0.4;
    }

    span {
      font-size: 14px;
    }
  }
}
</style>
