# Vue 3 升级方案（风险驱动版）

## 1. 结论

当前 `base-ui` 已被裁剪为基础后台框架，只保留登录、权限、动态菜单、用户、角色、菜单、部门、岗位、字典、个人中心等通用能力。这个规模适合升级到 Vue 3，但不建议在现有 Vue CLI / Vue 2 工程中原地硬升。

推荐路线：

- 新建 Vue 3 + Vite 工程。
- 复用现有目录、接口、页面逻辑和权限模型。
- 第一阶段继续使用 JavaScript + Options API。
- 先迁移框架能力，再迁移业务页面。
- 对动态路由、Element Plus、树选择、标签页缓存、头像裁剪做前置验证。

总体可行性：高。

主要风险不在业务复杂度，而在 Vue 2 生态到 Vue 3 生态的断层：Element UI、Vue Router 3、Vuex、`require.context`、`.sync`、旧插槽语法、`el-icon-*`、`@riophae/vue-treeselect`、`vue-cropper` 都需要处理。

## 2. 当前项目风险画像

基于当前代码扫描，关键风险证据如下：

| 类型 | 当前证据 | 风险等级 | 说明 |
| --- | --- | --- | --- |
| UI 框架 | `element-ui@2.15.14` | 高 | Element UI 不支持 Vue 3，必须迁移 Element Plus |
| 构建体系 | `@vue/cli-service@4.4.6` | 中 | Vue CLI 可维护性弱于 Vite，且旧依赖在新 Node 下警告较多 |
| 路由体系 | `vue-router@3.4.9`、`router.addRoutes` | 高 | Vue Router 4 已取消 `addRoutes`，动态路由需重写 |
| 动态视图 | `require.context` | 高 | Vite 需要改为 `import.meta.glob` |
| 状态管理 | `vuex@3.6.0`、`mapGetters/mapState` | 中 | 建议迁移 Pinia，但页面可分批改 |
| UI 语法 | `.sync` 约 44 处 | 中 | Vue 3 改为 `v-model` / `v-model:prop` |
| 插槽语法 | `slot-scope` 约 33 处 | 中 | 需改为 `#default` / 命名插槽 |
| 图标体系 | `el-icon-*` 约 122 处 | 高 | Element Plus 不再兼容旧图标类方案 |
| 树选择 | `@riophae/vue-treeselect` | 高 | Vue 2 组件，用户/菜单/部门页面依赖 |
| 头像裁剪 | `vue-cropper` | 中 | 个人中心头像功能需替换或重封装 |
| 全局插件 | `Vue.prototype`、`Vue.use` | 中 | 需要改为 `app.config.globalProperties` 和 Vue 3 插件写法 |
| 自定义指令 | `bind/inserted/unbind` | 中 | Vue 3 指令生命周期需要调整 |
| 标签页缓存 | TagsView + KeepAlive | 高 | Vue 3 下组件 name、动态路由、缓存 include 要联合验证 |

判断：升级是可行的，但不能按“批量替换依赖再修错误”的方式推进。必须先解决动态路由、Element Plus 图标、树选择、TagsView 缓存这四个核心点，否则后续页面迁移会反复返工。

## 3. 推荐目标架构

| 类型 | 当前 | 目标 |
| --- | --- | --- |
| Vue | Vue 2.6 | Vue 3 |
| 构建 | Vue CLI / webpack | Vite |
| UI | Element UI | Element Plus |
| 路由 | Vue Router 3 | Vue Router 4 |
| 状态 | Vuex 3 | Pinia |
| 语言 | JavaScript | 第一阶段 JavaScript，第二阶段可选 TypeScript |
| 动态视图 | `require.context` | `import.meta.glob` |
| 图标 | `SvgIcon` + `el-icon-*` | `SvgIcon` 保留业务菜单图标，按钮图标改 Element Plus Icons |
| 树选择 | `@riophae/vue-treeselect` | Element Plus `ElTreeSelect` 优先 |
| 样式 | Sass + Element 变量 | Sass + Element Plus CSS Variables |

不建议第一阶段引入 TypeScript、全量 Composition API、复杂单测体系。它们长期有价值，但会把升级从“框架迁移”扩大成“代码范式重写”，风险和工期都会上升。

