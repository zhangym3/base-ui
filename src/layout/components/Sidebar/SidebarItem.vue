<template>
  <div v-if="!item.hidden">
    <template v-if="hasOneShowingChild(item.children,item) && (!onlyOneChild.children||onlyOneChild.noShowingChildren)&&!item.alwaysShow">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)">
        <el-menu-item :index="resolveIndex(onlyOneChild.path, onlyOneChild.query)" :class="{'submenu-title-noDropdown':!isNest}">
          <item
            :key="displayTitleKey(onlyOneChild)"
            :icon="onlyOneChild.meta.icon||(item.meta&&item.meta.icon)"
            :title="displayTitle(onlyOneChild)"
          />
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu v-else ref="subMenu" :index="resolvePath(item.path)" :teleported="true">
      <template #title>
        <item
          v-if="item.meta"
          :key="displayTitleKey(item)"
          :icon="item.meta && item.meta.icon"
          :title="displayTitle(item)"
        />
      </template>
      <sidebar-item
        v-for="(child, index) in item.children"
        :key="child.path + index"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script>
import path from 'path'
import { isExternal } from '@/utils/validate'
import { parseRouteQuery } from '@/utils/query'
import Item from './Item.vue'
import AppLink from './Link.vue'
import FixiOSBug from './FixiOSBug'

export default {
  name: 'SidebarItem',
  components: { Item, AppLink },
  mixins: [FixiOSBug],
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    isNest: {
      type: Boolean,
      default: false
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  data() {
    this.onlyOneChild = null
    return {}
  },
  methods: {
    displayTitle(route) {
      return route && route.meta ? route.meta.title : ''
    },
    displayTitleKey(route) {
      return route && route.meta ? route.meta.title : ''
    },
    hasOneShowingChild(children = [], parent) {
      if (!children) {
        children = []
      }
      const showingChildren = children.filter(item => {
        if (item.hidden) {
          return false
        }
        // Temp set(will be used if only has one showing child)
        this.onlyOneChild = item
        return true
      })

      // When there is only one child router, the child router is displayed by default
      if (showingChildren.length === 1) {
        return true
      }

      // Show parent if there are no child router to display
      if (showingChildren.length === 0) {
        this.onlyOneChild = { ... parent, path: '', noShowingChildren: true }
        return true
      }

      return false
    },
    resolvePath(routePath, routeQuery) {
      if (isExternal(routePath)) {
        return this.innerLinkPath(routePath)
      }
      if (isExternal(this.basePath)) {
        return this.innerLinkPath(this.basePath)
      }
      if (routeQuery) {
        const query = parseRouteQuery(routeQuery)
        return { path: path.resolve(this.basePath, routePath), query: query }
      }
      return path.resolve(this.basePath, routePath)
    },
    innerLinkPath(url) {
      return `/inner-link/${this.encodeInnerLinkUrl(url)}`
    },
    encodeInnerLinkUrl(url) {
      return encodeURIComponent(url).replace(/\./g, '%2E')
    },
    resolveIndex(routePath, routeQuery) {
      const resolvedPath = path.resolve(this.basePath, routePath)
      if (!routeQuery) {
        return resolvedPath
      }
      const query = parseRouteQuery(routeQuery)
      const search = Object.keys(query)
        .sort()
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`)
        .join('&')
      return search ? `${resolvedPath}?${search}` : resolvedPath
    }
  }
}
</script>
