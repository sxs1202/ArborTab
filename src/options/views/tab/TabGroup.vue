<template>
  <div class="otp-sidebar">
    <div class="otp-sidebar-header">
      <el-button size="mini" @click="onUpTab" type="primary" icon="el-icon-download">收起标签页</el-button>
      <el-button size="mini" @click="exportHtmlBtn" icon="el-icon-upload2">导出</el-button>
    </div>
    <div class="otp-sidebar-list">
      <!-- 收藏组 -->
      <div class="otp-sidebar-collect"
           v-if="collectTabs.tabs.length>0"
           @click="changeTabItem(collectTabs,-1)">
        <div class="otp-sidebar-collect-icon">
          <i class="el-icon-star-on"></i>
        </div>
        <div class="otp-sidebar-collect-info">
          <div class="otp-sidebar-collect-name">我的收藏</div>
          <div class="otp-sidebar-collect-count">{{ collectTabs.tabs.length }} 个标签页</div>
        </div>
      </div>

      <!-- 标签组列表 -->
      <div :class="['otp-sidebar-group', activeIndex===index?'otp-sidebar-group-active':'']"
           v-for="(item,index) in tabGroups" :key="index"
           @click="changeTabItem(item,index)"
           draggable="true"
           @dragstart="onGroupDragStart($event, index)"
           @dragover.prevent="onGroupDragOver($event, index)"
           @drop="onGroupDrop($event, index)">
        <div class="otp-sidebar-group-indicator"
             :class="{'otp-sidebar-group-indicator-active': activeIndex===index}"></div>
        <div class="otp-sidebar-group-content"
             @drop="placeTab($event,item,index)" @dragover="onDragover($event,index)">
          <div class="otp-sidebar-group-input">
            <input v-model="item.name"
                   :style="{'width':item.name.length>0?(item.name.length*11+16)+'px':'80px'}"
                   placeholder="未命名标签组" @input="updateGroupName"/>
          </div>
          <div class="otp-sidebar-group-meta">
            <span class="otp-sidebar-group-count">
              <i class="el-icon-paperclip"></i> {{ item.tabs.length }}
            </span>
            <span class="otp-sidebar-group-time">
              <i class="el-icon-time"></i> {{ formatTime(item.createDate * 1000) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  CACHE_TABS_GROUP, COLLECT_TABS, getStorage, isAuthorization, removeItem, setStorage
} from '@/libs/Storage';
import {
  getCollectTabs, getTabsApi, modifyGroupName, saveTabGroupApi, saveTabsApi, setTabGroupSort
} from '../../../api/OtherApi';
import {
  dateFormatStr, getTabs, isEmpty, exportHtml, toast, uuid
} from '../../../libs/util.js';
import eventBus from '@/libs/EventBus';

export default {
  name: 'TabGroup',
  data() {
    return {
      lastTabId: -1, currentDragstartTab: null, placeIndex: null, activeIndex: 0, sendTab: null,
      tabGroups: [], collectTabs: { tabs: [] },
      _dragGroupIndex: null
    };
  },
  methods: {
    onFilter(v) {
      if (isEmpty(v)) {
        this.initTabs();
        return;
      }
      let tgs = [];
      for (let tabGroup of this.tabGroups) {
        for (let valElement of tabGroup.tabs) {
          if (isEmpty(valElement.title)) continue;
          if (valElement.title.toLowerCase().indexOf(v.toLowerCase()) >= 0) {
            valElement.groupName = tabGroup.name;
            tgs.push(valElement);
          }
        }
      }
      this.changeTabItem({ tabs: tgs, name: "搜索结果" }, -1);
    },
    async onUpTab() { getTabs((res) => { this.filterUpTab(res); }); },
    filterUpTab(res, groupName = '未命名标签组') {
      let sites = res; if (isEmpty(sites)) return;
      for (let site of sites) { site.path = site.url; site.id = uuid(); site.tabGroupName = groupName; }
      let currentTime = new Date().getTime();
      this.tabGroupItem = { createDate: currentTime / 1000, tabGroup: currentTime, id: uuid(), lock: false, tabs: sites, name: groupName };
      this.saveTabs(this.tabGroupItem);
    },
    saveTabs(groupItem) {
      this.tabGroups.splice(0, 0, groupItem); setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); this.changeTabItem(groupItem, 0);
      if (isAuthorization()) {
        saveTabGroupApi(groupItem.tabs).then((res) => {
          setStorage(CACHE_TABS_GROUP, JSON.stringify(res.data.data)); this.tabGroups = res.data.data; this.changeTabItem(res.data.data[0], 0);
        });
      }
    },
    importOneTabData(groups) {
      let index = groups.length;
      for (let i = 0; i < groups.length; i++) {
        this.filterUpTab(groups[i], '来自：导入OneTab-' + (index)); --index;
      }
      toast('导入成功'); this.initTabs();
    },
    changeTabItem(item, index) { this.activeIndex = index; this.$emit('change', item, index); },
    // 标签组拖拽排序
    onGroupDragStart(e, index) {
      this._dragGroupIndex = index;
      e.dataTransfer.effectAllowed = 'move';
    },
    onGroupDragOver(e, index) {
      e.preventDefault();
    },
    onGroupDrop(e, index) {
      e.preventDefault();
      const from = this._dragGroupIndex;
      if (from === null || from === index) return;
      const item = this.tabGroups.splice(from, 1)[0];
      this.tabGroups.splice(index, 0, item);
      this.activeIndex = index;
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      this._dragGroupIndex = null;
    },
    placeTab(event, item, index) {
      event.preventDefault(); if (index === this.activeIndex) return;
      let dragGroup = this.tabGroups[index]; let newtab = Object.assign({}, this.currentDragstartTab);
      newtab.id = new Date().getTime(); dragGroup.tabs.splice(0, 0, newtab);
      newtab.createDate = new Date().getTime(); newtab.tabGroup = dragGroup.tabGroup; newtab.sort = 0; newtab.tabGroupId = dragGroup.id;
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      if (isAuthorization()) { saveTabsApi([newtab]).then((res) => { setStorage(CACHE_TABS_GROUP, JSON.stringify(res.data.data)); }); }
      eventBus.$emit('deleteDragstartTab'); this.placeIndex = null;
    },
    onDragover($event, index) { $event.preventDefault(); this.placeIndex = index; },
    updateGroupName(e) {
      if (isAuthorization()) { let item = this.tabGroups[this.activeIndex]; modifyGroupName(item.id, item.name); }
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
    },
    formatTime(v) { return isEmpty(v) ? null : dateFormatStr(new Date(v), 'yyyy-MM-dd'); },
    notNet(isChange) {
      let temp = getStorage(CACHE_TABS_GROUP);
      if (!isEmpty(temp)) { temp = JSON.parse(temp); this.setTabGroup(temp, isChange); }
      temp = getStorage(COLLECT_TABS);
      if (!isEmpty(temp)) { temp = JSON.parse(temp); this.collectTabs = { tabGroup: 'collect_id', tabs: temp }; }
    },
    initTabs(isChange = true) {
      this.notNet(isChange);
      const cache = getStorage(CACHE_TABS_GROUP);
      if (cache) {
        try {
          const tagData = JSON.parse(cache);
          chrome.runtime.sendMessage({ type: "REFRESH_TAB_CACHE", data: tagData });
        } catch (e) {}
      }
      if (isAuthorization()) {
        getTabsApi().then((res) => {
          if (res.status != 200) return;
          let _res = res.data.data; this.saveSendTab(_res); if (isEmpty(_res)) return;
          setStorage(CACHE_TABS_GROUP, JSON.stringify(_res));
          chrome.runtime.sendMessage({ type: "REFRESH_TAB_CACHE", data: _res });
          this.setTabGroup(_res, isChange);
        }).catch(() => {});
        this.getCollectTabData();
      }
    },
    saveSendTab() {
      if (!isEmpty(this.sendTab)) {
        let newtab = Object.assign({}, this.sendTab); newtab.createDate = new Date().getTime(); newtab.path = newtab.url;
        saveTabsApi([newtab]).then((res) => { this.initTabs(); });
        this.sendTab = null;
      }
    },
    onSendTab(tab) {
      if (isAuthorization()) { this.sendTab = tab; this.initTabs(); return; }
      let temp = getStorage(CACHE_TABS_GROUP);
      if (!isEmpty(temp)) {
        let site = tab; site.id = new Date().getTime(); site.path = site.url;
        temp = JSON.parse(temp); temp[0].tabs = temp[0].tabs.filter(s => s.url !== tab.url); temp[0].tabs.splice(0, 0, site);
        setStorage(CACHE_TABS_GROUP, JSON.stringify(temp));
      } else { this.filterUpTab([tab]); eventBus.$emit('refresh'); }
      this.initTabs();
    },
    getCollectTabData() {
      getCollectTabs().then(res => {
        let _res = res.data.data; if (isEmpty(_res)) { removeItem(COLLECT_TABS); return; }
        setStorage(COLLECT_TABS, JSON.stringify(_res)); this.collectTabs = { tabGroup: 'collect_id', tabs: _res };
      });
    },
    setTabGroup(_res, isChange) {
      let collectTabs = getStorage('collect_tabs');
      if (!isEmpty(collectTabs)) { this.collectTabs = { tabGroup: 'collect_id', tabs: JSON.parse(collectTabs) }; }
      for (let re of _res) { if (isEmpty(re.name)) re.name = '未命名标签组'; }
      this.tabGroups = _res;
      if (isChange) this.changeTabItem(this.tabGroups[0], 0);
    },
    exportHtmlBtn() {
      let tabGroups = [...this.tabGroups];
      let collectTabs = getStorage('collect_tabs');
      if (!isEmpty(collectTabs)) { collectTabs = { tabGroup: 'collect_id', name: '我的收藏', time: '', tabs: JSON.parse(collectTabs) }; tabGroups.splice(0, 0, collectTabs); }
      exportHtml(tabGroups);
    },
    createGroup() {
      let createTime = new Date().getTime();
      this.tabGroups.splice(0, 0, { tabGroup: createTime, name: '未命名标签组', tabs: [], id: createTime, createDate: createTime / 1000 });
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); this.changeTabItem(this.tabGroups[0], 0);
    },
    getAllTagsFromList(groupList) {
      let allTags = [];
      if (groupList) groupList.forEach(g => { if (g.tabs) allTags = allTags.concat(g.tabs); });
      return allTags;
    }
  },
  mounted() {
    this.initTabs();
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'send_tab' && !isEmpty(message.tab)) this.onSendTab(message.tab);
      if (message.type === 'receive_tab') { let receive = getStorage(message.type); if (!isEmpty(receive) && +receive === 1) this.onUpTab(); }
      if (message.type === 'one_tab_pro_send_right_or_left') {
        this.filterUpTab(message.tabs, message.groupName);
        let ids = message.tabs.map(t => t.id); chrome.tabs.remove(ids, () => { });
      }
    });
    eventBus.$on('updateTabItem', (item) => {
      if (item.tabGroup === 'collect_id') {
        item.tabs.length <= 0 ? removeItem('collect_tabs') : setStorage('collect_tabs', JSON.stringify(item.tabs));
      } else {
        if (!isEmpty(item.tabs)) this.tabGroups.splice(this.activeIndex, 1, item);
        if (isEmpty(this.tabGroups)) { removeItem(CACHE_TABS_GROUP); eventBus.$emit('refresh'); return; }
        setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      }
    });
    eventBus.$on('deleteGroup', () => {
      this.tabGroups.splice(this.activeIndex, 1);
      if (isEmpty(this.tabGroups)) { removeItem(CACHE_TABS_GROUP); eventBus.$emit('refresh'); }
      else { setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); this.changeTabItem(this.tabGroups[0], 0); }
    });
    eventBus.$on('filter', this.onFilter);
    eventBus.$on('init_tab_data', this.initTabs);
    eventBus.$on('onUpTab', this.onUpTab);
    eventBus.$on('saveTabs', this.saveTabs);
    eventBus.$on('importOneTabData', this.importOneTabData);
    eventBus.$on('dragstartTab', (tab) => { this.currentDragstartTab = tab; });
    eventBus.$on('tab_drop', () => { this.placeIndex = null; });
    eventBus.$on('createGroup', this.createGroup);
    eventBus.$on('initCollectTabData', this.getCollectTabData);
  }
};
</script>

