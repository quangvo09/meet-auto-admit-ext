chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({
    enabled: true,
    admitDelay: 1000,
    whitelistDomains: [],
    blacklistNames: []
  });
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.url.includes('meet.google.com')) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: toggleAutoAdmit
    });
  }
});

function toggleAutoAdmit() {
  chrome.storage.sync.get(['enabled'], (result) => {
    const newState = !result.enabled;
    chrome.storage.sync.set({ enabled: newState });
  });
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('meet.google.com')) {
    chrome.storage.sync.get(['enabled'], (result) => {
      chrome.action.setBadgeText({
        tabId: tabId,
        text: result.enabled ? 'ON' : 'OFF'
      });
      chrome.action.setBadgeBackgroundColor({
        tabId: tabId,
        color: result.enabled ? '#34a853' : '#ea4335'
      });
    });
  }
});

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes.enabled) {
    chrome.tabs.query({ url: '*://meet.google.com/*' }, (tabs) => {
      tabs.forEach(tab => {
        chrome.action.setBadgeText({
          tabId: tab.id,
          text: changes.enabled.newValue ? 'ON' : 'OFF'
        });
        chrome.action.setBadgeBackgroundColor({
          tabId: tab.id,
          color: changes.enabled.newValue ? '#34a853' : '#ea4335'
        });
      });
    });
  }
});