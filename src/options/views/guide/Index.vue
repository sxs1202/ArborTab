<template>
  <div class="otp-guide">
    <!-- 顶部导航 -->
    <div class="otp-guide-nav">
      <div class="otp-guide-nav-inner">
        <div class="otp-guide-back" @click="goBack">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          <span>返回</span>
        </div>
        <h1 class="otp-guide-nav-title">操作指引</h1>
      </div>
    </div>

    <!-- Hero 区域 -->
    <div class="otp-guide-hero">
      <div class="otp-guide-hero-inner">
        <div class="otp-guide-hero-emoji">🌳</div>
        <h2 class="otp-guide-hero-title">ArborTab · 树签</h2>
        <p class="otp-guide-hero-desc">一款优雅的浏览器标签管理扩展，提供侧边栏快速操作、完整管理页面深度整理、自定义新标签页自由排版三大核心功能</p>
        <div class="otp-guide-hero-tags">
          <span class="otp-guide-hero-tag" v-for="tag in heroTags" :key="tag">{{ tag }}</span>
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="otp-guide-content">
      <div class="otp-guide-grid">
        <div class="otp-guide-card" v-for="(section, idx) in sections" :key="idx">
          <!-- 卡片头部 -->
          <div class="otp-guide-card-header" @click="toggleSection(idx)" :class="{ open: section.open }">
            <div class="otp-guide-card-icon" :style="{ background: section.color }">
              <span v-html="section.icon"></span>
            </div>
            <div class="otp-guide-card-info">
              <h2>{{ section.title }}</h2>
              <p>{{ section.brief }}</p>
            </div>
            <div class="otp-guide-card-badge">{{ section.steps.length }} 步</div>
            <svg class="otp-guide-arrow" :class="{ open: section.open }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>

          <!-- 卡片内容 -->
          <transition name="otp-guide-slide">
            <div class="otp-guide-card-body" v-if="section.open">
              <div class="otp-guide-steps">
                <div class="otp-guide-step" v-for="(step, sIdx) in section.steps" :key="sIdx">
                  <div class="otp-guide-step-marker">
                    <div class="otp-guide-step-num" :style="{ borderColor: section.color, color: section.color }">{{ sIdx + 1 }}</div>
                    <div class="otp-guide-step-line" v-if="sIdx < section.steps.length - 1"></div>
                  </div>
                  <div class="otp-guide-step-text">
                    <h4>{{ step.title }}</h4>
                    <p v-html="step.desc"></p>
                  </div>
                </div>
              </div>
              <div class="otp-guide-tip" v-if="section.tip" :style="{ borderLeftColor: section.color }">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
                <span>{{ section.tip }}</span>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- 底部说明 -->
      <div class="otp-guide-footer">
        <div class="otp-guide-footer-card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <p>所有操作均自动保存到本地，无需手动保存</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GuidePage',
  data() {
    return {
      heroTags: ['侧边栏管理', '标签组收纳', '自定义新标签页', '收藏夹', '主题切换', '数据导入导出'],
      // ===== 操作指南内容 =====
      sections: [
        {
          title: '侧边栏 — 快速管理标签',
          brief: '在浏览器侧边栏中实时查看、收起和恢复标签页',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
          color: '#A4B87E',
          open: false,
          steps: [
            { title: '打开侧边栏', desc: '点击浏览器工具栏中的 ArborTab 图标，侧边栏将从右侧滑出。再次点击可关闭' },
            { title: '实时视图', desc: '顶部切换到 <b>实时</b> 标签，显示当前窗口所有打开的标签页。系统会根据标签的来源自动分组，同一网页打开的标签归为一组' },
            { title: '已保存视图', desc: '顶部切换到 <b>已保存</b> 标签，查看之前收起的标签组。点击组名可展开/折叠，点击 <b>恢复全部</b> 可重新打开整组标签' },
            { title: '收起标签页', desc: '点击工具栏 <b>收起全部</b>，将当前窗口所有标签保存为标签组并关闭。也可在实时视图中拖拽标签到其他分组' },
            { title: '搜索标签', desc: '在搜索框中输入关键词，可快速过滤当前视图中的标签页' },
            { title: '跳转管理页', desc: '点击右上角的扩展图标，可打开完整管理页面进行深度操作' },
            { title: '导出数据', desc: '点击导出按钮，将所有标签组导出为 HTML 文件保存到本地' }
          ],
          tip: '侧边栏与完整管理页面共享同一份数据，在任一端操作都会自动更新到另一端'
        },
        {
          title: '完整管理页面 — 深度管理',
          brief: '在独立页面中对标签组进行排序、合并、搜索、去重等高级操作',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
          color: '#5E9E8C',
          open: false,
          steps: [
            { title: '进入管理页面', desc: '在侧边栏点击右上角扩展图标，或在浏览器扩展管理中打开 ArborTab 选项页' },
            { title: '左侧标签组列表', desc: '左侧栏显示所有标签组，点击可切换查看。顶部按钮可 <b>收起标签页</b>（将当前窗口标签保存为新组）和 <b>导出</b> 数据' },
            { title: '搜索标签', desc: '顶部搜索框可跨所有标签组按关键词搜索，结果会标注来源分组名' },
            { title: '重命名标签组', desc: '直接点击左侧栏中的标签组名称即可编辑，修改后自动保存' },
            { title: '排序标签组', desc: '在左侧栏中直接拖拽标签组卡片，即可调整标签组的排列顺序' },
            { title: '删除标签组', desc: '选中标签组后，点击工具栏的红色垃圾桶图标可删除该组。删除后不可恢复，请谨慎操作' },
            { title: '合并标签组', desc: '点击工具栏的 <b>合并分组</b> 按钮，在弹窗中勾选多个标签组，确认后将合并为一个新组' },
            { title: '标签组内排序', desc: '在右侧标签列表中，直接拖拽标签卡片即可调整组内顺序' },
            { title: '跨组移动标签', desc: '将右侧标签卡片拖拽到左侧其他标签组上，即可将该标签移动到目标组' },
            { title: '一键去重', desc: '点击工具栏的去重按钮，自动移除当前组中重复 URL 的标签' },
            { title: '按名称/域名排序', desc: '点击工具栏的排序按钮，可将组内标签按名称或域名重新排列' },
            { title: '锁定标签组', desc: '点击工具栏的锁定按钮，可锁定/解锁当前标签组，防止误操作' }
          ],
          tip: '所有操作都会自动保存到本地，无需手动保存'
        },
        {
          title: '自定义新标签页 — 自由排版',
          brief: '将新标签页替换为可自由排版的组件画布，支持时钟、搜索、天气等组件',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
          color: '#6B8F5E',
          open: false,
          steps: [
            { title: '开启功能', desc: '在完整管理页面顶部的 <b>自定义新标签页</b> 开关处开启。可选择将现有标签组导入到新标签页' },
            { title: '添加组件', desc: '点击右下角 <b>+</b> 按钮，在弹出的面板中选择要添加的组件类型' },
            { title: '可用组件', desc: '支持 7 种组件：<b>时钟</b>（实时时间）、<b>搜索框</b>（必应搜索）、<b>天气</b>（自动定位）、<b>标签组</b>（显示收藏的标签）、<b>便签</b>（快速记录）、<b>快捷网站</b>（常用链接）、<b>待办事项</b>（任务清单）' },
            { title: '移动组件', desc: '按住组件标题栏（或无标题栏组件的主体区域）拖拽，即可移动到画布任意位置' },
            { title: '调整大小', desc: '将鼠标移到组件四角，出现缩放手柄后拖拽即可调整组件尺寸。时钟和天气组件为固定尺寸' },
            { title: '删除组件', desc: '点击组件右上角的 <b>×</b> 按钮即可删除' },
            { title: '层级管理', desc: '点击任意组件可将其置顶显示，叠加排列时后点击的组件在上层' },
            { title: '个性化设置', desc: '点击顶栏设置图标，可调整夜间模式、背景色、背景图片、组件透明度、主题色' },
            { title: '自动适配侧边栏', desc: '当 Edge 侧边栏打开/关闭时，新标签页组件会自动按比例缩放适配，不影响布局' }
          ],
          tip: '组件布局和设置会自动保存到本地'
        },
        {
          title: '收藏功能',
          brief: '将常用标签加入收藏，在侧边栏和管理页面中快速访问',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
          color: '#7BA08F',
          open: false,
          steps: [
            { title: '收藏标签', desc: '在侧边栏已保存视图或完整管理页面中，点击标签右侧的 <b>空心星星</b> 图标即可收藏' },
            { title: '取消收藏', desc: '点击已收藏标签的 <b>实心星星</b> 图标即可取消收藏' },
            { title: '查看收藏', desc: '在侧边栏已保存视图中，"我的收藏" 组固定在最顶部；完整管理页面左侧栏也有独立的收藏入口' },
            { title: '管理收藏', desc: '在收藏组中可删除不需要的收藏项，收藏的标签在导出时会作为独立组放在最前面' }
          ],
          tip: '收藏数据保存在本地，随时可查看和管理'
        },
        {
          title: '主题与个性化',
          brief: '三套主题色 + 深色模式，侧边栏与管理页联动切换',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="10.5" r="2.5"/><circle cx="8.5" cy="7.5" r="2.5"/><circle cx="6.5" cy="12.5" r="2.5"/><path d="M12 22a10 10 0 1 1 0-20 7 7 0 0 1 0 14h-2a2 2 0 0 0 0 4z"/></svg>',
          color: '#8FAB7B',
          open: false,
          steps: [
            { title: '切换主题色', desc: '在侧边栏顶部点击太阳图标，展开主题选择面板，可在 <b>橄榄绿</b>、<b>琉璃绿</b>、<b>苔藓绿</b> 三套主题中切换' },
            { title: '深色模式', desc: '在主题面板中切换深色/浅色模式开关。首次使用时会根据系统偏好自动设置' },
            { title: '三端联动', desc: '侧边栏和完整管理页面共享主题设置，切换后自动生效。新标签页有独立的背景和主题色设置' },
            { title: '新标签页背景', desc: '在新标签页设置面板中，可选择 6 种预设背景色，或上传自定义背景图片' },
            { title: '组件透明度', desc: '在新标签页设置中拖动滑块，可调节组件的透明度（20% - 100%）' }
          ]
        },
        {
          title: '导入与导出',
          brief: '支持导出标签数据为 HTML 文件，导入本扩展导出的数据',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12"/><polyline points="8 7 12 3 16 7"/><polyline points="8 17 12 21 16 17"/><path d="M5 21h14"/></svg>',
          color: '#5E8A72',
          open: false,
          steps: [
            { title: '导出数据', desc: '在侧边栏或完整管理页面点击 <b>导出</b> 按钮，所有标签组（含收藏）将导出为一个带样式的 HTML 文件' },
            { title: '导入数据', desc: '在完整管理页面点击 <b>设置</b> → <b>选择文件</b>，选择本扩展导出的 HTML 文件即可导入。导入时会自动识别标签组和收藏' },
            { title: '数据格式', desc: '导入功能仅支持本扩展导出的 HTML 格式文件，不支持其他格式。导出的 HTML 文件也可直接在浏览器中打开查看' }
          ],
          tip: '建议定期导出数据作为备份，防止意外丢失'
        }
      ]
    };
  },
  methods: {
    goBack() {
      this.$router.push('/');
    },
    toggleSection(idx) {
      this.sections[idx].open = !this.sections[idx].open;
    }
  }
};
</script>

