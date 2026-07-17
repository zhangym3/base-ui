export function parseRouteQuery(query) {
  if (!query || typeof query === 'object') {
    return query || {}
  }

  const text = String(query).trim()
  if (!text) {
    return {}
  }

  try {
    return JSON.parse(text)
  } catch (error) {
    const normalized = text.replace(/^\?/, '')
    if (!normalized.includes('=')) {
      return {}
    }

    return normalized.split('&').reduce((result, pair) => {
      if (!pair) {
        return result
      }
      const index = pair.indexOf('=')
      if (index < 0) {
        result[decodeURIComponent(pair)] = ''
        return result
      }
      const key = decodeURIComponent(pair.slice(0, index))
      const value = decodeURIComponent(pair.slice(index + 1))
      result[key] = value
      return result
    }, {})
  }
}
