import auth from '@/plugins/auth'
import router, { constantRoutes, dynamicRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import Layout from '@/layout/index'
import ParentView from '@/components/ParentView'
import InnerLink from '@/layout/components/InnerLink'

const viewModules = import.meta.glob('../../views/**/*.vue')
let appendedRouteRemovers = []

function clearAppendedRoutes() {
  appendedRouteRemovers.forEach(remove => {
    if (typeof remove === 'function') {
      remove()
    }
  })
  appendedRouteRemovers = []
}

function appendRoute(route) {
  const remove = router.addRoute(route)
  if (typeof remove === 'function') {
    appendedRouteRemovers.push(remove)
  }
}

const permission = {
  state: {
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: []
  },
  mutations: {
    SET_ROUTES: (state, routes) => {
      state.addRoutes = routes
      state.routes = constantRoutes.concat(routes)
    },
    SET_DEFAULT_ROUTES: (state, routes) => {
      state.defaultRoutes = constantRoutes.concat(routes)
    },
    SET_TOPBAR_ROUTES: (state, routes) => {
      state.topbarRouters = routes
    },
    SET_SIDEBAR_ROUTERS: (state, routes) => {
      state.sidebarRouters = routes
    }
  },
  actions: {
    GenerateRoutes({ commit }) {
      return new Promise(resolve => {
        getRouters().then(res => {
          const menuRoutes = JSON.parse(JSON.stringify(res.data || []))
          const sdata = JSON.parse(JSON.stringify(menuRoutes))
          const rdata = JSON.parse(JSON.stringify(menuRoutes))
          const sidebarRoutes = filterAsyncRouter(sdata)
          const rewriteRoutes = filterAsyncRouter(rdata, false, true)
          const asyncRoutes = filterDynamicRoutes(dynamicRoutes)
          rewriteRoutes.push({ path: '/:pathMatch(.*)*', redirect: '/404', hidden: true })

          clearAppendedRoutes()
          asyncRoutes.forEach(appendRoute)
          rewriteRoutes.forEach(appendRoute)

          commit('SET_ROUTES', rewriteRoutes)
          commit('SET_SIDEBAR_ROUTERS', constantRoutes.concat(sidebarRoutes))
          commit('SET_DEFAULT_ROUTES', sidebarRoutes)
          commit('SET_TOPBAR_ROUTES', sidebarRoutes)
          resolve(rewriteRoutes)
        })
      })
    }
  }
}

function filterAsyncRouter(asyncRouterMap, lastRouter = false, type = false) {
  return asyncRouterMap.filter(route => {
    normalizeRouteMenuId(route)
    normalizeExternalRoute(route)
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    const hadChildren = Array.isArray(route.children) && route.children.length > 0
    if (route.component) {
      if (route.component === 'Layout') {
        route.component = Layout
      } else if (route.component === 'ParentView') {
        route.component = ParentView
      } else if (route.component === 'InnerLink') {
        route.component = InnerLink
      } else {
        const component = loadView(route.component)
        if (!component) {
          return false
        }
        route.component = component
      }
    }
    if (hadChildren) {
      route.children = filterAsyncRouter(route.children, route, type)
      if (route.children.length === 0) {
        return false
      }
      if (route.alwaysShow === undefined && route.path !== '/' && !route.hidden) {
        route.alwaysShow = true
      }
    } else {
      delete route.children
      delete route.redirect
    }
    return true
  })
}

function normalizeRouteMenuId(route) {
  const menuId = route.menuId || route.menu_id || route.id
  if (!menuId) {
    return
  }
  route.meta = route.meta || {}
  if (!route.meta.menuId) {
    route.meta.menuId = menuId
  }
}

function normalizeExternalRoute(route) {
  const link = isHttpUrl(route.meta && route.meta.link) ? route.meta.link : (isHttpUrl(route.path) ? route.path : '')
  if (!link) {
    return
  }
  route.meta = route.meta || {}
  route.meta.link = link
  route.path = `/inner-link/${encodeURIComponent(link).replace(/\./g, '%2E')}`
  route.component = 'InnerLink'
  if (route.query) {
    delete route.query
  }
}

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//.test(value)
}

function filterChildren(childrenMap, lastRouter = false) {
  let children = []
  childrenMap.forEach(el => {
    el.path = lastRouter ? `${lastRouter.path}/${el.path}` : el.path
    if (el.children && el.children.length && el.component === 'ParentView') {
      children = children.concat(filterChildren(el.children, el))
    } else {
      children.push(el)
    }
  })
  return children
}

export function filterDynamicRoutes(routes) {
  const res = []
  routes.forEach(route => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route)
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route)
      }
    }
  })
  return res
}

export const loadView = (view) => {
  const normalizedView = String(view || '').replace(/^\/+/, '').replace(/\.vue$/, '')
  const candidates = [
    `../../views/${normalizedView}.vue`,
    `../../views/${normalizedView}/index.vue`
  ]
  const matchedKey = candidates.find(key => viewModules[key])
  return matchedKey ? viewModules[matchedKey] : null
}

export function resetAppendedRoutes() {
  clearAppendedRoutes()
}

export default permission