<style lang="less" scoped>
.otp-guide {
  height: 100vh;
  overflow-y: auto;
  background: var(--otp-bg);
}

/* ===== 顶部导航 ===== */
.otp-guide-nav {
  background: var(--otp-sidebar-bg);
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.otp-guide-nav-inner {
  padding: 14px 32px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.otp-guide-back {
  display: flex;
  align-items: center;
  gap: 4px;
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  font-size: 13px;
  padding: 5px 10px;
  border-radius: var(--otp-radius-sm);
  transition: all var(--otp-transition);

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
  }

  svg {
    width: 18px;
    height: 18px;
  }
}

.otp-guide-nav-title {
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  margin: 0;
  letter-spacing: 0.5px;
}

/* ===== Hero 区域 ===== */
.otp-guide-hero {
  background: linear-gradient(135deg, #1E1F26 0%, #2a2d36 50%, #1E1F26 100%);
  padding: 56px 24px 48px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -60px;
    right: -40px;
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(164, 184, 126, 0.08) 0%, transparent 70%);
    pointer-events: none;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -40px;
    left: -40px;
    width: 160px;
    height: 160px;
    background: radial-gradient(circle, rgba(94, 158, 140, 0.06) 0%, transparent 70%);
    pointer-events: none;
  }
}

.otp-guide-hero-inner {
  max-width: 820px;
  margin: 0 auto;
  text-align: center;
  position: relative;
}

