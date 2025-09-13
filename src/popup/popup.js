class PopupManager {
  constructor() {
    this.elements = {};
    this.init();
  }

  init() {
    this.cacheElements();
    this.attachEventListeners();
    this.loadSettings();
  }

  cacheElements() {
    this.elements = {
      enableToggle: document.getElementById("enableToggle"),
      admitDelay: document.getElementById("admitDelay"),
      whitelistDomains: document.getElementById("whitelistDomains"),
      blacklistNames: document.getElementById("blacklistNames"),
      saveSettings: document.getElementById("saveSettings"),
      resetSettings: document.getElementById("resetSettings"),
      helpLink: document.getElementById("helpLink"),
      reportIssue: document.getElementById("reportIssue"),
      startInstantMeeting: document.getElementById("startInstantMeeting"),
    };
  }

  attachEventListeners() {
    this.elements.enableToggle.addEventListener("change", () => {
      this.toggleAutoAdmit();
    });

    this.elements.saveSettings.addEventListener("click", () => {
      this.saveSettings();
    });

    this.elements.resetSettings.addEventListener("click", () => {
      this.resetSettings();
    });

    this.elements.helpLink.addEventListener("click", (e) => {
      e.preventDefault();
      this.showHelp();
    });

    this.elements.reportIssue.addEventListener("click", (e) => {
      e.preventDefault();
      this.reportIssue();
    });

    this.elements.startInstantMeeting.addEventListener("click", () => {
      this.startInstantMeeting();
    });

    [
      this.elements.admitDelay,
      this.elements.whitelistDomains,
      this.elements.blacklistNames,
    ].forEach((element) => {
      element.addEventListener("input", () => {
        this.markUnsaved();
      });
    });
  }

  async loadSettings() {
    const settings = await chrome.storage.sync.get({
      enabled: true,
      admitDelay: 1000,
      whitelistDomains: [],
      blacklistNames: [],
    });

    this.elements.enableToggle.checked = settings.enabled;
    this.elements.admitDelay.value = settings.admitDelay;
    this.elements.whitelistDomains.value = settings.whitelistDomains.join("\n");
    this.elements.blacklistNames.value = settings.blacklistNames.join("\n");

    this.markSaved();
  }

  async toggleAutoAdmit() {
    const enabled = this.elements.enableToggle.checked;
    await chrome.storage.sync.set({ enabled });
    this.markUnsaved();
  }

  async saveSettings() {
    const settings = {
      enabled: this.elements.enableToggle.checked,
      admitDelay: parseInt(this.elements.admitDelay.value, 10),
      whitelistDomains: this.parseTextareaLines(
        this.elements.whitelistDomains.value
      ),
      blacklistNames: this.parseTextareaLines(
        this.elements.blacklistNames.value
      ),
    };

    if (settings.admitDelay < 100 || settings.admitDelay > 10000) {
      this.showError("Admit delay must be between 100 and 10000 milliseconds");
      return;
    }

    await chrome.storage.sync.set(settings);
    this.markSaved();
    this.showSuccess("Settings saved successfully!");
  }

  async resetSettings() {
    if (!confirm("Reset all settings to defaults?")) return;

    const defaultSettings = {
      enabled: true,
      admitDelay: 1000,
      whitelistDomains: [],
      blacklistNames: [],
    };

    await chrome.storage.sync.set(defaultSettings);
    await this.loadSettings();
    this.showSuccess("Settings reset to defaults");
  }

  parseTextareaLines(text) {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  }

  markUnsaved() {
    this.elements.saveSettings.style.background = "#f57c00";
    this.elements.saveSettings.textContent = "Save Changes";
  }

  markSaved() {
    this.elements.saveSettings.style.background = "#1a73e8";
    this.elements.saveSettings.textContent = "Save Settings";
  }

  showSuccess(message) {
    this.showToast(message, "success");
  }

  showError(message) {
    this.showToast(message, "error");
  }

  showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      padding: 12px 16px;
      background: ${type === "success" ? "#34a853" : "#ea4335"};
      color: white;
      border-radius: 4px;
      font-size: 14px;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "slideOut 0.3s ease forwards";
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
  }

  showHelp() {
    const helpContent = `
Meet Auto Admit Extension Help:

🟢 Auto-Admit: Automatically admits waiting participants
🔴 Manual Mode: Requires manual admission

Settings:
• Admit Delay: Time to wait before auto-admitting (100-10000ms)
• Whitelist Domains: Only admit participants from these domains
• Blacklist Names: Block participants containing these keywords

Quick Toggle: Click the extension icon or use the in-meeting toggle button

The extension works only on meet.google.com pages.
    `;

    alert(helpContent.trim());
  }

  reportIssue() {
    const issueUrl = "https://github.com/quangvo09/meet-auto-admit-ext/issues";
    chrome.tabs.create({ url: issueUrl });
  }

  async startInstantMeeting() {
    try {
      this.elements.startInstantMeeting.disabled = true;
      this.elements.startInstantMeeting.textContent = "⏳ Starting...";

      const response = await fetch("https://meet.google.com/new", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "cors",
      });

      if (response.ok) {
        const url = response.url;
        this.currentMeetingLink = url;

        await navigator.clipboard.writeText(url);
        chrome.tabs.create({ url });

        this.showSuccess("Meeting started! Link copied to clipboard.");
      } else {
        const meetingUrl = "https://meet.google.com/new";
        chrome.tabs.create({ url: meetingUrl });
        this.showSuccess("Meeting page opened. Copy link manually when ready.");
      }
    } catch (error) {
      const meetingUrl = "https://meet.google.com/new";
      chrome.tabs.create({ url: meetingUrl });
      this.showSuccess("Meeting page opened. Copy link manually when ready.");
    } finally {
      this.elements.startInstantMeeting.disabled = false;
      this.elements.startInstantMeeting.textContent = "Start Meeting";
    }
  }
}

const addCSS = () => {
  const css = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
};

document.addEventListener("DOMContentLoaded", () => {
  addCSS();
  new PopupManager();
});
