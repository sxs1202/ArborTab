<template>
  <div class="otp-login">
    <div class="otp-login-card">
      <div class="otp-login-header">
        <img src="../../../assets/logo.png" class="otp-login-logo"/>
        <h2>{{ isLogin ? '登录' : '注册' }}</h2>
        <p>可以使用IHome(原BdTab)账户直接登录</p>
      </div>
      <div class="otp-login-form">
        <div class="otp-login-field">
          <div class="otp-login-field-icon">
            <i class="el-icon-user-solid"></i>
          </div>
          <input placeholder="邮箱" v-model="login.email"/>
        </div>
        <div class="otp-login-field">
          <div class="otp-login-field-icon">
            <i class="el-icon-key"></i>
          </div>
          <input placeholder="密码" type="password" v-model="login.password"/>
        </div>
        <div class="otp-login-field" v-if="!isLogin">
          <div class="otp-login-field-icon">
            <i class="el-icon-odometer"></i>
          </div>
          <input placeholder="验证码" v-model="login.code"/>
          <div class="otp-login-code-btn" v-if="isSendCode" @click="sendEmailCode">发送</div>
          <div class="otp-login-code-btn otp-login-code-disabled" v-if="!isSendCode">{{ countdown }}s</div>
        </div>
      </div>
      <div class="otp-login-actions">
        <div class="otp-login-switch">
          <span v-if="!isLogin" @click="isLogin=true">已有账号？去登录</span>
          <span v-if="isLogin" @click="isLogin=false">注册 / 忘记密码</span>
        </div>
        <button class="otp-login-submit" @click="isLoginTip">
          <i class="el-icon-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import {
  CACHE_TABS_GROUP, getStorage,
  setStorage,
  setUserInfo
} from '../../../libs/Storage';
import { login, registered, sendCaptcha } from '../../../api/UserApi';
import { dateFormatStr, isEmpty, toast } from '../../../libs/util';
import EventBus from '@/libs/EventBus';
import { getTabsApi } from '@/api/OtherApi';

export default {
  name: 'Login',
  data () {
    return {
      isLoading: false,
      isLogin: true,
      isSendCode: true,
      countdown: 60,
      login: {
        email: null,
        code: null,
        password: null
      }
    };
  },
  methods: {
    isLoginTip () {
      if (isEmpty(this.login.email)) {
        return toast('请输入邮箱！');
      }
      if (isEmpty(this.login.password)) {
        return toast('请输入密码！');
      }
      let tabs = getStorage('cache_tabs_group');
      let s = getStorage('collect_tabs');
      if (!isEmpty(tabs) || !isEmpty(s)) {
        this.$confirm('当前本地有未同步的数据，登录（注册）后将被云端数据覆盖，建议导出备份后再重新操作', '登录/注册提示', {
          confirmButtonText: '取消操作',
          cancelButtonText: '确认—并覆盖数据',
          type: 'warning'
        }).then(() => {
        }).catch(() => {
          this.loginOrRegistered();
        });
      } else {
        this.loginOrRegistered();
      }
    },
    loginOrRegistered () {
      localStorage.clear();
      let loginInfo = this.login;
      if (isEmpty(loginInfo.password)) {
        return;
      }
      this.isLoading = true;
      if (this.isLogin) {
        login(loginInfo).then((res) => {
          toast('登录成功', 'success');
          this.isLoading = false;
          let ui = res.data.data;
          ui.createTime = dateFormatStr(new Date(ui.createTime), 'yyyy-MM-dd');
          setUserInfo(ui);
          this.$emit('loginSuccess', ui);
          EventBus.$emit('loginSuccess');
          this.initTabs();
        }).catch((e) => {
          this.isLoading = false;
        });
      } else {
        if (isEmpty(loginInfo.code)) {
          return;
        }
        registered(loginInfo).then((res) => {
          toast('恭喜您' + res.data.message, 'success');
          this.isLogin = true;
          this.isLoading = false;
        }).catch((e) => {
          toast(e.data.message, 'error');
          this.isLoading = false;
        });
      }
      setTimeout(() => {
        this.isLoading = false;
      }, 2000);
    },

    initTabs () {
      getTabsApi().then((res) => {
        let _res = res.data.data;
        if (isEmpty(_res)) {
          return;
        }
        setStorage(CACHE_TABS_GROUP, JSON.stringify(_res));
      });
    },

    sendEmailCode () {
      if (isEmpty(this.login.email)) {
        return;
      }
      this.isSendCode = false;
      this.countdown = 60;
      setTimeout(() => {
        this.isSendCode = true;
      }, 1000 * 60);
      this.countDown();
      sendCaptcha({ account: this.login.email }).then((res) => {
      });
    },
    countDown () {
      let interval = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(interval);
        }
      }, 1000);
    }
  }
};
</script>

<style lang="less" scoped>
.otp-login {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 56px);
  background: var(--otp-bg);
  padding: 40px 20px;

  .otp-login-card {
    width: 100%;
    max-width: 400px;
    background: var(--otp-bg-white);
    border-radius: var(--otp-radius-xl);
    box-shadow: var(--otp-shadow-md);
    padding: 48px 36px;
  }

  .otp-login-header {
    text-align: center;
    margin-bottom: 36px;

    .otp-login-logo {
      width: 56px;
      height: 56px;
      border-radius: var(--otp-radius-lg);
      margin-bottom: 16px;
    }

    h2 {
      font-size: 22px;
      font-weight: 700;
      color: var(--otp-text-primary);
      margin: 0 0 8px;
    }

    p {
      font-size: 13px;
      color: var(--otp-text-tertiary);
      margin: 0;
    }
  }

  .otp-login-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 24px;
  }

  .otp-login-field {
    display: flex;
    align-items: center;
    height: 44px;
    border: 1px solid var(--otp-border);
    border-radius: var(--otp-radius);
    padding: 0 14px;
    transition: all var(--otp-transition);

    &:focus-within {
      border-color: var(--otp-primary);
      box-shadow: 0 0 0 3px rgba(79, 107, 246, 0.1);
    }

    .otp-login-field-icon {
      display: flex;
      align-items: center;
      margin-right: 10px;
      color: var(--otp-text-tertiary);
      font-size: 16px;
    }

    > input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      font-size: 14px;
      color: var(--otp-text-primary);
      height: 100%;

      &::placeholder {
        color: var(--otp-text-tertiary);
        font-size: 13px;
      }
    }

    .otp-login-code-btn {
      font-size: 13px;
      color: var(--otp-primary);
      cursor: pointer;
      font-weight: 500;
      white-space: nowrap;
      padding: 4px 8px;
      border-radius: var(--otp-radius-sm);
      transition: all var(--otp-transition);

      &:hover {
        background: var(--otp-primary-bg);
      }

      &-disabled {
        color: var(--otp-text-tertiary);
        cursor: default;

        &:hover {
          background: transparent;
        }
      }
    }
  }

  .otp-login-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .otp-login-switch {
      font-size: 13px;
      color: var(--otp-primary);
      cursor: pointer;
      transition: opacity var(--otp-transition);

      &:hover {
        opacity: 0.7;
      }
    }

    .otp-login-submit {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--otp-primary);
      color: white;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      transition: all var(--otp-transition);
      box-shadow: 0 2px 8px rgba(79, 107, 246, 0.3);

      &:hover {
        background: var(--otp-primary-light);
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(79, 107, 246, 0.4);
      }
    }
  }
}
</style>
