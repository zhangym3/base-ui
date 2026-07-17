import { createRouter, createWebHistory } from 'vue-router'

/* Layout */
import Layout from '@/layout'
import InnerLink from '@/layout/components/InnerLink'

/**
 * hidden: true                  不在侧边栏展示
 * alwaysShow: true              始终展示根路由
 * redirect: noRedirect          面包屑中不可点击
 * name: 'router-name'           keep-alive 需要唯一名称
 * meta.title                    菜单和面包屑标题
 * meta.icon                     src/assets/icons/svg 中的图标
 * meta.activeMenu               高亮对应侧边栏菜单
 */

export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect.vue')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login.vue'),
    hidden: true
  },
  {
    path: '/register',
    component: () => import('@/views/register.vue'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error/404.vue'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401.vue'),
    hidden: true
  },
  {
    path: '/inner-link',
    component: Layout,
    hidden: true,
    children: [
      {
        path: ':url(.*)',
        component: InnerLink,
        name: 'InnerLink',
        meta: { title: '外链', link: true }
      }
    ]
  },
  {
    path: '/',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: 'index',
        component: () => import('@/views/index.vue'),
        name: 'Index',
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index.vue'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  },
  {
    // 动态菜单注册前承接系统模块直达地址，避免刷新时出现未匹配路由。
    path: '/system/:pathMatch(.*)*',
    component: Layout,
    hidden: true
  },
  {
    // 动态菜单注册前承接监控模块直达地址。
    path: '/monitor/:pathMatch(.*)*',
    component: Layout,
    hidden: true
  }
]

// 动态路由，基于用户权限动态加载
export const dynamicRoutes = [
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole.vue'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user' }
      }
    ]
  },
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser.vue'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role' }
      }
    ]
  },
  {
    path: '/system/dict-data',
    component: Layout,
    hidden: true,
    permissions: ['system:dict:list'],
    children: [
      {
        path: 'index/:dictId(\\d+)',
        component: () => import('@/views/system/dict/data.vue'),
        name: 'Data',
        meta: { title: '字典数据', activeMenu: '/system/dict' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: constantRoutes
})

const originalPush = router.push.bind(router)
const originalReplace = router.replace.bind(router)
router.push = (...args) => originalPush(...args).catch(err => err)
router.replace = (...args) => originalReplace(...args).catch(err => err)

export default router
