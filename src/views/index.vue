<template>
  <div class="dashboard">
    <section class="hero">
      <div>
        <div class="hero-kicker">基础前端框架</div>
        <h1>系统管理工作台</h1>
        <p>保留用户、角色、菜单和个人中心等基础能力，后续业务模块可以直接接入动态菜单和权限体系。</p>
      </div>
      <el-button type="primary" icon="Setting" @click="go('/system/user')">进入系统管理</el-button>
    </section>

    <section class="quick-grid">
      <button v-for="item in entries" :key="item.path" type="button" class="quick-card" @click="go(item.path)">
        <span class="quick-icon"><el-icon><component :is="item.icon" /></el-icon></span>
        <span class="quick-main">
          <strong>{{ item.title }}</strong>
          <em>{{ item.desc }}</em>
        </span>
        <el-icon class="quick-arrow"><ArrowRight /></el-icon>
      </button>
    </section>

    <section class="guide-panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">建议菜单组件路径</div>
          <div class="panel-desc">初始化后端菜单时，可直接使用这些前端组件路径。</div>
        </div>
      </div>
      <el-table :data="routeTips" size="small" border>
        <el-table-column prop="name" label="模块" width="140" />
        <el-table-column prop="path" label="访问路径" width="180" />
        <el-table-column prop="component" label="组件路径" />
        <el-table-column prop="perms" label="常用权限标识" />
      </el-table>
    </section>
  </div>
</template>

<script>
export default {
  name: 'Index',
  data() {
    return {
      entries: [
        { title: '用户管理', desc: '账号、部门、岗位和角色分配', path: '/system/user', icon: 'User' },
        { title: '角色管理', desc: '角色权限、菜单授权和数据范围', path: '/system/role', icon: 'UserFilled' },
        { title: '菜单管理', desc: '菜单、按钮权限和组件路由', path: '/system/menu', icon: 'Menu' },
        { title: '部门管理', desc: '组织架构、负责人和部门状态', path: '/system/dept', icon: 'OfficeBuilding' },
        { title: '岗位管理', desc: '岗位编码、排序和启停状态', path: '/system/post', icon: 'Suitcase' },
        { title: '字典管理', desc: '字典类型和字典数据维护', path: '/system/dict', icon: 'Collection' }
      ],
      routeTips: [
        { name: '用户管理', path: '/system/user', component: 'system/user/index', perms: 'system:user:list' },
        { name: '角色管理', path: '/system/role', component: 'system/role/index', perms: 'system:role:list' },
        { name: '菜单管理', path: '/system/menu', component: 'system/menu/index', perms: 'system:menu:list' },
        { name: '部门管理', path: '/system/dept', component: 'system/dept/index', perms: 'system:dept:list' },
        { name: '岗位管理', path: '/system/post', component: 'system/post/index', perms: 'system:post:list' },
        { name: '字典管理', path: '/system/dict', component: 'system/dict/index', perms: 'system:dict:list' }
      ]
    }
  },
  methods: {
    go(path) {
      this.$router.push(path)
    }
  }
}
</script>

<style scoped lang="scss">
.dashboard {
  min-height: calc(100vh - 84px);
  padding: 18px;
  background: #f5f7fb;
  color: #1f2937;
}

.hero,
.guide-panel {
  border: 1px solid #e3e8ef;
  border-radius: 8px;
  background: #fff;
}

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-height: 132px;
  padding: 22px 24px;
  margin-bottom: 14px;
}

.hero-kicker {
  color: #64748b;
  font-size: 13px;
  font-weight: 700;
}

.hero h1 {
  margin: 6px 0 8px;
  font-size: 28px;
  line-height: 1.25;
}

.hero p {
  max-width: 680px;
  margin: 0;
  color: #64748b;
  line-height: 1.7;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 96px;
  padding: 16px;
  border: 1px solid #e3e8ef;
  border-radius: 8px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: border-color .18s, box-shadow .18s, transform .18s;
}

.quick-card:hover {
  border-color: #aebed3;
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.08);
  transform: translateY(-1px);
}

.quick-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 8px;
  background: var(--base-primary-pale);
  color: var(--base-primary);
  font-size: 20px;
  flex-shrink: 0;
}

.quick-main {
  min-width: 0;
  flex: 1;
}

.quick-main strong,
.quick-main em {
  display: block;
}

.quick-main strong {
  color: #1f2937;
  font-size: 16px;
}

.quick-main em {
  margin-top: 6px;
  color: #64748b;
  font-size: 13px;
  font-style: normal;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quick-arrow {
  color: #94a3b8;
}

.guide-panel {
  padding: 16px;
}

.panel-head {
  margin-bottom: 12px;
}

.panel-title {
  color: #1f2937;
  font-size: 16px;
  font-weight: 700;
}

.panel-desc {
  margin-top: 4px;
  color: #64748b;
  font-size: 13px;
}

@media (max-width: 980px) {
  .quick-grid {
    grid-template-columns: 1fr;
  }

  .hero {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
