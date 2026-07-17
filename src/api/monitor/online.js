import request from '@/utils/request'

export function listOnlineUsers(query) {
  return request({
    url: '/system/online/list',
    method: 'get',
    params: query
  })
}

export function forceLogout(tokenId) {
  return request({
    url: `/system/online/${encodeURIComponent(tokenId)}`,
    method: 'delete'
  })
}