## 4. 迁移总策略

### 4.1 主路线：新工程迁移

新建 `base-ui-vue3`，把当前 Vue 2 项目作为稳定基线保留。Vue 3 工程逐步迁移模块，直到验收通过再替换。

优势：

- 不破坏现有可运行版本。
- Vite、Vue Router 4、Pinia、Element Plus 可以按新规范搭建。
- 迁移中出现问题时，可随时对照 Vue 2 版本行为。
- 当前页面数量有限，新工程迁移成本低于兼容层排错成本。

### 4.2 不推荐路线：原地升级

不建议直接在 `base-ui` 上升级依赖。原因：

- Vue CLI、Element UI、Vue Router 3、Vuex 3 会同时失效。
- 编译错误会非常集中，难以定位是构建、组件、语法还是插件问题。
- 旧项目里存在大量语法差异，原地升级容易出现“能编译但行为不一致”。

### 4.3 备选路线：`@vue/compat`

只有在必须保持旧代码大面积运行、且不能新建工程时才考虑。当前项目已经是基础框架，不建议使用 compat 作为主线。

## 5. 前置 POC

在正式迁移页面前，必须先做 4 个 POC。每个 POC 都是为了消除一个高风险点。

### POC 1：动态路由

目标：验证后端返回菜单路径后，Vue 3 能正确加载页面。

范围：

- `Layout`
- `ParentView`
- `InnerLink`
- `system/user/index`
- `system/role/index`
- `system/menu/index`
- `system/dept/index`
- `system/post/index`
- `system/dict/index`
- `system/dict/data`

关键实现：

```js
const viewModules = import.meta.glob('../views/**/*.vue')

export function loadView(view) {
  const file = `../views/${view}.vue`
  const indexFile = `../views/${view}/index.vue`
  return viewModules[file] || viewModules[indexFile]
}
```

验收：

- 登录后能添加动态路由。
- 刷新 `/system/user` 不白屏。
- 退出登录后动态路由被清理。
- 字典数据页 `/system/dict-data/index/:dictId` 可访问。

### POC 2：Element Plus 表单、表格、弹窗

目标：验证系统页面常用 UI 能替换。

范围：

- 一个查询表单。
- 一个表格。
- 一个新增/修改弹窗。
- 一个分页组件。
- 一个权限按钮。

重点：

- `.sync` 改为 `v-model` / `v-model:xxx`。
- `slot-scope` 改为 `#default`。
- `this.$modal` 兼容 Element Plus `ElMessageBox`。
- `el-icon-*` 替换为图标组件。

验收：

- 查询、新增、修改、删除确认框可用。
- 表单校验可用。
- 分页变更可触发列表刷新。

### POC 3：树选择

目标：替换 `@riophae/vue-treeselect`。

涉及页面：

- 用户管理：归属部门。
- 菜单管理：上级菜单。
- 部门管理：上级部门。

优先方案：

- 使用 Element Plus `ElTreeSelect`。
- 后端树结构继续使用 `id`、`label`、`children`。
- 如数据字段不匹配，统一在 `utils/tree.js` 里转换，不在页面内重复处理。

验收：

- 可回显已选节点。
- 可搜索或展开选择。
- 新增、修改提交值与 Vue 2 版本一致。

### POC 4：TagsView + KeepAlive

目标：确认标签页、刷新、关闭、缓存行为在 Vue 3 下稳定。

重点：

- 动态路由组件必须有稳定 `name`。
- `KeepAlive include` 要与组件 name 匹配。
- 关闭标签后缓存要同步清理。
- 刷新当前页不能造成路由丢失。

验收：

- 打开多个系统页面，标签显示正常。
- 关闭当前、关闭其他、关闭左侧、关闭右侧、全部关闭正常。
- 表单页切换后缓存行为符合预期。

## 6. 分阶段实施方案

### 阶段 0：冻结 Vue 2 基线

目标：确保当前版本可作为对照版本。

任务：

- 保留当前 `base-ui`。
- 执行 `npm run build:prod`。
- 记录当前可用菜单路径。
- 输出 Vue 2 基线 README 和部署说明。

验收：

- Vue 2 版本构建通过。
- 当前基础功能可访问。

风险控制：

