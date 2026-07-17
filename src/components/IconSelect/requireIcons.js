const modules = import.meta.glob('../../assets/icons/svg/*.svg', { eager: true })

const re = /\.\/(.*)\.svg$/

const icons = Object.keys(modules).map((key) => {
  const match = key.match(re)
  return match ? match[1] : ''
}).filter(Boolean)

export default icons
