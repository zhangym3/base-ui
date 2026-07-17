<template>
  <transition-group name="fade-transform">
    <inner-link
      v-for="(item, index) in iframeViews"
      :key="item.path"
      :iframeId="'iframe' + index"
      v-show="isActiveIframe(item)"
      :src="resolveIframeSrc(item)"
      :host-context="hostContext"
    ></inner-link>
  </transition-group>
</template>

<script>
import InnerLink from "../InnerLink/index"
import { getToken } from '@/utils/auth'
import { getMenuSsoLink } from '@/api/menu'
import { ElMessage } from 'element-plus'

const SSO_DEBUG_KEY = 'MEDICAL_SSO_DEBUG'

export default {
  components: { InnerLink },
  data() {
    return {
      ssoLinks: {},
      ssoLoading: {}
    }
  },
  computed: {
    iframeViews() {
      return this.$store.state.tagsView.iframeViews
    },
    iframeViewKeys() {
      return this.iframeViews.map(item => item.path).join('|')
    },
    sidebarRouteKeys() {
      return this.flattenSidebarRoutes(this.$store.state.permission.sidebarRouters || []).join('|')
    },
    hostContext() {
      return {
        token: getToken(),
        user: {
          id: this.$store.getters.id,
          name: this.$store.getters.name,
          nickName: this.$store.getters.nickName
        },
        org: {
          orgId: this.$store.getters.currentOrgId
        },
        permissions: this.$store.getters.permissions || []
      }
    }
  },
  watch: {
    iframeViewKeys() {
      this.syncSsoLinks(this.iframeViews)
    },
    sidebarRouteKeys() {
      this.syncSsoLinks(this.iframeViews)
    }
  },
  mounted() {
    this.syncSsoLinks(this.iframeViews)
  },
  methods: {
    resolveIframeSrc(item) {
      const originalUrl = this.resolveOriginalUrl(item)
      const meta = this.resolveRouteMeta(item)
      const menuId = meta ? meta.menuId : null
      const useSso = meta && meta.sso === true
      this.debugSso('resolve iframe src', {
        path: item && item.path,
        menuId,
        useSso,
        originalUrl: this.safeUrlForLog(originalUrl)
      })
      if (!useSso || !menuId) {
        return this.iframeUrl(originalUrl, item ? item.query : null)
      }
      const ssoUrl = this.ssoLinks[item.path]
      return ssoUrl || 'about:blank'
    },
    syncSsoLinks(views) {
      const activePaths = (views || []).map(item => item.path)
      Object.keys(this.ssoLinks).forEach(path => {
        if (!activePaths.includes(path)) {
          delete this.ssoLinks[path]
        }
      })
      Object.keys(this.ssoLoading).forEach(path => {
        if (!activePaths.includes(path)) {
          delete this.ssoLoading[path]
        }
      })
      ;(views || []).forEach(item => {
        const meta = this.resolveRouteMeta(item)
        const menuId = meta ? meta.menuId : null
        const useSso = meta && meta.sso === true
        if (useSso && menuId && !this.ssoLinks[item.path] && !this.ssoLoading[item.path]) {
          this.loadSsoLink(item)
        }
      })
    },
    loadSsoLink(item) {
      const meta = this.resolveRouteMeta(item)
      const menuId = meta ? meta.menuId : null
      const useSso = meta && meta.sso === true
      if (!useSso || !menuId) {
        return
      }
      this.debugSso('request sso link', {
        path: item && item.path,
        menuId,
        originalUrl: this.safeUrlForLog(this.resolveOriginalUrl(item))
      })
      this.ssoLoading[item.path] = true
      getMenuSsoLink(menuId).then(res => {
        const data = res && res.data ? res.data : {}
        const url = data.url || data.ssoUrl
        if (url) {
          this.debugSso('sso link ready', {
            path: item && item.path,
            menuId,
            ssoUrl: this.safeUrlForLog(url),
            redirect: data.redirect
          })
          this.ssoLinks[item.path] = url
        } else {
          this.warnSso('sso link response missing url', {
            path: item && item.path,
            menuId,
            responseKeys: Object.keys(data)
          })
          this.fallbackToOriginalLink(item)
          ElMessage.error('获取外链SSO地址失败：响应缺少URL')
        }
      }).catch(error => {
        const message = this.resolveErrorMessage(error)
        this.warnSso('sso link request failed', {
          path: item && item.path,
          menuId,
          error: message,
          rawError: error
        })
        this.fallbackToOriginalLink(item)
        ElMessage.error(`获取外链SSO地址失败：${message}`)
      }).finally(() => {
        delete this.ssoLoading[item.path]
      })
    },
    fallbackToOriginalLink(item) {
      const originalUrl = this.resolveOriginalUrl(item)
      if (originalUrl) {
        this.ssoLinks[item.path] = originalUrl
      }
    },
    isActiveIframe(item) {
      if (!item) {
        return false
      }
      if (item.path === this.$route.path || item.fullPath === this.$route.fullPath) {
        return true
      }
      return this.resolveOriginalUrl(item) === this.resolveOriginalUrl(this.$route)
    },
    resolveOriginalUrl(item) {
      const meta = this.resolveRouteMeta(item)
      const metaLink = meta ? meta.link : ''
      if (typeof metaLink === 'string' && metaLink) {
        return metaLink
      }
      const path = item && item.path ? item.path : ''
      const prefix = '/inner-link/'
      if (path.indexOf(prefix) === 0) {
        return this.safeDecode(path.slice(prefix.length))
      }
      return ''
    },
    resolveRouteMeta(item) {
      const route = this.findSidebarRoute(item ? item.path : '')
      return Object.assign({}, item && item.meta ? item.meta : {}, route && route.meta ? route.meta : {})
    },
    findSidebarRoute(path) {
      if (!path) {
        return null
      }
      const target = this.resolveInnerLinkTarget(path)
      const stack = [...(this.$store.state.permission.sidebarRouters || [])]
      while (stack.length) {
        const route = stack.shift()
        if (!route) {
          continue
        }
        if (route.path === path || this.routeMatchesInnerLink(route, target)) {
          return route
        }
        if (route.children && route.children.length) {
          stack.push(...route.children)
        }
      }
      return null
    },
    routeMatchesInnerLink(route, target) {
      if (!target) {
        return false
      }
      const metaLink = route && route.meta ? route.meta.link : ''
      return this.sameLink(metaLink, target) || this.sameLink(this.resolveInnerLinkTarget(route && route.path), target)
    },
    resolveInnerLinkTarget(path) {
      const prefix = '/inner-link/'
      if (typeof path !== 'string' || path.indexOf(prefix) !== 0) {
        return ''
      }
      return this.safeDecode(path.slice(prefix.length))
    },
    sameLink(left, right) {
      return this.normalizeLink(left) === this.normalizeLink(right)
    },
    normalizeLink(value) {
      return typeof value === 'string' ? this.safeDecode(value) : ''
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
    shouldDebugSso() {
      return import.meta.env.MODE !== 'production' || window.localStorage.getItem(SSO_DEBUG_KEY) === '1'
    },
    debugSso(message, payload) {
      if (this.shouldDebugSso()) {
        console.info('[external-sso]', message, payload || {})
      }
    },
    warnSso(message, payload) {
      console.warn('[external-sso]', message, payload || {})
    },
    safeUrlForLog(url) {
      if (!url) {
        return ''
      }
      try {
        const target = new URL(url, window.location.origin)
        ;['ticket', 'token', 'access_token', 'Authorization', 'authorization'].forEach(key => {
          if (target.searchParams.has(key)) {
            target.searchParams.set(key, '***')
          }
        })
        return target.toString()
      } catch (e) {
        return String(url)
          .replace(/([?&](?:ticket|token|access_token|Authorization|authorization)=)[^&]*/gi, '$1***')
      }
    },
    safeDecode(value) {
      try {
        return decodeURIComponent(value || '')
      } catch (e) {
        return value || ''
      }
    },
    resolveErrorMessage(error) {
      if (!error) {
        return '未知错误'
      }
      if (typeof error === 'string') {
        return error
      }
      if (error.message) {
        return error.message
      }
      if (error.msg) {
        return error.msg
      }
      if (error.response && error.response.data) {
        return error.response.data.msg || error.response.data.message || '接口请求失败'
      }
      return '接口请求失败'
    },
    iframeUrl(url, query) {
      if (!url) {
        return 'about:blank'
      }
      if (query && Object.keys(query).length > 0) {
        let params = Object.keys(query).map((key) => key + "=" + query[key]).join("&")
        return url + (url.indexOf('?') > -1 ? '&' : '?') + params
      }
      return url
    }
  }
}
</script>
