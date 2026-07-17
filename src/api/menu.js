import request from '@/utils/request'

// 获取路由
export const getRouters = () => {
  return request({
    url: '/system/menu/getRouters',
    method: 'get'
  })
}

// 获取菜单外链SSO地址
export const getMenuSsoLink = (menuId) => {
  return request({
    url: `/system/menu/${menuId}/sso-link`,
    method: 'get'
  })
}