- 后续 Vue 3 改造不直接覆盖 Vue 2 工程。
- 出现迁移偏差时以 Vue 2 行为为准。

### 阶段 1：创建 Vue 3 基础工程

目标：搭好最小可运行壳。

任务：

- 使用 Vite 创建 Vue 3 工程。
- 配置 alias：`@ -> src`。
- 接入 Vue Router 4、Pinia、Element Plus。
- 迁移环境变量：`VUE_APP_*` 改为 `VITE_*`。
- 迁移 `utils/request.js`、`utils/auth.js`、`utils/ruoyi.js` 中通用方法。
- 建立 `plugins/modal.js`、`plugins/download.js`、`plugins/cache.js` 的 Vue 3 版本。

验收：

- `/login` 页面能打开。
- `npm run dev` 正常。
- `npm run build` 正常。

风险控制：

- 暂不迁移复杂 layout。
- 暂不改业务页面。
- 先确认 axios 拦截、token、环境变量和代理可用。

### 阶段 2：迁移登录与权限主链路

目标：跑通“登录 -> 获取用户 -> 生成菜单 -> 进入首页”。

任务：

- 迁移登录页。
- 迁移 `api/login.js`、验证码、退出登录。
- 将 `store/modules/user.js` 改为 `stores/user.js`。
- 迁移 `permission.js` 路由守卫。
- 封装动态路由清理逻辑。

验收：

- 无 token 自动跳转登录页。
- 登录成功进入 `/index`。
- 刷新页面保持登录态。
- 退出登录后 token、用户信息、动态路由全部清理。

风险控制：

- `getInfo`、`getRouters` 仍按现有接口契约处理。
- 登录页可先保持 Options API，减少变量改造。

### 阶段 3：迁移 Layout 和通用组件

目标：后台框架外壳可用。

任务：

- 迁移 `layout/index.vue`。
- 迁移 `Sidebar`、`Navbar`、`AppMain`、`TagsView`。
- 迁移 `Breadcrumb`、`Hamburger`、`Screenfull`、`HeaderSearch`。
- 迁移 `RightToolbar`、`Pagination`、`DictTag`。
- 建立统一图标适配层。

图标策略：

- 菜单图标继续保留 `SvgIcon`，兼容后端菜单 icon 字段。
- 按钮图标改为 Element Plus Icons。
- 页面里 `el-icon-*` 不再散落使用，统一通过映射表转换。

验收：

- 左侧菜单、顶部栏、面包屑、标签页、折叠菜单可用。
- 移动端侧栏可打开/关闭。
- 全屏、搜索、右侧工具栏不报错。

风险控制：

- TagsView 单独联调，不与系统页面批量迁移混在一起。
- 组件 name 与路由 name 统一约定。

### 阶段 4：重写动态路由模块

目标：后端菜单驱动页面加载。

任务：

- 将动态路由解析从 store 中拆到 `router/dynamic-routes.js`。
- 使用 `import.meta.glob` 替代 `require.context`。
- 使用 `router.addRoute` 替代 `router.addRoutes`。
- 保存 `addRoute` 返回的 remove 函数或保存动态 route name。
- 退出登录时执行清理。

验收：

- 后端菜单返回后，用户、角色、菜单、部门、岗位、字典页面都能访问。
- 刷新动态路由页面不白屏。
- 无权限菜单不展示。
- 权限变化后重新登录不串权限。

风险控制：

- 每个动态路由必须有唯一 name。
- 后端 component 字段继续沿用当前格式，例如 `system/user/index`。
- `Layout`、`ParentView`、`InnerLink` 三类特殊组件集中处理。

### 阶段 5：迁移系统页面

目标：完成基础后台核心业务页面。

推荐顺序：

1. 菜单管理。
2. 字典管理。
3. 部门管理。
4. 岗位管理。
5. 角色管理。
6. 用户管理。
7. 个人中心。

顺序原因：

- 菜单管理最能验证动态路由、树选择、图标选择。
- 字典管理能验证通用表格、弹窗、分页、状态字典。
- 部门和岗位是用户管理的依赖。
- 角色依赖菜单树和权限分配。
- 用户管理依赖部门、岗位、角色，放在后面风险最低。
- 个人中心涉及头像裁剪，单独收尾。

