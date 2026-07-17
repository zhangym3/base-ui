<template>
  <div class="navbar">
    <div class="nav-left">
      <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container" @toggleClick="toggleSideBar" />
      <breadcrumb v-if="navType === 1" id="breadcrumb-container" class="breadcrumb-container" />
      <top-nav v-if="navType === 2" id="topmenu-container" class="topmenu-container" />
    </div>
    <div class="right-menu">
      <template v-if="device !== 'mobile'">
        <search id="header-search" class="right-menu-item hover-effect" />
        <screenfull id="screenfull" class="right-menu-item hover-effect" />
      </template>
      <el-dropdown class="avatar-container right-menu-item hover-effect" trigger="click" @command="handleUserCommand">
        <button type="button" class="avatar-wrapper" aria-label="打开用户菜单">
          <img :src="avatar" class="user-avatar">
          <span class="user-nickname">{{ nickName }}</span>
          <el-icon class="user-menu-arrow"><ArrowDown /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
            <el-dropdown-item v-if="setting" command="settings">
              <span>布局设置</span>
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <span>退出登录</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/Breadcrumb'
import TopNav from '@/components/TopNav'
import Hamburger from '@/components/Hamburger'
import Screenfull from '@/components/Screenfull'
import Search from '@/components/HeaderSearch'

export default {
  emits: ['setLayout'],
  components: {
    Breadcrumb,
    TopNav,
    Hamburger,
    Screenfull,
    Search
  },
  computed: {
    ...mapGetters([
      'sidebar',
      'avatar',
      'device',
      'nickName'
    ]),
    setting() {
      return this.$store.state.settings.showSettings
    },
    navType() {
      return this.$store.state.settings.navType
    }
  },
  methods: {
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    setLayout() {
      this.$emit('setLayout')
    },
    handleUserCommand(command) {
      if (command === 'profile') {
        this.$router.push('/user/profile')
        return
      }
      if (command === 'settings') {
        this.setLayout()
        return
      }
      if (command === 'logout') {
        this.logout()
      }
    },
    logout() {
      this.$confirm('确定注销并退出系统吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        return this.$store.dispatch('LogOut')
          .catch(() => this.$store.dispatch('FedLogOut'))
          .finally(() => this.$router.replace('/login'))
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  min-height: 40px;
  overflow: hidden;
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);
  border: 1px solid #e3e8ef;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  box-sizing: border-box;

  .nav-left {
    display: flex;
    align-items: center;
    min-width: 0;
    flex: 1;
  }

  .hamburger-container {
    cursor: pointer;
    display: flex;
    align-items: center;
    flex-shrink: 0;
    margin-right: 2px;
    padding: 0 8px;
    border-radius: 6px;
    background: #f4f7fb;
  }

  .breadcrumb-container {
    flex-shrink: 0;
    margin-left: 6px;
  }

  .topmenu-container {
    position: absolute;
    left: 66px;
  }

  .right-menu {
    height: 100%;
    line-height: 28px;
    display: flex;
    align-items: center;
    margin-left: auto;

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #475569;
      border-radius: 6px;

      &.hover-effect {
        cursor: pointer;
        transition: background .2s, transform .2s;

        &:hover {
          background: rgba(var(--base-primary-rgb), 0.08);
          transform: translateY(-1px);
        }
      }
    }

    .avatar-container {
      margin-right: 0;
      padding-right: 0;

      .avatar-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 34px;
        padding: 3px 6px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.92);
        border: 1px solid #e3e8ef;
        color: inherit;
        font-family: inherit;
        line-height: 1;
        cursor: pointer;

        .user-avatar {
          cursor: pointer;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1px solid #dbe5f1;
        }

        .user-nickname {
          font-size: 12px;
          font-weight: 700;
          color: #1f2937;
        }

        .user-menu-arrow {
          color: #667085;
          font-size: 12px;
          transition: transform .2s ease;
        }
      }

      &.is-active .user-menu-arrow {
        transform: rotate(180deg);
      }

      &.hover-effect:hover {
        transform: none;
      }
    }
  }
}

@media screen and (max-width: 767px) {
  .navbar {
    padding: 4px 8px;
    gap: 4px;

    .nav-left {
      min-width: 0;
    }

    .breadcrumb-container {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      margin-left: 4px;

      :deep(.el-breadcrumb) {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }

    .right-menu {
      flex-shrink: 0;

      .avatar-container {
        flex-shrink: 0;

        .avatar-wrapper {
          padding: 3px;

          .user-nickname {
            display: none;
          }
        }
      }
    }
  }
}
</style>
