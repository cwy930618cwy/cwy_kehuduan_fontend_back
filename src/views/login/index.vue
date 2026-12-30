<template>
  <div class="login-container">
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form" @submit.native.prevent="handleSubmit">
      <div class="title-container">
        <h3 class="title">{{ registering ? '注册账号' : '账号登录' }}</h3>
      </div>

      <el-form-item prop="username">
        <span class="svg-container">
          <svg-icon icon-class="user" />
        </span>
        <el-input
          ref="username"
          v-model="loginForm.username"
          placeholder="请输入账号"
          aria-label="账号"
          name="username"
          autocomplete="username"
          :disabled="loading"
        />
      </el-form-item>

      <el-tooltip v-model="capsTooltip" content="大写锁定已开启" placement="right" manual>
        <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
          </span>
          <el-input
            ref="password"
            v-model="loginForm.password"
            :type="passwordType"
            placeholder="请输入密码"
            aria-label="密码"
            name="password"
            :autocomplete="registering ? 'new-password' : 'current-password'"
            :disabled="loading"
            @keyup.native="checkCapslock"
            @blur="capsTooltip = false"
          />
          <button type="button" class="show-pwd" :aria-label="passwordType === 'password' ? '显示密码' : '隐藏密码'" @click="showPwd">
            <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
          </button>
        </el-form-item>
      </el-tooltip>

      <el-button :loading="loading" type="primary" native-type="submit" class="submit-button">
        {{ registering ? '注册' : '登录' }}
      </el-button>
      <div class="tips">
        {{ registering ? '已有账号？' : '还没有账号？' }}
        <el-button type="text" :disabled="loading" @click="switchMode">
          {{ registering ? '返回登录' : '注册账号' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { register } from '@/api/user'
import { validUsername } from '@/utils/validate'

export default {
  name: 'Login',
  data() {
    const validateUsername = (rule, value, callback) => {
      callback(validUsername(value) ? undefined : new Error('请输入 1 至 64 个字符的账号'))
    }
    return {
      loginForm: { username: '', password: '' },
      loginRules: {
        username: [{ validator: validateUsername, trigger: 'blur' }],
        password: [{ required: true, whitespace: true, message: '请输入密码', trigger: 'blur' }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      registering: false
    }
  },
  mounted() {
    this.$refs.username.focus()
  },
  methods: {
    checkCapslock(e) {
      this.capsTooltip = e.getModifierState && e.getModifierState('CapsLock')
    },
    showPwd() {
      this.passwordType = this.passwordType === 'password' ? 'text' : 'password'
      this.$nextTick(() => this.$refs.password.focus())
    },
    switchMode() {
      this.registering = !this.registering
      this.loginForm.password = ''
      this.passwordType = 'password'
      this.$refs.loginForm.clearValidate()
      this.$nextTick(() => {
        const field = this.loginForm.username.trim() ? 'password' : 'username'
        this.$refs[field].focus()
      })
    },
    handleSubmit() {
      if (this.loading) return
      this.$refs.loginForm.validate(async valid => {
        if (!valid) return
        this.loading = true
        const { username, password } = this.loginForm
        const credentials = { username: username.trim(), password }
        try {
          if (this.registering) {
            await register(credentials)
            this.$message.success('注册成功，请输入密码登录')
            this.switchMode()
          } else {
            await this.$store.dispatch('user/login', credentials)
            const { redirect } = this.$route.query
            const internal = typeof redirect === 'string' && /^\/(?!\/)/.test(redirect)
            this.$router.replace(internal ? redirect : '/')
          }
        } catch (error) {
          this.$message.error(error.message)
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style lang="scss">
/* 修复input 背景不协调 和光标变色 */
/* Detail see https://github.com/PanJiaChen/vue-element-admin/pull/927 */

$bg:#283443;
$light_gray:#fff;
$cursor: #fff;

@supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
  .login-container .el-input input {
    color: $cursor;
  }
}

/* reset element-ui css */
.login-container {
  .el-input {
    display: inline-block;
    height: 47px;
    width: 85%;

    input {
      background: transparent;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 28px 12px 15px;
      color: $light_gray;
      height: 47px;
      caret-color: $cursor;

      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px $bg inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }
}
</style>

<style lang="scss" scoped>
$bg:#2d3a4b;
$dark_gray:#889aa4;
$light_gray:#eee;

.login-container {
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;

  .login-form {
    position: relative;
    width: 520px;
    max-width: 100%;
    padding: 160px 35px 0;
    margin: 0 auto;
    overflow: hidden;
  }

  .submit-button {
    width: 100%;
    margin-top: 4px;
  }

  .tips {
    font-size: 14px;
    color: $light_gray;
    margin-top: 10px;
    text-align: right;

    .el-button {
      color: #80c0ff;
    }
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
    }
  }

  .show-pwd {
    position: absolute;
    right: 6px;
    top: 0;
    height: 100%;
    padding: 0 8px;
    border: 0;
    background: transparent;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
  }
}
</style>
