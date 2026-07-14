<template>
  <div class="otp-sidepanel" :class="{ 'otp-dark': isDark }">
    <!-- Header -->
    <div class="otp-header">
      <div class="otp-header-left">
        <span class="otp-logo-emoji">🌳🌳🌳</span>
      </div>
      <div class="otp-header-right">
        <div class="otp-view-toggle">
          <button :class="{ active: viewMode === 'live' }" @click="switchView('live')">实时</button>
          <button :class="{ active: viewMode === 'saved' }" @click="switchView('saved')">已保存</button>
        </div>
        <div class="otp-theme-area">
          <button class="otp-btn-icon" @click="showThemePicker = !showThemePicker" title="切换主题">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/>
              <line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/>
              <line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/>
            </svg>
          </button>
          <div v-if="showThemePicker" class="otp-theme-picker-overlay" @click="showThemePicker = false"></div>
          <div v-if="showThemePicker" class="otp-theme-picker" @click.stop>
            <div class="otp-theme-picker-label">主题色</div>
            <div class="otp-theme-colors">
              <div v-for="(t, key) in themes" :key="key" class="otp-theme-swatch" :class="{ active: currentTheme === key }"
                   :style="{ background: t.accent }" @click="setTheme(key)" :title="t.name">
                <svg v-if="currentTheme === key" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </div>
            <div class="otp-theme-picker-divider"></div>
            <div class="otp-theme-dark-row" @click="toggleDark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              <span>深色模式</span>
              <div class="otp-mini-switch" :class="{ on: isDark }"></div>
            </div>
          </div>
        </div>
        <button class="otp-btn-icon" @click="openOptions" title="完整管理页面">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- ============ LIVE VIEW ============ -->
    <template v-if="viewMode === 'live'">
      <div class="otp-toolbar">
        <button class="otp-btn-primary" @click="collapseAllLive">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
          <span>收起全部</span>
        </button>
        <button class="otp-btn-secondary" @click="regroup" title="重新分组">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/>
            <path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>
          </svg>
        </button>
        <button class="otp-btn-secondary" @click="showExport = true" title="导出">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </button>
      </div>

      <div class="otp-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="liveSearchKey" placeholder="搜索标签页..."/>
      </div>

      <div class="otp-live-body">
        <div v-if="liveGroups.length === 0 && liveUngrouped.length === 0" class="otp-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <p>当前窗口没有打开的标签</p>
        </div>

        <div v-for="group in filteredLiveGroups" :key="group.id" class="otp-live-group">
          <div class="otp-live-group-header" @click="toggleGroupCollapse(group.id)">
            <span class="otp-collapse-arrow" :class="{ 'otp-collapsed': collapsedGroups[group.id] }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
            <span class="otp-live-group-name">{{ group.name }}</span>
            <span v-if="group.type === 'manual'" class="otp-badge-manual">手动</span>
            <span class="otp-live-group-count">{{ group.tabs.length }}</span>
            <button class="otp-group-collapse-btn" @click.stop="collapseLiveGroup(group)" title="收起此组">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
          <div v-show="!collapsedGroups[group.id]" class="otp-live-group-tabs"
               @dragover.prevent="onDragOverGroup($event, group)"
               @drop="onDropToGroup($event, group)">
            <div v-for="tab in group.tabs" :key="tab.id"
                 class="otp-tab-item"
                 draggable="true"
                 @dragstart="onDragStartTab($event, tab, group)"
                 @click="activateTab(tab.id)">
              <div class="otp-tab-favicon">
                <img v-if="tab.favIconUrl" :src="tab.favIconUrl" :alt="tab.title"/>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
              </div>
              <div class="otp-tab-content">
                <div class="otp-tab-title">{{ tab.title || '加载中...' }}</div>
                <div class="otp-tab-url">{{ getDomain(tab.url) }}</div>
              </div>
              <div class="otp-tab-actions">
                <button class="otp-tab-action-btn" @click.stop="startSaveTab($event, tab)" title="收起">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
                </button>
                <button class="otp-tab-action-btn otp-danger" @click.stop="closeLiveTab(tab.id)" title="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="filteredLiveUngrouped.length > 0" class="otp-live-group">
          <div class="otp-live-group-header otp-ungrouped-header" @click="toggleGroupCollapse('ungrouped')">
            <span class="otp-collapse-arrow" :class="{ 'otp-collapsed': collapsedGroups['ungrouped'] }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
            <span class="otp-live-group-name">未分组</span>
            <span class="otp-live-group-count">{{ filteredLiveUngrouped.length }}</span>
            <button class="otp-group-collapse-btn" @click.stop="collapseUngrouped" title="收起未分组">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
          <div v-show="!collapsedGroups['ungrouped']" class="otp-live-group-tabs"
               @dragover.prevent="onDragOverGroup($event, ungroupedObj)"
               @drop="onDropToGroup($event, ungroupedObj)">
            <div v-for="tab in filteredLiveUngrouped" :key="tab.id"
                 class="otp-tab-item"
                 draggable="true"
                 @dragstart="onDragStartTab($event, tab, ungroupedObj)"
                 @click="activateTab(tab.id)">
              <div class="otp-tab-favicon">
                <img v-if="tab.favIconUrl" :src="tab.favIconUrl" :alt="tab.title"/>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
              </div>
              <div class="otp-tab-content">
                <div class="otp-tab-title">{{ tab.title || '加载中...' }}</div>
                <div class="otp-tab-url">{{ getDomain(tab.url) }}</div>
              </div>
              <div class="otp-tab-actions">
                <button class="otp-tab-action-btn" @click.stop="startSaveTab($event, tab)" title="收起">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
                </button>
                <button class="otp-tab-action-btn otp-danger" @click.stop="closeLiveTab(tab.id)" title="关闭">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Save Tab Picker -->
      <div v-if="showSavePicker" class="otp-save-picker-overlay" @click="closeSavePicker">
        <div class="otp-save-picker" :style="{ top: savePickerY + 'px' }" @click.stop>
          <div class="otp-save-picker-title">收起到组</div>
          <div class="otp-save-picker-item otp-save-new" @click="saveTabToNewGroup">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>新建组</span>
          </div>
          <div v-for="(group, index) in tabGroups" :key="group.id" class="otp-save-picker-item" @click="saveTabToGroup(index)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span>{{ group.name || '未命名' }}</span>
            <span class="otp-save-picker-count">{{ group.tabs.length }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- ============ SAVED VIEW ============ -->
    <template v-else>
      <div class="otp-toolbar">
        <button class="otp-btn-primary" @click="onUpTab">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
          <span>收起标签</span>
        </button>
        <button class="otp-btn-secondary" @click="showExport = true" title="导出">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </button>
        <button class="otp-btn-secondary" @click="showSettings = true" title="设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      <div class="otp-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="searchKey" placeholder="搜索标签页..."/>
      </div>

      <div class="otp-body">
        <div class="otp-groups">
          <div class="otp-group-item otp-collect" v-if="collectTabs.length > 0"
               :class="{ 'otp-group-active': activeGroupIndex === -1 }" @click="changeGroup(-1)">
            <div class="otp-group-seq">*</div>
            <div class="otp-group-meta"><span>{{ collectTabs.length }} 个</span></div>
          </div>
          <div v-for="(group, index) in tabGroups" :key="group.id"
               class="otp-group-item" :class="{ 'otp-group-active': activeGroupIndex === index }" @click="changeGroup(index)">
            <div class="otp-group-seq">{{ index + 1 }}</div>
            <div class="otp-group-meta"><span>{{ group.tabs.length }} 个</span><span>{{ formatDate(group.createDate) }}</span></div>
          </div>
        </div>
        <div class="otp-tabs">
          <div v-if="currentGroup && currentGroup.tabs.length > 0" class="otp-tabs-header">
            <div class="otp-tabs-title">
              <span v-if="!editingGroupName" @dblclick="startEditGroupName">{{ currentGroup.name || '我的收藏' }}</span>
              <input v-else v-model="editingNameValue" class="otp-tabs-title-input"
                     @blur="finishEditGroupName" @keydown.enter="finishEditGroupName" ref="groupNameInput"/>
              <span class="otp-tabs-count">{{ currentGroup.tabs.length }} 个标签</span>
            </div>
            <div class="otp-tabs-actions">
              <button class="otp-tab-action-btn" v-if="activeGroupIndex >= 0" @click="moveGroup(activeGroupIndex, -1)" :disabled="activeGroupIndex === 0" title="上移">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
              </button>
              <button class="otp-tab-action-btn" v-if="activeGroupIndex >= 0" @click="moveGroup(activeGroupIndex, 1)" :disabled="activeGroupIndex >= tabGroups.length - 1" title="下移">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <button class="otp-tab-action-btn" v-if="activeGroupIndex >= 0" @click="deleteGroup(activeGroupIndex)" title="删除组">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
              <button class="otp-tab-action-btn" @click="openAllTabs" title="打开全部">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21a9 9 0 0 0 9-9 9.75 9.75 0 0 0-6.74-8.76L12 3"/><path d="M12 21a9 9 0 0 1-9-9 9.75 9.75 0 0 1 6.74-8.76L12 3"/></svg>
              </button>
              <button class="otp-tab-action-btn" @click="deduplicateTabs" title="去重">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"/><path d="M16 16h2a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v2"/></svg>
              </button>
              <button class="otp-tab-action-btn" @click="sortByName" title="排序">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16"/><path d="M4 14h16"/><path d="M4 8h16"/></svg>
              </button>
            </div>
          </div>
          <div class="otp-tabs-list">
            <template v-if="filteredTabs.length > 0">
              <div v-for="(tab, index) in filteredTabs" :key="tab.id" class="otp-tab-item" @click="openTab(tab, index)">
                <div class="otp-tab-favicon">
                  <img v-if="tab.favIconUrl" :src="tab.favIconUrl" :alt="tab.title"/>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                </div>
                <div class="otp-tab-content">
                  <div class="otp-tab-title">{{ tab.title }}</div>
                  <div class="otp-tab-url">{{ getDomain(tab.path || tab.url) }}</div>
                </div>
                <div class="otp-tab-actions">
                  <button class="otp-tab-action-btn" :class="{ 'otp-collected': isCollected(tab) }" @click.stop="collectTab(tab)" :title="isCollected(tab) ? '取消收藏' : '收藏'">
                    <svg viewBox="0 0 24 24" :fill="isCollected(tab) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  </button>
                  <button class="otp-tab-action-btn otp-danger" @click.stop="deleteTab(index)" title="删除">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              </div>
            </template>
            <div v-else class="otp-empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              <p>{{ searchKey ? '没有找到匹配的标签' : '暂无标签页' }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Export Dialog -->
    <div class="otp-dialog-overlay" v-if="showExport" @click="showExport = false">
      <div class="otp-dialog" @click.stop>
        <div class="otp-dialog-header"><span>导出数据</span><button @click="showExport = false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
        <div class="otp-dialog-body">
          <p>将当前所有标签组导出为 HTML 文件</p>
          <button class="otp-btn-primary" @click="exportHtml" style="width:100%"><span>导出 HTML</span></button>
        </div>
      </div>
    </div>

    <!-- Settings Dialog -->
    <div class="otp-dialog-overlay" v-if="showSettings" @click="showSettings = false">
      <div class="otp-dialog" @click.stop>
        <div class="otp-dialog-header"><span>设置</span><button @click="showSettings = false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
        <div class="otp-dialog-body">
          <div class="otp-setting-item"><span>打开标签后删除</span><label class="otp-switch"><input type="checkbox" v-model="deleteAfterOpen" @change="saveSetting('delete_site', deleteAfterOpen ? 1 : 2)"/><span class="otp-slider"></span></label></div>
          <div class="otp-setting-item"><span>收起时忽略固定标签</span><label class="otp-switch"><input type="checkbox" v-model="ignorePinned" @change="saveSetting('fixed_tab', ignorePinned ? 1 : 2)"/><span class="otp-slider"></span></label></div>
          <div class="otp-setting-item"><span>点击图标立即收起</span><label class="otp-switch"><input type="checkbox" v-model="autoCollapse" @change="saveSetting('receive_tab', autoCollapse ? 1 : 2)"/><span class="otp-slider"></span></label></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { isEmpty, uuid, dateFormatStr } from '../libs/util';
import { getStorage, setStorage, CACHE_TABS_GROUP, COLLECT_TABS } from '../libs/Storage';

export default {
  name: 'ArborTabSidePanel',
  data() {
    return {
      isDark: false,
      currentTheme: 'olive',
      showThemePicker: false,
      themes: {
        'olive': { name: '淡黄绿', accent: '#A4B87E', accentHover: '#B8CC96', accentLight: 'rgba(164,184,126,0.12)' },
        'glaze-green': { name: '琉璃绿', accent: '#5E9E8C', accentHover: '#76B5A3', accentLight: 'rgba(94,158,140,0.12)' },
        'moss': { name: '苔藓绿', accent: '#6B8F5E', accentHover: '#82A576', accentLight: 'rgba(107,143,94,0.12)' }
      },
      viewMode: 'live',
      // Live view
      liveGroups: [],
      liveUngrouped: [],
      collapsedGroups: {},
      manualTabMap: {},
      liveSearchKey: '',
      dragTab: null,
      dragFromGroup: null,
      // Saved view
      searchKey: '',
      tabGroups: [],
      collectTabs: [],
      activeGroupIndex: 0,
      // Settings
      showSettings: false,
      showExport: false,
      deleteAfterOpen: false,
      ignorePinned: false,
      autoCollapse: false,
      // Save tab picker
      showSavePicker: false,
      savingTab: null,
      savePickerY: 0,
      // Group name editing
      editingGroupName: false,
      editingNameValue: ''
    };
  },
  computed: {
    ungroupedObj() {
      return { id: 'ungrouped', tabs: this.liveUngrouped, type: 'auto' };
    },
    filteredLiveGroups() {
      if (!this.liveSearchKey) return this.liveGroups;
      const key = this.liveSearchKey.toLowerCase();
      return this.liveGroups.map(g => ({
        ...g,
        tabs: g.tabs.filter(t => t.title && t.title.toLowerCase().includes(key))
      })).filter(g => g.tabs.length > 0);
    },
    filteredLiveUngrouped() {
      if (!this.liveSearchKey) return this.liveUngrouped;
      const key = this.liveSearchKey.toLowerCase();
      return this.liveUngrouped.filter(t => t.title && t.title.toLowerCase().includes(key));
    },
    currentGroup() {
      if (this.activeGroupIndex === -1) return { name: '我的收藏', tabs: this.collectTabs };
      return this.tabGroups[this.activeGroupIndex] || { tabs: [] };
    },
    filteredTabs() {
      if (!this.searchKey) return this.currentGroup.tabs || [];
      const key = this.searchKey.toLowerCase();
      return (this.currentGroup.tabs || []).filter(tab => tab.title && tab.title.toLowerCase().includes(key));
    }
  },
  mounted() {
    this.initTheme();
    this.loadSettings();
    this.initSavedTabs();
    this.fetchAndGroupLiveTabs();
    this.setupLiveListeners();
    // 通知新标签页侧边栏已打开
    try { chrome.storage.local.set({ otp_sidepanel_open: true }); } catch (e) {}
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  },
  beforeDestroy() {
    this.removeLiveListeners();
    // 通知新标签页侧边栏已关闭
    try { chrome.storage.local.set({ otp_sidepanel_open: false }); } catch (e) {}
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
  },
  methods: {
    _onVisibilityChange() {
      try { chrome.storage.local.set({ otp_sidepanel_open: !document.hidden }); } catch (e) {}
    },
    // ===== Theme =====
    initTheme() {
      const loadTheme = () => {
        try {
          if (chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['otp_theme', 'otp_dark_mode'], (result) => {
              if (result.otp_theme && this.themes[result.otp_theme]) this.currentTheme = result.otp_theme;
              else this.saveThemeToStorage(); // 存储的key已失效，写回默认值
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
          chrome.storage.onChanged.addListener((changes) => {
            if (changes.otp_theme && changes.otp_theme.newValue && this.themes[changes.otp_theme.newValue]) {
              this.currentTheme = changes.otp_theme.newValue;
              this.applyTheme();
            }
            if (changes.otp_dark_mode !== undefined) {
              this.isDark = changes.otp_dark_mode.newValue;
              this.applyTheme();
            }
          });
        }
      } catch (e) {}
    },
    applyTheme() {
      const theme = this.themes[this.currentTheme];
      if (!theme) return;
      const root = document.documentElement;
      root.style.setProperty('--accent', theme.accent);
      root.style.setProperty('--accent-hover', theme.accentHover);
      root.style.setProperty('--accent-light', theme.accentLight);
      if (this.isDark) this.$el.classList.add('otp-dark');
      else this.$el.classList.remove('otp-dark');
    },
    setTheme(key) {
      this.currentTheme = key;
      this.applyTheme();
      this.saveThemeToStorage();
    },
    toggleDark() {
      this.isDark = !this.isDark;
      this.applyTheme();
      this.saveThemeToStorage();
    },
    saveThemeToStorage() {
      try {
        if (chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ otp_theme: this.currentTheme, otp_dark_mode: this.isDark });
        }
      } catch (e) {}
    },
    openOptions() { chrome.runtime.openOptionsPage(); },

    // ===== View Switch =====
    switchView(mode) {
      this.viewMode = mode;
      if (mode === 'live') this.fetchAndGroupLiveTabs();
    },

    // ===== LIVE VIEW: Core Grouping Algorithm =====
    fetchAndGroupLiveTabs() {
      chrome.tabs.query({ currentWindow: true }, (tabs) => {
        if (chrome.runtime.lastError) return;
        // Filter out extension pages and new tab pages
        const validTabs = tabs.filter(t => {
          if (!t.url) return false;
          if (t.url.startsWith('chrome-extension://') && t.url.includes('sidepanel')) return false;
          if (t.url === 'edge://newtab/' || t.url === 'chrome://newtab/') return false;
          return true;
        });
        this.buildGroups(validTabs);
      });
    },

    buildGroups(tabs) {
      const tabIdSet = new Set(tabs.map(t => t.id));
      const tabMap = {};
      tabs.forEach(t => { tabMap[t.id] = t; });

      // Find root for each tab via openerTabId chain
      const tabRootMap = {};
      const findRoot = (tabId, visited) => {
        if (visited.has(tabId)) return tabId;
        visited.add(tabId);
        const tab = tabMap[tabId];
        if (!tab) return tabId;
        const openerId = tab.openerTabId;
        if (!openerId || openerId <= 0 || !tabIdSet.has(openerId)) return tabId;
        return findRoot(openerId, visited);
      };
      tabs.forEach(t => { tabRootMap[t.id] = findRoot(t.id, new Set()); });

      // Preserve manual assignments
      const groupsMap = {};
      const assignedTabIds = new Set();

      // First: restore manual groups
      const manualGroups = {};
      Object.entries(this.manualTabMap).forEach(([tabIdStr, groupId]) => {
        const tabId = +tabIdStr;
        const tab = tabMap[tabId];
        if (!tab) { delete this.manualTabMap[tabIdStr]; return; }
        if (!manualGroups[groupId]) manualGroups[groupId] = { id: groupId, name: '', type: 'manual', tabs: [], collapsed: !!this.collapsedGroups[groupId] };
        manualGroups[groupId].tabs.push(tab);
        assignedTabIds.add(tabId);
      });

      // Then: auto-group remaining tabs
      const autoTabs = tabs.filter(t => !assignedTabIds.has(t.id));
      autoTabs.forEach(tab => {
        const rootId = tabRootMap[tab.id];
        if (!groupsMap[rootId]) {
          const rootTab = tabMap[rootId];
          groupsMap[rootId] = {
            id: 'auto-' + rootId,
            name: this.truncateTitle(rootTab.title || '未命名任务'),
            type: 'auto',
            tabs: [],
            collapsed: !!this.collapsedGroups['auto-' + rootId]
          };
        }
        groupsMap[rootId].tabs.push(tab);
      });

      // Merge: auto groups with 2+ tabs stay; 1-tab groups go to ungrouped
      const liveGroups = [];
      const ungrouped = [];
      Object.values(groupsMap).forEach(g => {
        if (g.tabs.length >= 2) {
          liveGroups.push(g);
        } else {
          ungrouped.push(...g.tabs);
        }
      });

      // Add manual groups
      Object.values(manualGroups).forEach(g => {
        if (g.tabs.length > 0) {
          if (!g.name) g.name = this.truncateTitle(g.tabs[0].title || '手动分组');
          liveGroups.push(g);
        }
      });

      // Sort: auto groups first, then manual
      liveGroups.sort((a, b) => {
        if (a.type === b.type) return 0;
        return a.type === 'auto' ? -1 : 1;
      });

      this.liveGroups = liveGroups;
      this.liveUngrouped = ungrouped;
    },

    truncateTitle(title) {
      if (!title) return '未命名任务';
      return title.length > 30 ? title.substring(0, 30) + '...' : title;
    },

    // ===== LIVE VIEW: Event Listeners =====
    setupLiveListeners() {
      if (!chrome.tabs) return;
      this._onTabCreated = (tab) => { if (tab.windowId === chrome.windows.WINDOW_ID_CURRENT) this.fetchAndGroupLiveTabs(); };
      this._onTabRemoved = (tabId, info) => { if (info.isWindowClosing) return; this.fetchAndGroupLiveTabs(); };
      this._onTabUpdated = (tabId, info, tab) => { if (info.title || info.url) this.fetchAndGroupLiveTabs(); };

      try {
        chrome.tabs.onCreated.addListener(this._onTabCreated);
        chrome.tabs.onRemoved.addListener(this._onTabRemoved);
        chrome.tabs.onUpdated.addListener(this._onTabUpdated);
      } catch (e) { console.warn('Tab listeners failed:', e); }
    },
    removeLiveListeners() {
      try {
        if (this._onTabCreated) chrome.tabs.onCreated.removeListener(this._onTabCreated);
        if (this._onTabRemoved) chrome.tabs.onRemoved.removeListener(this._onTabRemoved);
        if (this._onTabUpdated) chrome.tabs.onUpdated.removeListener(this._onTabUpdated);
      } catch (e) {}
    },

    // ===== LIVE VIEW: Group Actions =====
    toggleGroupCollapse(groupId) {
      this.$set(this.collapsedGroups, groupId, !this.collapsedGroups[groupId]);
    },

    activateTab(tabId) {
      chrome.tabs.update(tabId, { active: true });
    },

    closeLiveTab(tabId) {
      chrome.tabs.remove(tabId);
    },

    // ===== LIVE VIEW: Save Single Tab =====
    startSaveTab(e, tab) {
      this.savingTab = tab;
      const rect = e.target.closest('.otp-tab-action-btn').getBoundingClientRect();
      const panelRect = this.$el.getBoundingClientRect();
      this.savePickerY = rect.bottom - panelRect.top;
      this.showSavePicker = true;
    },
    closeSavePicker() {
      this.showSavePicker = false;
      this.savingTab = null;
    },
    saveTabToNewGroup() {
      if (!this.savingTab) return;
      const tab = this.savingTab;
      const now = new Date().getTime();
      this.tabGroups.unshift({
        createDate: now / 1000, tabGroup: now, id: uuid(), lock: false,
        tabs: [{ id: uuid(), url: tab.url, path: tab.url, title: tab.title, favIconUrl: tab.favIconUrl }],
        name: this.truncateTitle(tab.title || '未命名标签组')
      });
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      chrome.tabs.remove(tab.id);
      this.showToast('已收起到新组');
      this.closeSavePicker();
    },
    saveTabToGroup(index) {
      if (!this.savingTab) return;
      const tab = this.savingTab;
      const group = this.tabGroups[index];
      group.tabs.push({ id: uuid(), url: tab.url, path: tab.url, title: tab.title, favIconUrl: tab.favIconUrl });
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      chrome.tabs.remove(tab.id);
      this.showToast('已收起到「' + (group.name || '未命名') + '」');
      this.closeSavePicker();
    },

    // ===== LIVE VIEW: Collapse Ungrouped =====
    collapseUngrouped() {
      if (this.liveUngrouped.length === 0) return;
      const now = new Date().getTime();
      this.tabGroups.unshift({
        createDate: now / 1000, tabGroup: now, id: uuid(), lock: false,
        tabs: this.liveUngrouped.map(t => ({ id: uuid(), url: t.url, path: t.url, title: t.title, favIconUrl: t.favIconUrl })),
        name: '未分组'
      });
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      chrome.tabs.remove(this.liveUngrouped.map(t => t.id));
      this.showToast('已收起未分组');
    },

    regroup() {
      this.manualTabMap = {};
      this.collapsedGroups = {};
      this.fetchAndGroupLiveTabs();
      this.showToast('已重新分组');
    },

    // ===== LIVE VIEW: Drag & Drop =====
    onDragStartTab(e, tab, fromGroup) {
      this.dragTab = tab;
      this.dragFromGroup = fromGroup;
      e.dataTransfer.effectAllowed = 'move';
    },
    onDragOverGroup(e, group) {
      e.dataTransfer.dropEffect = 'move';
    },
    onDropToGroup(e, targetGroup) {
      if (!this.dragTab || !this.dragFromGroup) return;
      if (targetGroup.id === this.dragFromGroup.id) { this.dragTab = null; this.dragFromGroup = null; return; }

      // Remove from source
      if (this.dragFromGroup.id === 'ungrouped') {
        const idx = this.liveUngrouped.findIndex(t => t.id === this.dragTab.id);
        if (idx >= 0) this.liveUngrouped.splice(idx, 1);
      } else {
        const srcGroup = this.liveGroups.find(g => g.id === this.dragFromGroup.id);
        if (srcGroup) {
          const idx = srcGroup.tabs.findIndex(t => t.id === this.dragTab.id);
          if (idx >= 0) srcGroup.tabs.splice(idx, 1);
        }
      }

      // Add to target
      if (targetGroup.id === 'ungrouped') {
        this.liveUngrouped.push(this.dragTab);
        // Remove manual assignment
        delete this.manualTabMap[this.dragTab.id];
      } else {
        const tgtGroup = this.liveGroups.find(g => g.id === targetGroup.id);
        if (tgtGroup) {
          tgtGroup.tabs.push(this.dragTab);
          tgtGroup.type = 'manual';
          this.manualTabMap[this.dragTab.id] = tgtGroup.id;
        }
      }

      // Clean up empty auto groups
      this.liveGroups = this.liveGroups.filter(g => g.tabs.length > 0);

      this.dragTab = null;
      this.dragFromGroup = null;
    },

    // ===== LIVE VIEW: Collapse (Save) =====
    collapseLiveGroup(group) {
      if (group.tabs.length === 0) return;
      const now = new Date().getTime();
      const newGroup = {
        createDate: now / 1000,
        tabGroup: now,
        id: uuid(),
        lock: false,
        tabs: group.tabs.map(t => ({ id: uuid(), url: t.url, path: t.url, title: t.title, favIconUrl: t.favIconUrl })),
        name: group.name
      };
      this.tabGroups.unshift(newGroup);
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));

      // Close tabs
      chrome.tabs.remove(group.tabs.map(t => t.id));
      this.showToast('已收起 ' + group.tabs.length + ' 个标签');
    },

    collapseAllLive() {
      const allTabs = [];
      this.liveGroups.forEach(g => { allTabs.push(...g.tabs); });
      allTabs.push(...this.liveUngrouped);
      if (allTabs.length === 0) { this.showToast('没有标签可收起'); return; }

      const now = new Date().getTime();
      // Save each group separately
      this.liveGroups.forEach(group => {
        if (group.tabs.length > 0) {
          this.tabGroups.unshift({
            createDate: now / 1000, tabGroup: now, id: uuid(), lock: false,
            tabs: group.tabs.map(t => ({ id: uuid(), url: t.url, path: t.url, title: t.title, favIconUrl: t.favIconUrl })),
            name: group.name
          });
        }
      });
      // Save ungrouped as one group
      if (this.liveUngrouped.length > 0) {
        this.tabGroups.unshift({
          createDate: now / 1000, tabGroup: now, id: uuid(), lock: false,
          tabs: this.liveUngrouped.map(t => ({ id: uuid(), url: t.url, path: t.url, title: t.title, favIconUrl: t.favIconUrl })),
          name: '未分组'
        });
      }
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));

      // 先创建新标签页，再关闭所有旧标签，避免浏览器窗口关闭
      const tabIds = allTabs.map(t => t.id);
      if (tabIds.length > 0) {
        chrome.tabs.create({ url: 'chrome://newtab/' }, () => {
          chrome.tabs.remove(tabIds);
        });
      }

      this.showToast('已收起 ' + allTabs.length + ' 个标签');
    },

    // ===== SAVED VIEW =====
    loadSettings() {
      this.deleteAfterOpen = +(getStorage('delete_site') || 2) === 1;
      this.ignorePinned = +(getStorage('fixed_tab') || 2) === 1;
      this.autoCollapse = +(getStorage('receive_tab') || 2) === 1;
    },
    saveSetting(key, value) { setStorage(key, value); },
    initSavedTabs() {
      try { this.tabGroups = JSON.parse(getStorage(CACHE_TABS_GROUP)) || []; } catch (e) { this.tabGroups = []; }
      try { this.collectTabs = JSON.parse(getStorage(COLLECT_TABS)) || []; } catch (e) { this.collectTabs = []; }
      if (this.activeGroupIndex >= this.tabGroups.length) this.activeGroupIndex = this.tabGroups.length > 0 ? 0 : -1;
      try {
        if (chrome.storage && chrome.storage.onChanged) {
          chrome.storage.onChanged.addListener((changes) => {
            if (changes[CACHE_TABS_GROUP] || changes[COLLECT_TABS]) this.initSavedTabs();
          });
        }
      } catch (e) {}
    },
    onUpTab() {
      chrome.tabs.query({ currentWindow: true }, (tabs) => {
        if (isEmpty(tabs) || tabs.length <= 1) { this.showToast('暂无标签页可收起'); return; }
        const fixedTab = getStorage('fixed_tab') || 2;
        let sites = tabs.filter(tab => !tab.active && !(tab.pinned && +fixedTab === 1));
        sites = sites.filter((item, i, s) => i === s.findIndex(t => t.url === item.url));
        if (isEmpty(sites)) { this.showToast('暂无标签页可收起'); return; }
        sites.forEach(s => { s.path = s.url; s.id = uuid(); });
        const now = new Date().getTime();
        this.tabGroups.unshift({ createDate: now / 1000, tabGroup: now, id: uuid(), lock: false, tabs: sites, name: '未命名标签组' });
        setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
        this.activeGroupIndex = 0;
        sites.forEach(s => chrome.tabs.remove(s.id));
        this.showToast('已收起 ' + sites.length + ' 个标签页');
      });
    },
    changeGroup(index) { this.activeGroupIndex = index; this.searchKey = ''; },
    updateGroupName(index) { setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); },
    startEditGroupName() {
      if (this.activeGroupIndex < 0) return;
      this.editingNameValue = this.currentGroup.name || '';
      this.editingGroupName = true;
      this.$nextTick(() => {
        if (this.$refs.groupNameInput) this.$refs.groupNameInput.focus();
      });
    },
    finishEditGroupName() {
      if (!this.editingGroupName) return;
      this.editingGroupName = false;
      if (this.activeGroupIndex >= 0 && this.tabGroups[this.activeGroupIndex]) {
        this.tabGroups[this.activeGroupIndex].name = this.editingNameValue || '未命名';
        this.updateGroupName(this.activeGroupIndex);
      }
    },
    moveGroup(index, direction) {
      const n = index + direction;
      if (n < 0 || n >= this.tabGroups.length) return;
      const temp = this.tabGroups[index];
      this.$set(this.tabGroups, index, this.tabGroups[n]);
      this.$set(this.tabGroups, n, temp);
      if (this.activeGroupIndex === index) this.activeGroupIndex = n;
      else if (this.activeGroupIndex === n) this.activeGroupIndex = index;
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
    },
    deleteGroup(index) {
      this.tabGroups.splice(index, 1);
      setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      if (this.activeGroupIndex === index) this.activeGroupIndex = this.tabGroups.length > 0 ? Math.min(index, this.tabGroups.length - 1) : -1;
      else if (this.activeGroupIndex > index) this.activeGroupIndex--;
      this.showToast('标签组已删除');
    },
    openTab(tab, index) {
      const path = tab.path || tab.url;
      if (!path) return;
      if (this.deleteAfterOpen) this.deleteTab(index);
      if (path.startsWith('http')) window.open(path, '_blank', 'noopener,noreferrer');
      else chrome.tabs.create({ url: path, active: false });
    },
    openAllTabs() {
      const tabs = this.currentGroup.tabs || [];
      if (isEmpty(tabs)) return;
      const seen = {};
      const urls = tabs.filter(t => { const p = t.path || t.url; if (!p || seen[p]) return false; seen[p] = true; return true; }).map(t => t.path || t.url);
      chrome.runtime.sendMessage({ type: 'BACKGROUND_OPEN_TABS', urls: urls });
      this.showToast('已打开所有标签');
    },
    deleteTab(index) {
      if (this.activeGroupIndex === -1) { this.collectTabs.splice(index, 1); setStorage(COLLECT_TABS, JSON.stringify(this.collectTabs)); }
      else { this.tabGroups[this.activeGroupIndex].tabs.splice(index, 1); setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); }
    },
    isCollected(tab) {
      if (!tab) return false;
      return this.collectTabs.findIndex(s => s.sourceId === tab.id || s.id === tab.id) >= 0;
    },
    collectTab(tab) {
      if (this.activeGroupIndex === -1) { this.showToast('已在收藏中'); return; }
      const existIndex = this.collectTabs.findIndex(s => s.sourceId === tab.id);
      if (existIndex >= 0) {
        this.collectTabs.splice(existIndex, 1);
        setStorage(COLLECT_TABS, JSON.stringify(this.collectTabs));
        this.showToast('已取消收藏');
      } else {
        const nt = Object.assign({}, tab, { sourceId: tab.id, id: new Date().getTime() + '' });
        this.collectTabs.unshift(nt);
        setStorage(COLLECT_TABS, JSON.stringify(this.collectTabs));
        this.showToast('收藏成功');
      }
    },
    deduplicateTabs() {
      const tabs = this.currentGroup.tabs || [];
      const unique = Object.values(tabs.reduce((acc, t) => { const p = t.path || t.url; if (!acc[p]) acc[p] = t; return acc; }, {}));
      if (this.activeGroupIndex === -1) { this.collectTabs = unique; setStorage(COLLECT_TABS, JSON.stringify(this.collectTabs)); }
      else { this.tabGroups[this.activeGroupIndex].tabs = unique; setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups)); }
      this.showToast('已去重，保留 ' + unique.length + ' 个标签');
    },
    sortByName() {
      const tabs = this.currentGroup.tabs || [];
      tabs.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      if (this.activeGroupIndex === -1) setStorage(COLLECT_TABS, JSON.stringify(this.collectTabs));
      else setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroups));
      this.showToast('已排序');
    },
    exportHtml() {
      let all = [...this.tabGroups];
      if (this.collectTabs.length > 0) all.unshift({ name: '我的收藏', tabs: this.collectTabs });
      let c = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>ArborTab | 树签 Export</title></head><body>';
      all.forEach(g => {
        c += '<div class="group"><div class="group-title">' + (g.name || '未命名') + '</div>';
        g.tabs.forEach(t => { c += '<div class="tab-item"><a href="' + (t.path || t.url) + '" target="_blank">' + (t.title || '') + '</a></div>'; });
        c += '</div>';
      });
      c += '</body></html>';
      const b = new Blob([c], { type: 'text/html' }), a = document.createElement('a');
      a.download = 'arbortab-export.html'; a.href = URL.createObjectURL(b); document.body.appendChild(a); a.click(); document.body.removeChild(a);
      this.showExport = false; this.showToast('导出成功');
    },

    // ===== Common =====
    getDomain(url) {
      if (!url) return '';
      try { return new URL(url).hostname; } catch (e) { return url.substring(0, 30); }
    },
    formatDate(ts) {
      if (!ts) return '';
      return dateFormatStr(new Date(ts * 1000), 'MM-dd');
    },
    showToast(msg, type) {
      const t = document.createElement('div');
      t.className = 'otp-toast otp-toast-' + (type || 'success');
      t.textContent = msg;
      document.body.appendChild(t);
      setTimeout(() => { if (t.parentNode) t.remove(); }, 2000);
    }
  }
};
</script>

