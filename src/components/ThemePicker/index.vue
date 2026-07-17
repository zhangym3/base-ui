<template>
  <span v-if="globalSync" class="theme-sync-marker" hidden aria-hidden="true" />
  <el-color-picker
    v-else
    v-model="theme"
    :predefine="['#409EFF', '#1890ff', '#304156','#212121','#11a983', '#13c2c2', '#6959CD', '#f5222d', ]"
    class="theme-picker"
    popper-class="theme-picker-dropdown"
  />
</template>

<script>
const DEFAULT_THEME = '#14b8a6'

export default {
  props: {
    globalSync: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      theme: ''
    }
  },
  computed: {
    defaultTheme() {
      return this.$store.state.settings.theme
    }
  },
  watch: {
    defaultTheme: {
      handler(val) {
        this.theme = this.normalizeColor(val)
      },
      immediate: true
    },
    theme(val) {
      this.applyTheme(val)
    }
  },
  methods: {
    normalizeColor(color) {
      return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : DEFAULT_THEME
    },
    toRgb(color) {
      const value = color.slice(1)
      return [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16))
    },
    mixColor(color, target, weight) {
      const sourceRgb = this.toRgb(color)
      const targetRgb = this.toRgb(target)
      const value = sourceRgb.map((channel, index) => Math.round(channel + (targetRgb[index] - channel) * weight))
      return `#${value.map(channel => channel.toString(16).padStart(2, '0')).join('')}`
    },
    applyTheme(color) {
      const theme = this.normalizeColor(color)
      const root = document.documentElement
      const rgb = this.toRgb(theme).join(', ')

      document.getElementById('chalk-style')?.remove()
      root.style.setProperty('--el-color-primary', theme)
      root.style.setProperty('--el-color-primary-rgb', rgb)
      ;[3, 5, 7, 8, 9].forEach(level => {
        root.style.setProperty(`--el-color-primary-light-${level}`, this.mixColor(theme, '#ffffff', level / 10))
      })
      root.style.setProperty('--el-color-primary-dark-2', this.mixColor(theme, '#000000', 0.2))
      root.style.setProperty('--base-primary', theme)
      root.style.setProperty('--base-primary-strong', this.mixColor(theme, '#000000', 0.18))
      root.style.setProperty('--base-primary-soft', this.mixColor(theme, '#ffffff', 0.18))
      root.style.setProperty('--base-primary-pale', `rgba(${rgb}, 0.12)`)
      root.style.setProperty('--base-primary-mist', `rgba(${rgb}, 0.06)`)
      root.style.setProperty('--base-primary-rgb', rgb)
      this.$emit('change', theme)
    }
  }
}
</script>

<style>
.theme-message,
.theme-picker-dropdown {
  z-index: 99999 !important;
}

.theme-picker .el-color-picker__trigger {
  height: 26px !important;
  width: 26px !important;
  padding: 2px;
}

.theme-picker-dropdown .el-color-dropdown__link-btn {
  display: none;
}
</style>
