<template>
  <div class="otp-profile">
    <login v-if="!isAuthorization" @loginSuccess="onLoginSuccess"></login>
    <div class="otp-profile-card" v-else>
      <div class="otp-profile-header">
        <img :src="userInfo.avatar" @click="isShowAvatars=!isShowAvatars" class="otp-profile-avatar"/>
        <div class="otp-profile-info">
          <div class="otp-profile-row"><span class="otp-profile-label">账户</span><span>{{ userInfo.email }}</span></div>
          <div class="otp-profile-row" v-if="userInfo.username"><span class="otp-profile-label">用户名</span><span>{{ userInfo.username }}</span></div>
          <div class="otp-profile-row" v-if="userInfo.signature"><span class="otp-profile-label">签名</span><span>{{ userInfo.signature }}</span></div>
          <div class="otp-profile-row" v-if="userInfo.createTime"><span class="otp-profile-label">注册时间</span><span>{{ userInfo.createTime }}</span></div>
        </div>
      </div>
      <div class="otp-profile-hint">点击头像可以更换头像</div>
      <div class="otp-profile-actions">
        <span class="otp-profile-logout" @click="logout">退出登录</span>
        <router-link to="/" class="otp-profile-back">返回首页</router-link>
      </div>
      <div class="otp-profile-avatars" v-if="isShowAvatars">
        <img v-for="(item,index) in emojis" :src="item" @click="settingUserAvatar('128',index)" :key="item"/>
        <img v-for="(item,index) in avatars" :src="item" @click="settingUserAvatar('avatars',index)" :key="item"/>
      </div>
      <div class="otp-profile-extensions" v-if="isAuthorization">
        <div class="otp-profile-ext-title">关联扩展</div>
        <div class="otp-profile-ext-links">
          <a target="_blank" href="https://www.miniits.com/note/open?id=1680232415038">IHome主页</a>
          <a target="_blank" href="https://www.miniits.com/note/open?id=bbdb2d1d-a906-4993-8522-637ef72b773f">IScroll</a>
          <a target="_blank" href="https://www.miniits.com/note/open?id=96cc4130-5475-45d9-b6a1-161ebde0322d">IHistory</a>
        </div>
      </div>
      <div class="otp-profile-pay" v-if="isAuthorization">
        <div class="otp-profile-pay-title">打赏作者</div>
        <div class="otp-profile-pay-images">
          <div class="otp-profile-pay-item">
            <img src="https://image.miniits.com/pay/alipay.png"/>
            <span>支付宝</span>
          </div>
          <div class="otp-profile-pay-item">
            <img src="https://image.miniits.com/pay/wechat_pay.png"/>
            <span>微信</span>
          </div>
          <div class="otp-profile-pay-item otp-profile-pay-mp">
            <img src="https://image.miniits.com/miniits_mp_browser_desktop.png"/>
            <span>公众号</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getUserInfo, isAuthorization, removeUserInfo, setUserInfo } from '../../../libs/Storage';
import { toast } from '@/libs/util';
import Login from './Login.vue';
import { logout, settingUserAvatarApi } from '@/api/UserApi';

export default {
  components: {
    Login
  },
  name: 'Index',
  data () {
    return {
      isAuthorization: isAuthorization(),
      isShowAvatars: false,
      userInfo: {},
      avatars: [],
      emojis: []
    };
  },
  methods: {
    logout () {
      this.$confirm('确认退出？', '确认信息', {
        confirmButtonText: '退出',
        cancelButtonText: '取消',
        callback: (res) => {
          if ('confirm' === res) {
            removeUserInfo();
            toast('退出成功');
            this.isAuthorization = false;
            logout();
          }
        }
      });
    },
    onLoginSuccess (userInfo) {
      this.isAuthorization = isAuthorization();
      this.userInfo = userInfo;
    },
    settingUserAvatar (group, index) {
      let image = 'https://bdimage.miniits.com/emoji/' + group + '/' + (index + 1) + '.png';
      this.userInfo.avatar = image;
      settingUserAvatarApi(image).then((res) => {
        setUserInfo(this.userInfo);
      });
    },
    init () {
      this.userInfo = getUserInfo();
      for (let i = 1; i < 97; i++) {
        this.emojis.push('https://bdimage.miniits.com/emoji/128/' + i + '.png');
      }
      for (let i = 1; i < 79; i++) {
        this.avatars.push('https://bdimage.miniits.com/emoji/avatars/' + i + '.png');
      }
    }
  },
  mounted () {
    this.init();
  }
};
</script>

