class StorageManager {
  static async get(keys) {
    return new Promise((resolve) => {
      chrome.storage.sync.get(keys, resolve);
    });
  }

  static async set(data) {
    return new Promise((resolve) => {
      chrome.storage.sync.set(data, resolve);
    });
  }

  static async getDefaults() {
    return {
      enabled: true,
      admitDelay: 1000,
      whitelistDomains: [],
      blacklistNames: [],
      autoAdmitCount: 0,
      lastAdmitTime: null,
      showNotifications: true
    };
  }

  static async getSettings() {
    const defaults = await this.getDefaults();
    return await this.get(defaults);
  }

  static async updateSettings(newSettings) {
    const currentSettings = await this.getSettings();
    const updatedSettings = { ...currentSettings, ...newSettings };
    await this.set(updatedSettings);
    return updatedSettings;
  }

  static async incrementAdmitCount() {
    const settings = await this.getSettings();
    await this.set({
      autoAdmitCount: settings.autoAdmitCount + 1,
      lastAdmitTime: new Date().toISOString()
    });
  }

  static async resetStats() {
    await this.set({
      autoAdmitCount: 0,
      lastAdmitTime: null
    });
  }

  static onChanged(callback) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync') {
        callback(changes);
      }
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
}

if (typeof window !== 'undefined') {
  window.StorageManager = StorageManager;
}