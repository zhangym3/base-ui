const elementIconMap = {
  'el-icon-search': 'Search',
  'el-icon-refresh': 'Refresh',
  'el-icon-menu': 'Menu',
  'el-icon-document-add': 'DocumentAdd',
  'el-icon-plus': 'Plus',
  'el-icon-edit': 'Edit',
  'el-icon-delete': 'Delete',
  'el-icon-download': 'Download',
  'el-icon-upload2': 'UploadFilled',
  'el-icon-upload': 'UploadFilled',
  'el-icon-sort': 'Sort',
  'el-icon-setting': 'Setting',
  'el-icon-arrow-right': 'ArrowRight',
  'el-icon-s-custom': 'UserFilled',
  'el-icon-user': 'User',
  'el-icon-office-building': 'OfficeBuilding',
  'el-icon-suitcase': 'Suitcase',
  'el-icon-collection': 'Collection',
  'el-icon-d-arrow-right': 'DArrowRight',
  'el-icon-key': 'Key',
  'el-icon-circle-check': 'CircleCheck',
  'el-icon-circle-close': 'CircleClose',
  'el-icon-close': 'Close',
  'el-icon-question': 'QuestionFilled',
  'el-icon-back': 'Back',
  'el-icon-right': 'Right',
  'el-icon-refresh-right': 'RefreshRight'
}

export function resolveElementPlusIconName(iconClass) {
  if (!iconClass) {
    return ''
  }
  if (elementIconMap[iconClass]) {
    return elementIconMap[iconClass]
  }
  if (!iconClass.startsWith('el-icon-')) {
    return iconClass
  }
  return iconClass
    .replace(/^el-icon-/, '')
    .split('-')
    .map(part => part ? part[0].toUpperCase() + part.slice(1) : '')
    .join('')
}

export function isElementPlusIcon(iconClass) {
  return !!iconClass && iconClass.startsWith('el-icon-')
}
