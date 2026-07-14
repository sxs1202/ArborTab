<template>
  <div class="otp-merge">
    <el-dialog title="合并分组" :visible.sync="mergeGroupDialogVisible" width="420px"
               :before-close="closeDialog" custom-class="otp-merge-dialog">
      <div class="otp-merge-body">
        <div class="otp-merge-hint">选择需要合并的标签组（多选）</div>
        <div class="otp-merge-list">
          <div v-for="(item,index) in tabGroup" @click="selectTabGroup(0,index)" :key="item.id"
               :class="['otp-merge-item', leftIndexs.includes(index)?'otp-merge-item-active':'']">
            <div class="otp-merge-item-check">
              <i :class="leftIndexs.includes(index)?'el-icon-success':'el-icon-circle-check'"></i>
            </div>
            <div class="otp-merge-item-info">
              <div class="otp-merge-item-name">{{ item.name }}</div>
              <div class="otp-merge-item-meta">
                <span><i class="el-icon-paperclip"></i> {{ item.tabs.length }}</span>
                <span><i class="el-icon-time"></i> {{ formatTime(item.createDate * 1000) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="otp-merge-footer">
        <el-button type="primary" :disabled="disabledMerging" size="small" @click="saveMergeTabGroup">
          确认合并{{ leftIndexs.length > 0 ? ' (' + leftIndexs.length + '组)' : '' }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getTabsApi, mergeTabGroup2 } from '../../../api/OtherApi';
import { dateFormatStr, isEmpty, toast, uuid } from '../../../libs/util';
import { CACHE_TABS_GROUP, getStorage, isAuthorization, setStorage } from '@/libs/Storage';
import EventBus from '@/libs/EventBus';

export default {
  name: 'MergeGroup',
  props: {
    show: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    show (v) {
      if (v) {
        this.mergeGroupDialogVisible = v;
        this.leftIndex = null;
        this.rightIndex = null;
        this.leftIndexs = [];
        this.initMergeGroup();
      }
    }
  },
  data () {
    return {
      disabledMerging: false,
      mergeTitle: '合并分组',
      mergeGroupDialogVisible: false,
      tabGroup: [],
      leftIndexs: [],
      leftIndex: null,
      rightIndex: null
    };
  },
  methods: {
    saveMergeTabGroup () {
      if (this.leftIndexs.length <= 1) {
        return toast('请选择需要合并的组');
      }

      this.disabledMerging = true;
      let tabGroup = [...this.tabGroup];
      let merger = [];
      let mergerGroupIds = [];
      for (const index of this.leftIndexs) {
        let tab = tabGroup[index];
        merger = merger.concat(tab.tabs);
        mergerGroupIds.push(tab.id);
      }

      tabGroup = tabGroup.filter((e, index) => !this.leftIndexs.includes(index));

      let now = new Date().getTime();
      let newTab = {
        createDate: now / 1000,
        id: uuid(),
        name: '来自：合并的标签组',
        tabGroup: now,
        tabs: merger
      };
      tabGroup.splice(0, 0, newTab);
      if (isAuthorization()) {
        mergeTabGroup2(mergerGroupIds).then((res) => {
          this.disabledMerging = false;
          let _res = res.data.data;
          this.tabGroup = _res;
          toast('合并成功');
          setStorage(CACHE_TABS_GROUP, JSON.stringify(res.data));
          EventBus.$emit('refresh');
        });
      } else {
        this.disabledMerging = false;
        this.tabGroup = tabGroup;
        setStorage(CACHE_TABS_GROUP, JSON.stringify(this.tabGroup));
        toast('合并成功');
        EventBus.$emit('refresh');
      }
      this.leftIndexs = [];
    },
    selectTabGroup (type, index) {
      if (type === 0) {
        this.leftIndex = index;
        let ids = [...this.leftIndexs];
        if (!ids.includes(index)) {
          ids.push(index);
        } else {
          ids = ids.filter(i => i !== index);
        }
        this.leftIndexs = ids;
      }
      if (type === 1) {
        this.rightIndex = index;
      }
    },
    closeDialog () {
      this.mergeGroupDialogVisible = false;
      this.$emit('close');
    },
    formatTime (v) {
      if (isEmpty(v)) {
        return null;
      }
      return dateFormatStr(new Date(v), 'yyyy-MM-dd');
    },
    initMergeGroup () {
      if (isAuthorization()) {
        getTabsApi().then((res) => {
          if (res.status != 200){
            return;
          }
          let _res = res.data.data;
          this.tabGroup = _res;
        });
      } else {
        let temp = getStorage(CACHE_TABS_GROUP);
        if (!isEmpty(temp)) {
          temp = JSON.parse(temp);
          this.tabGroup = temp;
        }
      }
    }
  },
  mounted () {
  }
};
</script>

<style lang="less" scoped>
.otp-merge-body {
  .otp-merge-hint {
    font-size: 13px;
    color: var(--otp-text-secondary);
    margin-bottom: 16px;
  }

  .otp-merge-list {
    max-height: 400px;
    overflow-y: auto;

    .otp-merge-item {
      display: flex;
      align-items: center;
      padding: 12px;
      border-radius: var(--otp-radius);
      cursor: pointer;
      transition: all var(--otp-transition);
      margin-bottom: 4px;
      border: 1px solid var(--otp-border-light);

      &:hover {
        background: var(--otp-primary-bg);
        border-color: transparent;
      }

      &-active {
        background: var(--otp-primary-bg);
        border-color: var(--otp-primary);

        .otp-merge-item-check i {
          color: var(--otp-primary);
        }
      }

      .otp-merge-item-check {
        margin-right: 12px;
        font-size: 20px;
        color: var(--otp-text-tertiary);
        transition: color var(--otp-transition);
      }

      .otp-merge-item-info {
        flex: 1;
        min-width: 0;
      }

      .otp-merge-item-name {
        font-size: 13px;
        font-weight: 500;
        color: var(--otp-text-primary);
        margin-bottom: 4px;
      }

      .otp-merge-item-meta {
        font-size: 11px;
        color: var(--otp-text-tertiary);

        i {
          margin-right: 3px;
        }

        > span {
          margin-right: 12px;
        }
      }
    }
  }
}

.otp-merge-footer {
  padding-top: 16px;
  text-align: right;
}
</style>
