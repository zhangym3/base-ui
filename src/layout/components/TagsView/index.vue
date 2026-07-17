<template>
  <div id="tags-view-container" class="tags-view-container">
    <scroll-pane ref="scrollPane" class="tags-view-wrapper" @scroll="handleScroll">
      <router-link
        v-for="tag in visitedViews"
        ref="tag"
        :key="tag.path"
        custom
        :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }"
        v-slot="{ navigate, href }"
      >
        <a
          :href="href"
          :class="{ 'active': isActive(tag), 'has-icon': tagsIcon }"
          class="tags-view-item"
          :style="activeStyle(tag)"
          @click.prevent="navigate"
          @click.middle="!isAffix(tag)?closeSelectedTag(tag):''"
          @contextmenu.prevent="openMenu(tag,$event)"
        >
          <svg-icon v-if="tagsIcon && tag.meta && tag.meta.icon && tag.meta.icon !== '#'" :icon-class="tag.meta.icon" />
          {{ tag.title }}
          <el-icon v-if="!isAffix(tag)" class="tag-close-icon" @click.prevent.stop="closeSelectedTag(tag)"><Close /></el-icon>
        </a>
      </router-link>
    </scroll-pane>
    <ul v-show="visible" :style="{left:left+'px',top:top+'px'}" class="contextmenu">
      <li @click="refreshSelectedTag(selectedTag)"><el-icon><RefreshRight /></el-icon> 刷新页面</li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)"><el-icon><Close /></el-icon> 关闭当前</li>
      <li @click="closeOthersTags"><el-icon><CircleClose /></el-icon> 关闭其他</li>
      <li v-if="!isFirstView()" @click="closeLeftTags"><el-icon><Back /></el-icon> 关闭左侧</li>
      <li v-if="!isLastView()" @click="closeRightTags"><el-icon><Right /></el-icon> 关闭右侧</li>
      <li @click="closeAllTags(selectedTag)"><el-icon><CircleClose /></el-icon> 全部关闭</li>
    </ul>
  </div>
</template>

<script>
import ScrollPane from './ScrollPane.vue'
import path from 'path'
import { Back, CircleClose, Close, RefreshRight, Right } from '@element-plus/icons-vue'

