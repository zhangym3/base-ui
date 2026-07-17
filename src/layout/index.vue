<template>
  <div :class="classObj" class="app-wrapper" :style="layoutVars">
    <div v-if="device === 'mobile' && sidebar.opened" class="drawer-bg" @click="handleClickOutside" />
    <sidebar v-if="!sidebar.hide" class="sidebar-container" />
    <div :class="{ hasTagsView: needTagsView, sidebarHide: sidebar.hide }" class="main-container">
      <div ref="layoutHeader" :class="{ 'fixed-header': fixedHeader }">
        <navbar @setLayout="setLayout" />
        <tags-view v-if="needTagsView" />
      </div>
      <app-main />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script>
import { AppMain, Navbar, Settings, Sidebar, TagsView } from './components'
import ResizeMixin from './mixin/ResizeHandler'
import { mapState } from 'vuex'
import variables from '@/assets/styles/variables.js'

export default {
  name: 'Layout',
  components: {
    AppMain,
    Navbar,
    Settings,
    Sidebar,
    TagsView
  },
  mixins: [ResizeMixin],
  data() {
    return {
      headerHeight: 0,
      headerResizeObserver: null
    }
  },
  computed: {
    ...mapState({
      theme: state => state.settings.theme,
      sidebar: state => state.app.sidebar,
      device: state => state.app.device,
      needTagsView: state => state.settings.tagsView,
      fixedHeader: state => state.settings.fixedHeader
    }),
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile'
      }
    },
    layoutVars() {
      return {
        '--current-color': this.theme,
        '--layout-header-height': `${this.headerHeight}px`
      }
    },
    variables() {
      return variables
    }
  },
  watch: {
    theme() {
      this.applyThemeVars()
    },
    $route() {
      this.scheduleHeaderSync()
    },
    fixedHeader() {
      this.scheduleHeaderSync()
    },
    needTagsView() {
      this.scheduleHeaderSync()
    },
    'sidebar.hide'() {
      this.scheduleHeaderSync()
    },
    'sidebar.opened'() {
      this.scheduleHeaderSync()
    },
    device() {
      this.scheduleHeaderSync()
    }
  },
  mounted() {
    this.applyThemeVars()
    this.scheduleHeaderSync()
    window.addEventListener('resize', this.scheduleHeaderSync)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.scheduleHeaderSync)
    this.destroyHeaderObserver()
  },
  methods: {
    handleClickOutside() {
      this.$store.dispatch('app/closeSideBar', { withoutAnimation: false })
    },
    setLayout() {
      this.$refs.settingRef.openSetting()
    },
    scheduleHeaderSync() {
      this.$nextTick(() => {
        this.syncHeaderHeight()
        this.initHeaderObserver()
      })
    },
    syncHeaderHeight() {
      const header = this.$refs.layoutHeader
      this.headerHeight = header ? Math.ceil(header.getBoundingClientRect().height || 0) : 0
    },
    initHeaderObserver() {
      const header = this.$refs.layoutHeader
      if (!header || typeof ResizeObserver === 'undefined') {
        return
      }
      if (this.headerResizeObserver) {
        this.headerResizeObserver.disconnect()
      }
      this.headerResizeObserver = new ResizeObserver(() => {
        this.syncHeaderHeight()
      })
      this.headerResizeObserver.observe(header)
    },
    destroyHeaderObserver() {
      if (this.headerResizeObserver) {
        this.headerResizeObserver.disconnect()
        this.headerResizeObserver = null
      }
    },
    applyThemeVars() {
      const vars = this.buildThemeVars(this.theme)
      const root = document.documentElement
      Object.keys(vars).forEach(key => {
        root.style.setProperty(key, vars[key])
      })
    },
    buildThemeVars(theme) {
      const primary = this.normalizeHex(theme || '#14b8a6')
      const rgb = this.hexToRgb(primary)
      return {
        '--base-primary': primary,
        '--base-primary-strong': this.mixHex(primary, '#000000', 0.18),
        '--base-primary-soft': this.mixHex(primary, '#ffffff', 0.18),
        '--base-primary-pale': `rgba(${rgb}, 0.12)`,
        '--base-primary-mist': `rgba(${rgb}, 0.06)`,
        '--base-primary-rgb': rgb,
        '--base-shadow': `0 20px 45px rgba(${rgb}, 0.12)`,
        '--base-shadow-soft': `0 14px 34px rgba(${rgb}, 0.08)`,
        '--current-color': primary
      }
    },
    normalizeHex(color) {
      const value = String(color || '').trim()
      if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value)) {
        return '#14b8a6'
      }
      if (value.length === 4) {
        return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      }
      return value
    },
    hexToRgb(hex) {
      const normalized = this.normalizeHex(hex).replace('#', '')
      const red = parseInt(normalized.slice(0, 2), 16)
      const green = parseInt(normalized.slice(2, 4), 16)
      const blue = parseInt(normalized.slice(4, 6), 16)
      return `${red}, ${green}, ${blue}`
    },
    mixHex(color, target, weight) {
      const source = this.normalizeHex(color).replace('#', '')
      const dest = this.normalizeHex(target).replace('#', '')
      const mix = (start, end) => {
        const value = Math.round(parseInt(start, 16) * (1 - weight) + parseInt(end, 16) * weight)
        return value.toString(16).padStart(2, '0')
      }
      return `#${mix(source.slice(0, 2), dest.slice(0, 2))}${mix(source.slice(2, 4), dest.slice(2, 4))}${mix(source.slice(4, 6), dest.slice(4, 6))}`
    }
  }
}
</script>

<style lang="scss" scoped>
@use "@/assets/styles/mixin.scss" as *;
@use "@/assets/styles/variables.scss" as *;

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;
  background: linear-gradient(180deg, #f7f9fc 0%, #eef3f8 100%);

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  padding: 4px 18px 0;
  width: calc(100% - #{$base-sidebar-width});
  transition: width 0.28s;
  box-sizing: border-box;
}

.hideSidebar .fixed-header {
  width: calc(100% - 64px);
}

.sidebarHide .fixed-header {
  width: 100%;
}

.main-container {
  min-height: 100vh;
}

.mobile .fixed-header {
  width: 100%;
  padding-left: 12px;
  padding-right: 12px;
}
</style>
