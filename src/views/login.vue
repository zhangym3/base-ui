<template>
  <div class="login-page">
    <aside class="brand-stage">
      <div class="brand-lockup">
        <img :src="logo" alt="" class="brand-logo" />
        <div>
          <strong>{{ title }}</strong>
          <span>BASE UI</span>
        </div>
      </div>
      <div class="brand-message">
        <p>统一管理入口</p>
        <h1>{{ title }}</h1>
        <span>让组织、账号和权限管理回到清晰、可靠的工作流。</span>
      </div>
      <div class="brand-version">BASE UI / VUE 3</div>
    </aside>

    <main class="auth-panel">
      <div class="auth-shell">
        <div class="mobile-brand">
          <img :src="logo" alt="" />
          <strong>{{ title }}</strong>
        </div>

        <header class="auth-header">
          <p>账号登录</p>
          <h2>欢迎回来</h2>
          <span>请输入管理员账号信息进入系统</span>
        </header>

        <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" label-position="top">
          <el-form-item label="账号" prop="username">
            <el-input
              v-model="loginForm.username"
              type="text"
              autocomplete="username"
              placeholder="请输入账号"
              autofocus
            >
              <template #prefix>
                <svg-icon icon-class="user" class="input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              autocomplete="current-password"
              placeholder="请输入密码"
              show-password
              @keyup.enter="handleLogin"
            >
              <template #prefix>
                <svg-icon icon-class="password" class="input-icon" />
              </template>
            </el-input>
          </el-form-item>

          <el-form-item v-if="captchaEnabled" label="验证码" prop="code">
            <div class="captcha-row">
              <el-input
                v-model="loginForm.code"
                autocomplete="off"
                placeholder="请输入验证码"
                @keyup.enter="handleLogin"
              >
                <template #prefix>
                  <svg-icon icon-class="validCode" class="input-icon" />
                </template>
              </el-input>
              <button type="button" class="captcha-box" aria-label="刷新验证码" title="刷新验证码" @click="getCode">
                <img :src="codeUrl" alt="验证码" class="login-code-img" />
              </button>
            </div>
          </el-form-item>

          <div class="login-options">
            <el-checkbox v-model="loginForm.rememberMe">记住密码</el-checkbox>
            <router-link v-if="register" class="link-type" to="/register">立即注册</router-link>
          </div>

          <el-button :loading="loading" type="primary" class="login-btn" @click.prevent="handleLogin">
            <span>{{ loading ? '登录中...' : '登录系统' }}</span>
            <el-icon v-if="!loading"><ArrowRight /></el-icon>
          </el-button>
        </el-form>

        <footer class="auth-footer">BASE UI · 管理端</footer>
      </div>
    </main>
  </div>
</template>

<script>
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import logoImg from '@/assets/logo/logo.png'

export default {
  name: 'Login',
  data() {
    return {
      title: import.meta.env.VITE_APP_TITLE || '基础管理系统',
      logo: logoImg,
      codeUrl: '',
      loginForm: {
        username: 'admin',
        password: '',
        rememberMe: false,
        code: '',
        uuid: ''
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur', message: '请输入您的账号' }],
        password: [{ required: true, trigger: 'blur', message: '请输入您的密码' }],
        code: [{ required: true, trigger: 'change', message: '请输入验证码' }]
      },
      loading: false,
      captchaEnabled: true,
      register: false,
      redirect: undefined
    }
  },
  watch: {
    $route: {
      handler(route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true
    }
  },
  created() {
    this.getCookie()
    this.getCode()
  },
  methods: {
    getCode() {
      getCodeImg().then(res => {
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
        if (this.captchaEnabled) {
          this.codeUrl = 'data:image/gif;base64,' + res.img
          this.loginForm.uuid = res.uuid
          this.loginForm.code = ''
        }
      })
    },
    getCookie() {
      const username = Cookies.get('username')
      const password = Cookies.get('password')
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        ...this.loginForm,
        username: username === undefined ? this.loginForm.username : username,
        password: password === undefined ? this.loginForm.password : decrypt(password),
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
      }
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (!valid) {
          return
        }
        this.loading = true
        if (this.loginForm.rememberMe) {
          Cookies.set('username', this.loginForm.username, { expires: 30 })
          Cookies.set('password', encrypt(this.loginForm.password), { expires: 30 })
          Cookies.set('rememberMe', this.loginForm.rememberMe, { expires: 30 })
        } else {
          Cookies.remove('username')
          Cookies.remove('password')
          Cookies.remove('rememberMe')
        }
        this.$store.dispatch('Login', this.loginForm).then(() => {
          this.$router.push({ path: this.resolveRedirectPath() }).catch(() => {})
        }).catch(() => {
          this.loading = false
          if (this.captchaEnabled) {
            this.getCode()
          }
        })
      })
    },
    resolveRedirectPath() {
      const redirect = this.safeDecodeRedirect(this.redirect)
      return redirect && redirect !== '/' ? redirect : '/index'
    },
    safeDecodeRedirect(redirect) {
      if (!redirect) {
        return ''
      }
      try {
        return decodeURIComponent(redirect)
      } catch (e) {
        return redirect
      }
    }
  }
}
</script>

<style scoped lang="scss">
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  overflow: hidden;
  background: #17202b;

  &::before {
    position: absolute;
    inset: 0;
    content: '';
    background:
      linear-gradient(90deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.62) 45%, rgba(15, 23, 42, 0.18) 72%),
      url('../assets/images/login-background.jpg') center/cover no-repeat;
    transform: scale(1.01);
  }
}