<style lang="less">
:root {
  --bg-primary: #ffffff; --bg-secondary: #f8fafc; --bg-tertiary: #f1f5f9; --bg-hover: #e2e8f0;
  --text-primary: #1e293b; --text-secondary: #64748b; --text-tertiary: #94a3b8;
  --border: #e2e8f0; --border-light: #f1f5f9;
  --accent: #A4B87E; --accent-hover: #B8CC96; --accent-light: rgba(164,184,126,0.12);
  --danger: #ef4444; --success: #22c55e; --warning: #f59e0b;
  --shadow-md: 0 4px 6px rgba(0,0,0,0.08);
}
.otp-dark {
  --bg-primary: #1e293b; --bg-secondary: #334155; --bg-tertiary: #475569; --bg-hover: #475569;
  --text-primary: #f1f5f9; --text-secondary: #cbd5e1; --text-tertiary: #94a3b8;
  --border: #334155; --border-light: #475569;
  --accent-light: rgba(79,107,246,0.2);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.3);
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 100%; height: 100%; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif; background: var(--bg-primary); }
#sidepanel { width: 100%; height: 100%; }
.otp-sidepanel { width: 100%; height: 100%; display: flex; flex-direction: column; background: var(--bg-primary); color: var(--text-primary); }

/* Header */
.otp-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); flex-shrink: 0; }
.otp-header-left { display: flex; align-items: center; gap: 8px; }
.otp-logo-emoji { font-size: 16px; letter-spacing: 2px; }
.otp-header-right { display: flex; gap: 4px; align-items: center; }

