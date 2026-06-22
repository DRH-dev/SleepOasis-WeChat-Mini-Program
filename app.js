// app.js - 小程序入口（支持云开发跨设备同步）
const storageUtil = require('./utils/storage.js');

App({
  globalData: {
    openId: '',
    userInfo: null,
    cloudReady: false,
    useCloud: storageUtil.USE_CLOUD,
    PLANT_LIMIT: 30,
    GROWTH_LIMIT: 8,
    WATER_THRESHOLD: 7,
    CLOUD_ENV_ID: '' // ← 开通云开发后把"环境 ID"填在这里
  },

  onLaunch() {
    // —— 本地存储身份（简化：固定 key）——
    let openId = wx.getStorageSync('openId');
    if (!openId) {
      openId = 'user_local';
      wx.setStorageSync('openId', openId);
    }
    this.globalData.openId = openId;

    // —— 云开发初始化 ——
    // 让电脑和手机的植物数据同步
    if (wx.cloud && storageUtil.USE_CLOUD) {
      try {
        if (this.globalData.CLOUD_ENV_ID) {
          wx.cloud.init({
            env: this.globalData.CLOUD_ENV_ID,
            traceUser: true
          });
        } else {
          // 没填环境 ID 时，用默认环境（用户在开发者工具开通云开发后会自动配置）
          wx.cloud.init({ traceUser: true });
        }
        this.globalData.cloudReady = true;
      } catch (e) {
        console.warn('[App] cloud init failed, fallback to local-only:', e);
        this.globalData.cloudReady = false;
      }
    }

    // —— 启动时从云端拉取数据合并到本地 ——
    if (this.globalData.cloudReady) {
      storageUtil.syncFromCloudToLocal();
    }
  },

  onShow() {
    if (!this.globalData.openId) {
      const openId = wx.getStorageSync('openId');
      if (openId) this.globalData.openId = openId;
    }
    // 每次回到前台时，同步一次云端数据
    // 保证电脑和手机数据一致
    if (this.globalData.cloudReady && storageUtil.syncFromCloudToLocal) {
      storageUtil.syncFromCloudToLocal();
    }
  }
});