每个页面迁移规则：

- 优先保持 Options API。
- 只改 Vue 3 必需语法。
- 不重构接口返回结构。
- 不改变按钮权限编码。
- 不改变导入、导出、删除确认的业务交互。

页面通用改造：

- `:visible.sync="open"` 改为 `v-model="open"`。
- `:page.sync` 改为 `v-model:page` 或组件内 `update:page`。
- `slot-scope="scope"` 改为 `#default="scope"`。
- `slot="footer"` 改为 `#footer`。
- `this.$store` 改为对应 Pinia store。
- `this.$modal`、`this.download` 通过全局属性兼容。

验收：

- 用户、角色、菜单、部门、岗位、字典页面 CRUD 正常。
- 用户分配角色、角色分配用户隐藏页可访问。
- 字典数据页可访问。
- 导入、导出流程能触发后端请求。

风险控制：

- 用户管理页面最后迁移，因为它同时依赖 Splitpanes、TreeSelect、部门树、角色、岗位和导入上传。
- 每迁移一个页面就构建一次，避免错误堆积。

### 阶段 6：迁移个人中心和头像

目标：个人资料、改密、头像上传可用。

任务：

- 迁移个人中心首页。
- 迁移基本资料表单。
- 迁移修改密码。
- 替换 `vue-cropper`。

头像裁剪方案：

- 优先选择 Vue 3 兼容裁剪组件。
- 如果短期不稳定，可先降级为普通头像上传，保留后续增强入口。

验收：

- 用户资料展示正确。
- 修改资料、修改密码可提交。
- 头像上传至少具备一个稳定可用方案。

风险控制：

- 头像裁剪不阻塞主框架交付。
- 裁剪体验可作为第二轮优化。

### 阶段 7：样式、主题和构建发布

目标：生产可发布。

任务：

- 迁移 `assets/styles`。
- 用 Element Plus CSS variables 重建主题。
- 检查登录页、首页、系统页面视觉一致性。
- 替换 Vue CLI scripts 为 Vite scripts。
- 迁移代理配置到 `vite.config.js`。
- 验证生产环境 history 路由配置。

建议 scripts：

```json
{
  "dev": "vite --host 0.0.0.0",
  "build": "vite build",
  "preview": "vite preview --host 0.0.0.0"
}
```

验收：

- `npm run dev` 成功。
- `npm run build` 成功。
- `npm run preview` 可访问。
- 生产环境刷新二级路由不 404。
- 控制台无主要报错。

风险控制：

- 登录背景图和 Element Plus 体积可能导致包较大，构建后再决定是否做图标按需、组件按需和图片压缩。

## 7. 核心风险处理清单

| 风险 | 影响 | 处理方式 | 验收方式 |
| --- | --- | --- | --- |
| Element UI 到 Element Plus | 页面编译和运行错误 | 先迁移通用组件，再逐页处理 | 表单、表格、弹窗、分页可用 |
| 旧图标体系 | 按钮和菜单图标丢失 | 菜单保留 SvgIcon，按钮用 Element Plus Icons 映射 | 所有系统页面图标可见 |
| 动态路由机制变化 | 登录后页面打不开 | `import.meta.glob` + `router.addRoute` | 刷新动态页面不白屏 |
| 动态路由清理 | 退出后权限污染 | 保存 remove 函数或动态 route name | 不同账号登录菜单不串 |
| TagsView 缓存 | 页面刷新、关闭异常 | 统一 route name / component name | 标签关闭、刷新、缓存正常 |
| Vuex 到 Pinia | 全局状态读取失效 | 先迁移 store，再改组件引用 | 登录态、菜单、标签页状态正常 |
| `.sync` 语法 | v-model 失效 | 组件支持 `update:xxx` | 分页、搜索栏、弹窗状态正常 |
| 插槽语法 | 表格列内容不渲染 | 改为 `#default` / `#footer` | 表格操作列、状态列可见 |
| TreeSelect 不兼容 | 用户/菜单/部门无法选择树节点 | 替换为 `ElTreeSelect` | 新增修改能回显和提交 |
| 头像裁剪不兼容 | 个人中心头像异常 | 替换组件或降级普通上传 | 上传流程可用 |
| 自定义指令生命周期 | 权限按钮不生效 | 改 Vue 3 指令生命周期 | `v-hasPermi`、`v-hasRole` 生效 |
| 全局方法迁移 | `$modal`、`download` 等不可用 | `app.config.globalProperties` | 页面调用不报错 |
| Sass / 主题变量 | 视觉偏差 | 用 Element Plus CSS 变量重建 | 视觉接近当前框架 |