/* View Toggle */
.otp-view-toggle { display: flex; background: var(--bg-tertiary); border-radius: 6px; overflow: hidden; }
.otp-view-toggle button { border: none; background: transparent; color: var(--text-secondary); font-size: 12px; padding: 4px 10px; cursor: pointer; transition: all 0.2s; font-weight: 500; }
.otp-view-toggle button.active { background: var(--accent); color: #fff; }

.otp-btn-icon { width: 28px; height: 28px; border: none; background: transparent; color: var(--text-secondary); border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.otp-btn-icon:hover { background: var(--bg-hover); color: var(--text-primary); }
.otp-btn-icon svg { width: 16px; height: 16px; }

/* Theme Area */
.otp-theme-area { position: relative; }
.otp-theme-picker-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 899; }
.otp-theme-picker { position: absolute; top: 34px; right: 0; width: 180px; background: var(--bg-primary); border: 1px solid var(--border); border-radius: 10px; box-shadow: var(--shadow-md); z-index: 900; padding: 10px 12px; }
.otp-theme-picker-label { font-size: 11px; color: var(--text-tertiary); font-weight: 600; margin-bottom: 8px; }
.otp-theme-colors { display: flex; gap: 10px; margin-bottom: 10px; }
.otp-theme-swatch { width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; border: 2px solid transparent; }
.otp-theme-swatch:hover { transform: scale(1.1); }
.otp-theme-swatch.active { border-color: var(--text-primary); }
.otp-theme-swatch svg { width: 16px; height: 16px; }
.otp-theme-picker-divider { height: 1px; background: var(--border); margin: 8px 0; }
.otp-theme-dark-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; cursor: pointer; border-radius: 6px; transition: background 0.15s; }
.otp-theme-dark-row:hover { background: var(--bg-hover); }
.otp-theme-dark-row svg { width: 16px; height: 16px; color: var(--text-secondary); }
.otp-theme-dark-row span { flex: 1; font-size: 12px; color: var(--text-primary); }
.otp-mini-switch { width: 32px; height: 18px; background: var(--bg-tertiary); border-radius: 9px; position: relative; transition: background 0.2s; flex-shrink: 0; }
.otp-mini-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
.otp-mini-switch.on { background: var(--accent); }
.otp-mini-switch.on::after { transform: translateX(14px); }

