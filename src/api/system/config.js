import request from '@/utils/request'

// 查询参数列表
export function listConfig(query) {
  return request({
    url: '/system/config/list',
    method: 'get',
    params: query
  })
}

// 查询参数分类统计
export function listConfigGroupCounts(query) {
  return request({
    url: '/system/config/counts/group',
    method: 'get',
    params: query
  })
}

// 查询参数详细
export function getConfig(configId) {
  return request({
    url: '/system/config/' + configId,
    method: 'get'
  })
}

// 根据参数键名查询参数值
export function getConfigKey(configKey) {
  return request({
    url: '/system/config/configKey',
    method: 'get',
    params: { configKey },
    headers: { hideError: true }
  }).catch(() => request({
    url: '/system/config/configKey/' + encodeURIComponent(configKey),
    method: 'get'
  })
  )
}

// 新增参数配置
export function addConfig(data) {
  return request({
    url: '/system/config',
    method: 'post',
    data: data
  })
}

// 修改参数配置
export function updateConfig(data) {
  return request({
    url: '/system/config',
    method: 'put',
    data: data
  })
}

// 删除参数配置
export function delConfig(configId) {
  return request({
    url: '/system/config/' + configId,
    method: 'delete'
  })
}

// 刷新参数缓存
export function refreshCache() {
  return request({
    url: '/system/config/refreshCache',
    method: 'delete'
  })
}

// 查询参数分类选项
export function listConfigGroupOptions() {
  return request({
    url: '/system/config/group/options',
    method: 'get'
  })
}

// 查询参数分类列表
export function listConfigGroup(query) {
  return request({
    url: '/system/config/group/list',
    method: 'get',
    params: query
  })
}

// 新增参数分类
export function addConfigGroup(data) {
  return request({
    url: '/system/config/group',
    method: 'post',
    data: data
  })
}

// 修改参数分类
export function updateConfigGroup(data) {
  return request({
    url: '/system/config/group',
    method: 'put',
    data: data
  })
}

// 删除参数分类
export function delConfigGroup(groupId) {
  return request({
    url: '/system/config/group/' + groupId,
    method: 'delete'
  })
}

// 参数治理巡检
export function inspectConfigGovernance() {
  return request({
    url: '/system/config/governance/inspect',
    method: 'get'
  })
}