.otp-guide-hero-emoji {
  font-size: 42px;
  line-height: 1;
  margin-bottom: 14px;
}

.otp-guide-hero-title {
  color: #fff;
  font-size: 26px;
  font-weight: 700;
  margin: 0 0 10px;
  letter-spacing: 1px;
}

.otp-guide-hero-desc {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  line-height: 1.7;
  margin: 0 auto 20px;
  max-width: 520px;
}

.otp-guide-hero-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.otp-guide-hero-tag {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 4px 12px;
  border-radius: 20px;
  letter-spacing: 0.3px;
}

/* ===== 内容区域 ===== */
.otp-guide-content {
  padding: 32px 32px 60px;
}

/* ===== 两列网格 ===== */
.otp-guide-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  align-items: start;
}

/* ===== 卡片 ===== */
.otp-guide-card {
  background: var(--otp-bg-white);
  border-radius: var(--otp-radius-lg);
  box-shadow: var(--otp-shadow-sm);
  overflow: hidden;
  border: 1px solid var(--otp-border-light);
  transition: box-shadow var(--otp-transition), border-color var(--otp-transition);

  &:hover {
    box-shadow: var(--otp-shadow-md);
    border-color: var(--otp-border);
  }
}

.otp-guide-card-header {
  display: flex;
  align-items: center;
  padding: 18px 22px;
  cursor: pointer;
  user-select: none;
  transition: background var(--otp-transition);

  &:hover {
    background: var(--otp-primary-bg);
  }

  &.open {
    background: var(--otp-primary-bg);
  }
}