<style lang="less" scoped>
.otp-sidebar {
  display: flex;
  height: calc(100vh - 56px);
  flex-direction: column;
  min-width: 280px;
  max-width: 320px;
  background: var(--otp-sidebar-bg);
  border-right: 1px solid rgba(255, 255, 255, 0.06);

  .otp-sidebar-header {
    padding: 16px 16px 12px;
    display: flex;
    gap: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }

  .otp-sidebar-list {
    display: flex;
    height: 100%;
    flex-direction: column;
    overflow-y: auto;
    padding: 8px;
  }

  .otp-sidebar-collect {
    display: flex;
    align-items: center;
    padding: 12px 14px;
    border-radius: var(--otp-radius);
    cursor: pointer;
    transition: all var(--otp-transition);
    margin-bottom: 4px;

    &:hover {
      background: var(--otp-sidebar-hover);
    }

    .otp-sidebar-collect-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--otp-radius-sm);
      background: rgba(245, 158, 11, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 10px;
      flex-shrink: 0;

      i {
        font-size: 18px;
        color: #F59E0B;
      }
    }

    .otp-sidebar-collect-info {
      flex: 1;
      min-width: 0;
    }

    .otp-sidebar-collect-name {
      font-size: 13px;
      font-weight: 600;
      color: var(--otp-text-white);
      margin-bottom: 2px;
    }

    .otp-sidebar-collect-count {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.4);
    }
  }

  .otp-sidebar-group {
    display: flex;
    align-items: stretch;
    padding: 2px 0;
    cursor: pointer;
    border-radius: var(--otp-radius);
    transition: all var(--otp-transition);
    margin-bottom: 2px;

    &:hover {
      background: var(--otp-sidebar-hover);
    }

    &-active {
      background: var(--otp-sidebar-active);

      .otp-sidebar-group-indicator-active {
        opacity: 1;
      }

      .otp-sidebar-group-name,
      .otp-sidebar-group-input input {
        color: var(--otp-text-white);
      }
    }

    .otp-sidebar-group-indicator {
      width: 3px;
      border-radius: 0 3px 3px 0;
      background: var(--otp-primary);
      opacity: 0;
      transition: opacity var(--otp-transition);
      flex-shrink: 0;
      margin: 4px 0;
    }

    .otp-sidebar-group-indicator-active {
      opacity: 1;
    }

    .otp-sidebar-group-content {
      flex: 1;
      padding: 10px 12px;
      position: relative;
      min-width: 0;
    }

    .otp-sidebar-group-input {
      margin-bottom: 4px;

      input {
        border: none;
        outline: none;
        background: none;
        color: rgba(255, 255, 255, 0.85);
        font-size: 13px;
        font-weight: 500;
        width: 80px;

        &::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }
      }
    }

    .otp-sidebar-group-meta {
      display: flex;
      gap: 12px;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.35);

      i {
        margin-right: 3px;
      }
    }

    // 拖拽排序视觉提示
    .otp-sidebar-group[draggable="true"] {
      cursor: grab;
      &:active { cursor: grabbing; opacity: 0.7; }
    }
  }
}
</style>