## 8. 工作量评估

按 1 名熟悉当前项目的前端估算：

| 阶段 | 乐观 | 稳妥 |
| --- | --- | --- |
| Vue 2 基线和 POC | 1 天 | 1.5 天 |
| Vue 3 基础工程 | 0.5 天 | 1 天 |
| 登录和权限 | 1 天 | 1.5 天 |
| Layout / TagsView / 通用组件 | 1.5 天 | 2.5 天 |
| 动态路由 | 1 天 | 1.5 天 |
| 菜单、字典、部门、岗位 | 2 天 | 3 天 |
| 角色、用户 | 2 天 | 3 天 |
| 个人中心和头像 | 0.5 天 | 1.5 天 |
| 样式、构建、部署验证 | 1 天 | 1.5 天 |

建议预估：10-16 个工作日。

如果第一阶段强制 TypeScript、全量 Composition API、自动化测试全覆盖，预估会增加到 15-25 个工作日。

## 9. 里程碑

### M1：Vue 3 壳可运行

交付内容：

- Vite 工程。
- 登录页可打开。
- Element Plus、Pinia、Router 接入。
- 请求封装可用。

通过标准：

- `npm run build` 通过。

### M2：权限链路可运行

交付内容：

- 登录。
- 获取用户信息。
- 获取菜单。
- 动态路由加载。
- 退出清理。

通过标准：

- 登录后进入首页。
- 刷新系统页面不白屏。

### M3：后台框架可使用

交付内容：

- Layout。
- Sidebar。
- Navbar。
- TagsView。
- Breadcrumb。
- RightToolbar。
- Pagination。

通过标准：

- 框架交互完整。
- 标签页行为稳定。

### M4：系统模块迁移完成

交付内容：

- 用户管理。
- 角色管理。
- 菜单管理。
- 部门管理。
- 岗位管理。
- 字典管理。
- 个人中心。

通过标准：

- 基础 CRUD、授权、字典数据、导入导出可用。

### M5：可发布

交付内容：

- 样式统一。
- 构建配置。
- 代理配置。
- 部署说明。

通过标准：

- `npm run build`、`npm run preview` 通过。
- 生产路由刷新不 404。


- 登录、退出、验证码正常。
- 首页可访问。
- 动态菜单可加载。
- 用户、角色、菜单、部门、岗位、字典页面可用。
- 用户分配角色、角色分配用户可用。
- 字典数据页可用。
- 个人中心可用。
- 权限指令 `v-hasPermi`、`v-hasRole` 可用。
- 侧边栏、面包屑、标签页、全屏、搜索可用。
- 分页、弹窗、表单校验、树选择可用。
- 导入、导出、下载可触发。
- `npm run build` 通过。
- `npm run preview` 可访问。
- 生产环境刷新二级路由不 404。

## 11. 决策建议

建议立即采用“新工程迁移 + 风险 POC 先行”的路线。

不建议把升级做成一次性大替换。当前项目的风险点已经很明确：动态路由、Element Plus、图标、TreeSelect、TagsView。如果这几个点先被验证，后面的用户、角色、菜单、部门、岗位、字典页面迁移就是可控的模板化工作。

第一阶段目标应定义为“功能等价的 Vue 3 基础框架”，而不是“顺手完成 TypeScript、Composition API、测试体系、视觉重做”。这样成功率最高，交付边界也最清晰。

## 12. 参考资料

- Vue 3 Migration Guide: https://v3-migration.vuejs.org/
- Vue Router Migration from Vue 2: https://router.vuejs.org/guide/migration/
- Element Plus Migration: https://element-plus.org/en-US/guide/migration
- Pinia Introduction: https://pinia.vuejs.org/introduction.html
- Vue Tooling / Vite: https://vuejs.org/guide/scaling-up/tooling
