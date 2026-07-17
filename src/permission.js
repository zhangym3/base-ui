import router from './router'
import store from './store'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import { isPathMatch } from '@/utils/validate'
import { isRelogin } from '@/utils/request'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/register', '/401', '/404']
const INNER_LINK_PREFIX = '/inner-link/'
const PLACEHOLDER_INNER_LINK_TITLE = '外链'

const isWhiteList = (path) => {
  return whiteList.some(pattern => isPathMatch(pattern, path))
}

function applyRouteTitle(to) {
  const title = resolveRouteTitle(to)
  if (!title) {
    return
  }
  if (to.meta) {
    to.meta.title = title
  }
  if (to.matched && to.matched.length) {
    const lastMatched = to.matched[to.matched.length - 1]
    if (lastMatched && lastMatched.meta) {
      lastMatched.meta.title = title
    }
  }
  store.dispatch('settings/setTitle', title)
}

function resolveRouteTitle(to) {
  if (!to || !isInnerLinkPath(to.path)) {
    return to && to.meta ? to.meta.title : ''
  }
  return to.meta && to.meta.title && to.meta.title !== PLACEHOLDER_INNER_LINK_TITLE ? to.meta.title : ''
}

function isInnerLinkPath(path) {
  return typeof path === 'string' && path.indexOf(INNER_LINK_PREFIX) === 0
}

router.beforeEach((to, from, next) => {
  NProgress.start()
  if (getToken()) {
    applyRouteTitle(to)
    /* has token*/
    if (to.path === '/login') {
      next({ path: '/' })
      NProgress.done()
    } else if (to.path === '/') {
      next({ path: '/index', replace: true })
      NProgress.done()
    } else if (isWhiteList(to.path)) {
      next()
    } else {
      if (store.getters.roles.length === 0) {
        isRelogin.show = true
        // 判断当前用户是否已拉取完user_info信息
        store.dispatch('GetInfo').then(res => {
            isRelogin.show = false
            store.dispatch('GenerateRoutes').then(() => {
              next({ ...to, replace: true }) // hack方法 确保addRoutes已完成
            })
        }).catch(err => {
            store.dispatch('LogOut').then(() => {
              ElMessage.error(err)
              next({ path: '/' })
            })
          })
      } else {
        next()
      }
    }
  } else {
    // 没有token
    if (isWhiteList(to.path)) {
      // 在免登录白名单，直接进入
      next()
    } else {
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`) // 否则全部重定向到登录页
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