export default {
  components: { ScrollPane, Back, CircleClose, Close, RefreshRight, Right },
  data() {
    return {
      visible: false,
      top: 0,
      left: 0,
      selectedTag: {},
      affixTags: []
    }
  },
  computed: {
    visitedViews() {
      return this.$store.state.tagsView.visitedViews
    },
    routes() {
      return this.$store.state.permission.routes
    },
    sidebarRouteKeys() {
      return this.flattenSidebarRoutes(this.$store.state.permission.sidebarRouters || []).join('|')
    },
    theme() {
      return this.$store.state.settings.theme
    },
    tagsIcon() {
      return this.$store.state.settings.tagsIcon
    }
  },
  watch: {
    $route() {
      this.addTags()
      this.moveToCurrentTag()
    },
    sidebarRouteKeys() {
      this.updateCurrentInnerLinkTag()
    },
    visible(value) {
      if (value) {
        document.body.addEventListener('click', this.closeMenu)
      } else {
        document.body.removeEventListener('click', this.closeMenu)
      }
    }
  },
  mounted() {
    this.initTags()
    this.addTags()
  },
  methods: {
    isActive(route) {
      return route.path === this.$route.path
    },
    activeStyle(tag) {
      if (!this.isActive(tag)) return {}
      return {
        "background-color": this.theme,
        "border-color": this.theme
      }
    },
    isAffix(tag) {
      return tag.meta && tag.meta.affix
    },
    isFirstView() {
      try {
        return this.selectedTag.fullPath === '/index' || this.selectedTag.fullPath === this.visitedViews[1].fullPath
      } catch (err) {
        return false
      }
    },
    isLastView() {
      try {
        return this.selectedTag.fullPath === this.visitedViews[this.visitedViews.length - 1].fullPath
      } catch (err) {
        return false
      }
    },
    filterAffixTags(routes, basePath = '/') {
      let tags = []
      routes.forEach(route => {
        if (route.meta && route.meta.affix) {
          const tagPath = path.resolve(basePath, route.path)
          tags.push({
            fullPath: tagPath,
            path: tagPath,
            name: route.name,
            meta: { ...route.meta }
          })
        }
        if (route.children) {
          const tempTags = this.filterAffixTags(route.children, route.path)
          if (tempTags.length >= 1) {
            tags = [...tags, ...tempTags]
          }
        }
      })
      return tags
    },
    initTags() {
      const affixTags = this.affixTags = this.filterAffixTags(this.routes)
      for (const tag of affixTags) {
        // Must have tag name
        if (tag.name) {
          this.$store.dispatch('tagsView/addVisitedView', tag)
        }
      }
    },
    addTags() {
      const { name } = this.$route
      if (name) {
        this.$store.dispatch('tagsView/addView', this.$route)
      }
    },
    updateCurrentInnerLinkTag() {
      if (this.$route.path && this.$route.path.indexOf('/inner-link/') === 0) {
        this.$store.dispatch('tagsView/updateVisitedView', this.$route)
        this.$store.dispatch('tagsView/addIframeView', this.$route)
      }
    },
    flattenSidebarRoutes(routes) {
      const result = []
      const stack = [...(routes || [])]
      while (stack.length) {
        const route = stack.shift()
        if (!route) {
          continue
        }
        const meta = route.meta || {}
        result.push([
          route.path || '',
          meta.title || '',
          meta.link || '',
          meta.menuId || '',
          meta.sso === true ? '1' : '0'
        ].join(','))
        if (route.children && route.children.length) {
          stack.push(...route.children)
        }
      }
      return result
    },
    moveToCurrentTag() {
      const tags = this.$refs.tag
      this.$nextTick(() => {
        for (const tag of tags) {
          if (tag?.to?.path === this.$route.path) {
            this.$refs.scrollPane.moveToTarget(tag)
            // when query is different then update
            if (tag?.to?.fullPath !== this.$route.fullPath) {
              this.$store.dispatch('tagsView/updateVisitedView', this.$route)
            }
            break
          }
        }
      })
    },
    refreshSelectedTag(view) {
      this.$tab.refreshPage(view)
      if (this.$route.meta.link) {
        this.$store.dispatch('tagsView/delIframeView', this.$route)
      }
    },
    closeSelectedTag(view) {
      this.$tab.closePage(view).then(({ visitedViews }) => {
        if (this.isActive(view)) {
          this.toLastView(visitedViews, view)
        }
      })
    },
    closeRightTags() {
      this.$tab.closeRightPage(this.selectedTag).then(visitedViews => {
        if (!visitedViews.find(i => i.fullPath === this.$route.fullPath)) {
          this.toLastView(visitedViews)
        }
      })
    },
    closeLeftTags() {
      this.$tab.closeLeftPage(this.selectedTag).then(visitedViews => {
        if (!visitedViews.find(i => i.fullPath === this.$route.fullPath)) {
          this.toLastView(visitedViews)
        }
      })
    },
    closeOthersTags() {
      this.$router.push(this.selectedTag.fullPath).catch(()=>{})
      this.$tab.closeOtherPage(this.selectedTag).then(() => {
        this.moveToCurrentTag()
      })
    },
    closeAllTags(view) {
      this.$tab.closeAllPage().then(({ visitedViews }) => {
        if (this.affixTags.some(tag => tag.path === this.$route.path)) {
          return
        }
        this.toLastView(visitedViews, view)
      })
    },
    toLastView(visitedViews, view) {
      const latestView = visitedViews.slice(-1)[0]
      if (latestView) {
        this.$router.push(latestView.fullPath)
      } else {
        // now the default is to redirect to the home page if there is no tags-view,
        // you can adjust it according to your needs.
        if (view.name === 'Dashboard') {
          // to reload home page
          this.$router.replace({ path: '/redirect' + view.fullPath })
        } else {
          this.$router.push('/')
        }
      }
    },
    openMenu(tag, e) {
      const menuMinWidth = 105
      const menuMinHeight = 190
      const containerRect = this.$el.getBoundingClientRect()
      const maxLeft = Math.max(containerRect.width - menuMinWidth, 8)
      const maxTop = Math.max(window.innerHeight - containerRect.top - menuMinHeight, 8)
      const nextLeft = e.clientX - containerRect.left + 12
      const nextTop = e.clientY - containerRect.top + 8

      this.left = Math.min(Math.max(nextLeft, 8), maxLeft)
      this.top = Math.min(Math.max(nextTop, 8), maxTop)
      this.visible = true
      this.selectedTag = tag
    },
    closeMenu() {
      this.visible = false
    },
    handleScroll() {
      this.closeMenu()
    }
  }
}
</script>

<style lang="scss" scoped>
.tags-view-container {
  height: 42px;
  width: 100%;
  margin-top: 1px;
  padding: 5px 8px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid var(--base-border);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06);
  .tags-view-wrapper {
    .tags-view-item {
      display: inline-flex;
      align-items: center;
      position: relative;
      cursor: pointer;
      height: 28px;
      line-height: 28px;
      border: 1px solid #d0d5dd;
      color: #475467;
      background: #ffffff;
      padding: 0 12px;
      font-size: 12px;
      font-weight: 600;
      margin-left: 8px;
      margin-top: 0;
      border-radius: 6px;
      &:first-of-type {
        margin-left: 8px;
      }
      &:last-of-type {
        margin-right: 8px;
      }
      &.active {
        background: var(--base-primary);
        color: #fff;
        border-color: transparent;
        box-shadow: 0 4px 10px rgba(16, 24, 40, 0.12);
        &::before {
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 4px;
        }
      }
    }
  }

  .tags-view-item.active.has-icon::before {
    content: none !important;
  }

  .tag-close-icon {
    margin-left: 6px;
    font-size: 12px;
  }

  .contextmenu {
    margin: 0;
    background: #fff;
    z-index: 3000;
    position: absolute;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 400;
    color: #333;
    box-shadow: 0 10px 24px rgba(16, 24, 40, .14);
    li {
      margin: 0;
      padding: 9px 16px;
      cursor: pointer;
      &:hover {
        background: var(--base-primary-pale);
      }
    }
  }
}
</style>

<style lang="scss">
.tags-view-wrapper {
  .tags-view-item {
    .tag-close-icon {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      text-align: center;
      transition: all .3s cubic-bezier(.645, .045, .355, 1);
      &:hover {
        background-color: rgba(255, 255, 255, 0.22);
        color: #fff;
      }
    }
  }
}
</style>