<style scoped lang="less">
.otp-profile {
  display: flex;
  justify-content: center;
  padding: 40px 20px;
  min-height: calc(100vh - 56px);
  background: var(--otp-bg);

  .otp-profile-card {
    width: 100%;
    max-width: 600px;
    background: var(--otp-bg-white);
    border-radius: var(--otp-radius-xl);
    box-shadow: var(--otp-shadow-md);
    padding: 36px;
  }

  .otp-profile-header {
    display: flex;
    align-items: flex-start;
    gap: 24px;
    margin-bottom: 12px;
  }

  .otp-profile-avatar {
    width: 72px;
    height: 72px;
    border-radius: var(--otp-radius-lg);
    cursor: pointer;
    border: 3px solid var(--otp-border-light);
    transition: all var(--otp-transition);
    flex-shrink: 0;

    &:hover {
      border-color: var(--otp-primary);
      transform: scale(1.05);
    }
  }

  .otp-profile-info {
    flex: 1;
  }

  .otp-profile-row {
    display: flex;
    padding: 6px 0;
    font-size: 13px;
    color: var(--otp-text-primary);
    border-bottom: 1px solid var(--otp-border-light);

    &:last-child {
      border-bottom: none;
    }
  }

  .otp-profile-label {
    color: var(--otp-text-tertiary);
    width: 70px;
    flex-shrink: 0;
    margin-right: 12px;
  }

  .otp-profile-hint {
    font-size: 12px;
    color: var(--otp-text-tertiary);
    margin-bottom: 20px;
  }

  .otp-profile-actions {
    display: flex;
    gap: 16px;
    margin-bottom: 24px;

    .otp-profile-logout {
      color: var(--otp-success);
      cursor: pointer;
      font-size: 13px;
      transition: opacity var(--otp-transition);

      &:hover {
        opacity: 0.7;
      }
    }

    .otp-profile-back {
      color: var(--otp-primary);
      cursor: pointer;
      font-size: 13px;
      text-decoration: none;
      transition: opacity var(--otp-transition);

      &:hover {
        opacity: 0.7;
      }
    }
  }

  .otp-profile-avatars {
    max-height: 300px;
    overflow-y: auto;
    margin-bottom: 24px;
    padding: 12px;
    background: var(--otp-bg);
    border-radius: var(--otp-radius);

    img {
      width: 44px;
      height: 44px;
      margin: 4px;
      cursor: pointer;
      border-radius: var(--otp-radius-sm);
      transition: all var(--otp-transition);

      &:hover {
        transform: scale(1.1);
        box-shadow: var(--otp-shadow-sm);
      }
    }
  }

  .otp-profile-extensions {
    margin-bottom: 24px;

    .otp-profile-ext-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--otp-text-primary);
      margin-bottom: 12px;
    }

    .otp-profile-ext-links {
      display: flex;
      gap: 16px;

      a {
        font-size: 13px;
        color: var(--otp-primary);
        text-decoration: none;
        padding: 6px 14px;
        background: var(--otp-primary-bg);
        border-radius: var(--otp-radius-sm);
        transition: all var(--otp-transition);

        &:hover {
          background: rgba(79, 107, 246, 0.15);
        }
      }
    }
  }

  .otp-profile-pay {
    .otp-profile-pay-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--otp-text-primary);
      margin-bottom: 12px;
    }

    .otp-profile-pay-images {
      display: flex;
      gap: 16px;
    }

    .otp-profile-pay-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      > img {
        width: 100px;
        height: 100px;
        border-radius: var(--otp-radius-sm);
        margin-bottom: 6px;
      }

      span {
        font-size: 12px;
        color: var(--otp-text-tertiary);
      }

      &.otp-profile-pay-mp > img {
        width: 100px;
        height: 100px;
      }
    }
  }
}
</style>