.brand-stage {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: 42px 56px 46px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #fff;
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 12px;

  .brand-logo {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.12);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  }

  div {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  strong {
    font-size: 15px;
    line-height: 1.2;
  }

  span {
    color: rgba(255, 255, 255, 0.58);
    font-size: 10px;
    font-weight: 700;
  }
}

.brand-message {
  max-width: 620px;
  padding-bottom: 7vh;

  p {
    position: relative;
    margin: 0 0 18px;
    padding-left: 38px;
    color: rgba(255, 255, 255, 0.7);
    font-size: 13px;
    font-weight: 700;

    &::before {
      position: absolute;
      top: 50%;
      left: 0;
      width: 26px;
      height: 2px;
      content: '';
      background: #f0b35c;
      transform: translateY(-50%);
    }
  }

  h1 {
    margin: 0 0 18px;
    color: #fff;
    font-size: 48px;
    line-height: 1.15;
  }

  span {
    display: block;
    max-width: 520px;
    color: rgba(255, 255, 255, 0.72);
    font-size: 17px;
    line-height: 1.8;
  }
}

.brand-version {
  color: rgba(255, 255, 255, 0.48);
  font-size: 11px;
  font-weight: 700;
}

.auth-panel {
  position: relative;
  z-index: 2;
  width: clamp(430px, 38vw, 520px);
  min-height: 100vh;
  padding: 48px 56px;
  display: flex;
  align-items: center;
  overflow-y: auto;
  border-left: 1px solid rgba(255, 255, 255, 0.5);
  background: rgba(250, 251, 252, 0.97);
  box-shadow: -18px 0 48px rgba(15, 23, 42, 0.15);
}

.auth-shell {
  width: 100%;
  max-width: 380px;
  margin: auto;
}

.mobile-brand {
  display: none;
}

.auth-header {
  margin-bottom: 34px;

  p {
    margin: 0 0 12px;
    color: var(--base-primary-strong);
    font-size: 12px;
    font-weight: 700;
  }

  h2 {
    margin: 0 0 10px;
    color: #101828;
    font-size: 30px;
    line-height: 1.25;
  }

  span {
    color: #667085;
    font-size: 14px;
  }
}

.login-form {
  width: 100%;

  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  :deep(.el-form-item__content),
  :deep(.el-input) {
    width: 100%;
    min-width: 0;
  }

  :deep(.el-input) {
    display: inline-flex;
  }

  :deep(.el-form-item__label) {
    height: auto;
    margin-bottom: 8px;
    padding: 0;
    color: #344054 !important;
    font-size: 13px;
    line-height: 1.2;
  }

  :deep(.el-input__wrapper) {
    width: 100%;
    height: 48px;
    min-height: 48px;
    padding: 0 14px;
    border-radius: 6px !important;
    background: #fff !important;
    box-shadow: 0 0 0 1px #d0d5dd inset !important;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--base-primary) inset, 0 0 0 3px rgba(var(--base-primary-rgb), 0.1) !important;
  }

  :deep(.el-input__prefix-inner) {
    margin-right: 10px;
  }

  :deep(.el-input__inner) {
    height: 46px;
    color: #101828 !important;
    font-size: 14px;
  }
}

.input-icon {
  width: 16px;
  height: 16px;
  color: #667085;
}

.captcha-row {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 118px;
  gap: 10px;
}

.captcha-box {
  height: 48px;
  padding: 0;
  overflow: hidden;
  border: 1px solid #d0d5dd;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover,
  &:focus-visible {
    border-color: var(--base-primary);
    box-shadow: 0 0 0 3px rgba(var(--base-primary-rgb), 0.1);
    outline: none;
  }
}

.login-code-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.login-options {
  min-height: 24px;
  margin: -2px 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.link-type {
  color: var(--base-primary-strong);
  font-size: 14px;
}

.login-btn {
  width: 100%;
  height: 48px;
  border-radius: 6px !important;
  display: flex;
  gap: 8px;
  font-weight: 700;
}

.auth-footer {
  margin-top: 56px;
  color: #98a2b3;
  font-size: 11px;
  font-weight: 700;
  text-align: center;
}

@media (max-width: 960px) {
  .brand-stage {
    padding: 32px;
  }

  .brand-message h1 {
    font-size: 40px;
  }

  .auth-panel {
    width: 440px;
    padding: 42px 40px;
  }
}

@media (max-width: 720px) {
  .login-page {
    min-height: 100dvh;
    background: #f8fafc;

    &::before {
      display: none;
    }
  }

  .brand-stage {
    display: none;
  }

  .auth-panel {
    width: 100%;
    min-height: 100dvh;
    padding: 28px 24px;
    border-left: 0;
    background: #f8fafc;
    box-shadow: none;
  }

  .auth-shell {
    max-width: 400px;
  }

  .mobile-brand {
    margin-bottom: 52px;
    display: flex;
    align-items: center;
    gap: 10px;

    img {
      width: 34px;
      height: 34px;
      border-radius: 7px;
    }

    strong {
      color: #1d2939;
      font-size: 14px;
    }
  }

  .auth-header {
    margin-bottom: 30px;

    h2 {
      font-size: 28px;
    }
  }

  .auth-footer {
    margin-top: 44px;
  }
}

@media (max-width: 380px) {
  .auth-panel {
    padding-right: 18px;
    padding-left: 18px;
  }

  .captcha-row {
    grid-template-columns: minmax(0, 1fr) 104px;
  }
}
</style>