.otp-guide-card-icon {
  width: 42px;
  height: 42px;
  border-radius: var(--otp-radius);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  ::v-deep svg {
    width: 20px;
    height: 20px;
  }
}

.otp-guide-card-info {
  flex: 1;
  margin-left: 16px;
  min-width: 0;

  h2 {
    font-size: 15px;
    font-weight: 600;
    color: var(--otp-text-primary);
    margin: 0 0 3px;
  }

  p {
    font-size: 12px;
    color: var(--otp-text-secondary);
    margin: 0;
    line-height: 1.5;
  }
}

.otp-guide-card-badge {
  font-size: 11px;
  color: var(--otp-text-tertiary);
  background: var(--otp-bg);
  padding: 3px 10px;
  border-radius: 20px;
  flex-shrink: 0;
  margin-right: 10px;
  font-weight: 500;
}

.otp-guide-arrow {
  width: 20px;
  height: 20px;
  color: var(--otp-text-tertiary);
  flex-shrink: 0;
  transition: transform var(--otp-transition);

  &.open {
    transform: rotate(180deg);
  }
}

/* ===== 卡片内容 ===== */
.otp-guide-card-body {
  padding: 4px 22px 22px;
  border-top: 1px solid var(--otp-border-light);
}

.otp-guide-steps {
  padding-top: 6px;
}

.otp-guide-step {
  display: flex;
  gap: 16px;
  padding: 16px 0;

  &:last-child {
    .otp-guide-step-line { display: none; }
  }
}

.otp-guide-step-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
}

.otp-guide-step-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid;
  background: var(--otp-bg-white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.otp-guide-step-line {
  width: 2px;
  flex: 1;
  min-height: 20px;
  background: var(--otp-border-light);
  margin-top: 4px;
}

.otp-guide-step-text {
  flex: 1;
  min-width: 0;
  padding-bottom: 4px;

  h4 {
    font-size: 13px;
    font-weight: 600;
    color: var(--otp-text-primary);
    margin: 0 0 5px;
    line-height: 1.4;
  }

  p {
    font-size: 13px;
    color: var(--otp-text-secondary);
    margin: 0;
    line-height: 1.7;

    b {
      color: var(--otp-text-primary);
      font-weight: 600;
    }
  }
}

/* ===== 提示框 ===== */
.otp-guide-tip {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 16px;
  padding: 12px 14px;
  background: var(--otp-bg);
  border-radius: var(--otp-radius);
  border-left: 3px solid var(--otp-primary);

  svg {
    width: 16px;
    height: 16px;
    color: var(--otp-text-secondary);
    flex-shrink: 0;
    margin-top: 1px;
  }

  span {
    font-size: 12px;
    color: var(--otp-text-secondary);
    line-height: 1.6;
  }
}

/* ===== 底部说明 ===== */
.otp-guide-footer {
  margin-top: 32px;
}

.otp-guide-footer-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 22px;
  background: var(--otp-bg-white);
  border-radius: var(--otp-radius-lg);
  border: 1px solid var(--otp-border-light);
  box-shadow: var(--otp-shadow-sm);

  svg {
    width: 22px;
    height: 22px;
    color: var(--otp-primary);
    flex-shrink: 0;
  }

  p {
    font-size: 13px;
    color: var(--otp-text-secondary);
    margin: 0;
    line-height: 1.5;
  }
}

/* ===== 展开动画 ===== */
.otp-guide-slide-enter-active,
.otp-guide-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 1200px;
  overflow: hidden;
}

.otp-guide-slide-enter,
.otp-guide-slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .otp-guide-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .otp-guide-hero {
    padding: 40px 20px 32px;
  }
  .otp-guide-hero-title {
    font-size: 22px;
  }
  .otp-guide-hero-desc {
    font-size: 13px;
  }
  .otp-guide-content {
    padding: 24px 16px 48px;
  }
  .otp-guide-card-header {
    padding: 14px 16px;
  }
  .otp-guide-card-body {
    padding: 4px 16px 18px;
  }
  .otp-guide-card-badge {
    display: none;
  }
  .otp-guide-card-info {
    margin-left: 12px;
    h2 { font-size: 14px; }
    p { font-size: 11px; }
  }
  .otp-guide-card-icon {
    width: 36px;
    height: 36px;
    font-size: 17px;
  }
  .otp-guide-step {
    gap: 12px;
  }
  .otp-guide-step-num {
    width: 24px;
    height: 24px;
    font-size: 11px;
  }
  .otp-guide-step-text {
    h4 { font-size: 12px; }
    p { font-size: 12px; }
  }
}
</style>