/* Toolbar */
.otp-toolbar { display: flex; gap: 6px; padding: 10px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.otp-btn-primary { flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px; padding: 7px 10px; background: var(--accent); color: #fff; border: none; border-radius: 7px; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
.otp-btn-primary:hover { background: var(--accent-hover); }
.otp-btn-primary svg { width: 14px; height: 14px; }
.otp-btn-secondary { width: 32px; height: 32px; border: none; background: var(--bg-tertiary); color: var(--text-secondary); border-radius: 7px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
.otp-btn-secondary:hover { background: var(--bg-hover); color: var(--text-primary); }
.otp-btn-secondary svg { width: 14px; height: 14px; }

/* Search */
.otp-search { display: flex; align-items: center; gap: 6px; padding: 7px 12px; background: var(--bg-secondary); border-bottom: 1px solid var(--border); flex-shrink: 0; }
.otp-search svg { width: 14px; height: 14px; color: var(--text-tertiary); flex-shrink: 0; }
.otp-search input { flex: 1; border: none; background: transparent; outline: none; font-size: 12px; color: var(--text-primary); }
.otp-search input::placeholder { color: var(--text-tertiary); }

/* ===== LIVE VIEW ===== */
.otp-live-body { flex: 1; overflow-y: auto; padding: 8px 0; }
.otp-live-group { margin-bottom: 2px; }
.otp-live-group-header { display: flex; align-items: center; gap: 6px; padding: 8px 12px; cursor: pointer; transition: background 0.15s; user-select: none; }
.otp-live-group-header:hover { background: var(--bg-hover); }
.otp-collapse-arrow { display: flex; align-items: center; color: var(--text-tertiary); transition: transform 0.2s; flex-shrink: 0; }
.otp-collapse-arrow svg { width: 14px; height: 14px; }
.otp-collapse-arrow.otp-collapsed { transform: rotate(-90deg); }
.otp-live-group-name { flex: 1; font-size: 12px; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.otp-live-group-count { font-size: 11px; color: var(--text-tertiary); background: var(--bg-tertiary); padding: 1px 6px; border-radius: 10px; flex-shrink: 0; }
.otp-badge-manual { font-size: 10px; color: var(--accent); background: var(--accent-light); padding: 1px 6px; border-radius: 4px; font-weight: 500; flex-shrink: 0; }
.otp-group-collapse-btn { width: 22px; height: 22px; border: none; background: transparent; color: var(--text-tertiary); border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; flex-shrink: 0; opacity: 0; }
.otp-live-group-header:hover .otp-group-collapse-btn { opacity: 1; }
.otp-group-collapse-btn:hover { background: var(--accent); color: #fff; }
.otp-group-collapse-btn svg { width: 12px; height: 12px; }
.otp-live-group-tabs { padding: 0 4px; }
.otp-ungrouped-header .otp-live-group-name { color: var(--text-secondary); font-weight: 500; }

/* ===== SAVE PICKER ===== */
.otp-save-picker-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 900; background: transparent; }
.otp-save-picker { position: absolute; left: 12px; right: 12px; background: var(--bg-primary); border: 1px solid var(--border); border-radius: 8px; box-shadow: var(--shadow-md); max-height: 240px; overflow-y: auto; z-index: 901; }
.otp-save-picker-title { font-size: 11px; color: var(--text-tertiary); padding: 8px 12px 4px; font-weight: 600; }
.otp-save-picker-item { display: flex; align-items: center; gap: 8px; padding: 8px 12px; cursor: pointer; transition: background 0.15s; }
.otp-save-picker-item:hover { background: var(--bg-hover); }
.otp-save-picker-item svg { width: 14px; height: 14px; color: var(--text-secondary); flex-shrink: 0; }
.otp-save-picker-item span { font-size: 12px; color: var(--text-primary); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.otp-save-picker-count { font-size: 10px; color: var(--text-tertiary); background: var(--bg-tertiary); padding: 1px 6px; border-radius: 10px; flex-shrink: 0; }
.otp-save-new { color: var(--accent); }
.otp-save-new svg { color: var(--accent); }
.otp-save-new span { color: var(--accent); font-weight: 500; }

/* ===== TAB ITEM (shared) ===== */
.otp-tab-item { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 6px; cursor: pointer; transition: background 0.15s; margin: 1px 0; }
.otp-tab-item:hover { background: var(--bg-hover); }
.otp-tab-favicon { width: 16px; height: 16px; border-radius: 3px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: var(--text-tertiary); background: var(--bg-tertiary); overflow: hidden; }
.otp-tab-favicon img { width: 100%; height: 100%; object-fit: cover; }
.otp-tab-favicon svg { width: 10px; height: 10px; }
.otp-tab-content { flex: 1; min-width: 0; }
.otp-tab-title { font-size: 12px; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; }
.otp-tab-url { font-size: 10px; color: var(--text-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.otp-tab-actions { display: flex; gap: 2px; opacity: 0; transition: opacity 0.15s; }
.otp-tab-item:hover .otp-tab-actions { opacity: 1; }
.otp-tab-action-btn { width: 22px; height: 22px; border: none; background: transparent; color: var(--text-secondary); border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.otp-tab-action-btn:hover { background: rgba(0,0,0,0.08); color: var(--text-primary); }
.otp-tab-action-btn.otp-danger:hover { color: var(--danger); }
.otp-tab-action-btn.otp-collected { color: var(--warning, #f59e0b); }
.otp-tab-action-btn svg { width: 12px; height: 12px; }

/* ===== SAVED VIEW ===== */
.otp-body { flex: 1; display: flex; overflow: hidden; min-height: 0; }
.otp-groups { width: 80px; border-right: 1px solid var(--border); overflow-y: auto; padding: 6px 4px; flex-shrink: 0; }
.otp-group-item { display: flex; flex-direction: column; align-items: center; padding: 8px 4px; border-radius: 7px; cursor: pointer; transition: background 0.15s; margin-bottom: 2px; text-align: center; }
.otp-group-item:hover { background: var(--bg-hover); }
.otp-group-active { background: var(--accent); color: #fff; }
.otp-group-active .otp-group-meta span { color: rgba(255,255,255,0.75); }
.otp-group-seq { font-size: 14px; font-weight: 700; color: var(--text-primary); line-height: 1; margin-bottom: 4px; }
.otp-group-active .otp-group-seq { color: #fff; }
.otp-group-collect .otp-group-seq { color: #f59e0b; }
.otp-group-meta { display: flex; flex-direction: column; gap: 1px; font-size: 9px; color: var(--text-tertiary); line-height: 1.2; }
.otp-danger { color: var(--danger); }
.otp-tabs { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 0; }
.otp-tabs-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); flex-shrink: 0; }
.otp-tabs-title { font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 4px; }
.otp-tabs-title span:first-child { cursor: default; }
.otp-tabs-title-input { border: none; outline: none; background: var(--bg-tertiary); font-size: 12px; font-weight: 600; color: var(--text-primary); padding: 2px 6px; border-radius: 4px; font-family: inherit; width: 140px; }
.otp-tabs-count { font-size: 10px; font-weight: normal; color: var(--text-secondary); margin-left: 2px; white-space: nowrap; }
.otp-tabs-actions { display: flex; gap: 2px; }
.otp-tabs-list { flex: 1; overflow-y: auto; padding: 4px; }
.otp-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 20px; color: var(--text-tertiary); }
.otp-empty svg { width: 40px; height: 40px; margin-bottom: 10px; opacity: 0.4; }
.otp-empty p { font-size: 12px; }

/* ===== Dialogs ===== */
.otp-dialog-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.otp-dialog { background: var(--bg-primary); border-radius: 10px; width: 90%; max-width: 300px; box-shadow: var(--shadow-md); overflow: hidden; }
.otp-dialog-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--border); font-size: 14px; font-weight: 600; }
.otp-dialog-header button { width: 24px; height: 24px; border: none; background: transparent; color: var(--text-secondary); border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.otp-dialog-header button:hover { background: var(--bg-hover); }
.otp-dialog-header svg { width: 14px; height: 14px; }
.otp-dialog-body { padding: 14px; }
.otp-dialog-body p { font-size: 12px; color: var(--text-secondary); margin-bottom: 14px; }
.otp-setting-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--border-light); font-size: 12px; }
.otp-switch { position: relative; display: inline-block; width: 36px; height: 20px; }
.otp-switch input { opacity: 0; width: 0; height: 0; }
.otp-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: var(--bg-tertiary); transition: 0.3s; border-radius: 20px; }
.otp-slider:before { position: absolute; content: ''; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: white; transition: 0.3s; border-radius: 50%; }
.otp-switch input:checked + .otp-slider { background-color: var(--accent); }
.otp-switch input:checked + .otp-slider:before { transform: translateX(16px); }

/* ===== Toast ===== */
.otp-toast { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); padding: 8px 16px; border-radius: 6px; font-size: 12px; color: #fff; z-index: 2000; animation: otpSlideDown 0.3s ease; }
.otp-toast-success { background: rgba(0,0,0,0.75); }
.otp-toast-error { background: rgba(0,0,0,0.75); }
@keyframes otpSlideDown { from { opacity: 0; transform: translateX(-50%) translateY(-16px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
</style>