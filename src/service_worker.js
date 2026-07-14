// 点击图标自动打开侧边栏（优先用 setPanelBehavior，兼容 Chrome/Edge）
try {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
} catch (e) {
  chrome.action.onClicked.addListener(function(tab) {
    chrome.sidePanel.open({ windowId: tab.windowId });
  });
}

// 监听新标签页创建：功能开启时重定向到自定义页面
chrome.tabs.onCreated.addListener(function(tab) {
  var url = tab.pendingUrl || tab.url || '';
  if (url === 'chrome://newtab/' || url === 'edge://newtab/') {
    chrome.storage.local.get(['otp_newtab_enabled'], function(result) {
      if (result.otp_newtab_enabled) {
        chrome.tabs.update(tab.id, { url: chrome.runtime.getURL('newtab.html') });
      }
    });
  }
});

chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  if (message.type === "BACKGROUND_OPEN_TABS") {
    if (message.urls && message.urls.length > 0) {
      message.urls.forEach(function(url) {
        chrome.tabs.create({ url: url, active: false });
      });
    }
    sendResponse({ success: true });
    return;
  }
  if (message.type === "REFRESH_TAB_CACHE") {
    if (message.data) {
      chrome.storage.local.set({ otp_tab_cache: message.data });
    }
    sendResponse({ success: true });
    return;
  }
  if (message.type === "GET_ALL_TABS") {
    chrome.tabs.query({ currentWindow: true }, function(tabs) {
      sendResponse({ tabs: tabs });
    });
    return true;
  }
  if (message.type === "RESTORE_NATIVE_NEWTABS") {
    chrome.tabs.query({ url: chrome.runtime.getURL('newtab.html') }, function(tabs) {
      var nativeUrl = navigator.userAgent.indexOf('Edg/') !== -1 ? 'edge://newtab' : 'chrome://newtab';
      tabs.forEach(function(tab) {
        chrome.tabs.update(tab.id, { url: nativeUrl });
      });
    });
    sendResponse({ success: true });
    return;
  }
  sendResponse({ success: false });
});
