class MeetAutoAdmit {
  constructor() {
    this.isEnabled = true;
    this.admitDelay = 1000;
    this.whitelistDomains = [];
    this.blacklistNames = [];
    this.observer = null;
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.startObserving();
    this.addUI();
  }

  async loadSettings() {
    const result = await chrome.storage.sync.get({
      enabled: true,
      admitDelay: 1000,
      whitelistDomains: [],
      blacklistNames: []
    });
    
    this.isEnabled = result.enabled;
    this.admitDelay = result.admitDelay;
    this.whitelistDomains = result.whitelistDomains;
    this.blacklistNames = result.blacklistNames;
  }

  startObserving() {
    this.observer = new MutationObserver((mutations) => {
      if (!this.isEnabled) return;
      
      mutations.forEach(() => {
        this.checkForWaitingParticipants();
      });
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setInterval(() => {
      if (this.isEnabled) {
        this.checkForWaitingParticipants();
      }
    }, 2000);
  }

  checkForWaitingParticipants() {
    const admitButtons = document.querySelectorAll('[data-tooltip*="Admit"], [aria-label*="Admit"], button[jsname*="admit" i]');
    const knockingDialog = document.querySelector('[data-promo-anchor-id="meet_messaging_knocking"]');
    
    if (knockingDialog || admitButtons.length > 0) {
      setTimeout(() => {
        this.admitParticipants();
      }, this.admitDelay);
    }
  }

  admitParticipants() {
    const admitAllButton = document.querySelector('button[jsname="r8qRAd"]');
    if (admitAllButton) {
      admitAllButton.click();
      console.log('Auto-admitted all participants');
      return;
    }

    const admitButtons = document.querySelectorAll('[data-tooltip*="Admit"], [aria-label*="Admit"]');
    admitButtons.forEach(button => {
      if (this.shouldAdmitParticipant(button)) {
        button.click();
        console.log('Auto-admitted participant');
      }
    });
  }

  shouldAdmitParticipant(button) {
    const participantElement = button.closest('[role="listitem"]');
    if (!participantElement) return true;

    const nameElement = participantElement.querySelector('[data-self-name], [jsname="YQoJzd"]');
    if (!nameElement) return true;

    const participantName = nameElement.textContent.trim();
    const participantEmail = this.extractEmailFromName(participantName);

    if (this.blacklistNames.some(name => 
      participantName.toLowerCase().includes(name.toLowerCase()))) {
      return false;
    }

    if (this.whitelistDomains.length > 0) {
      return this.whitelistDomains.some(domain => 
        participantEmail && participantEmail.endsWith(domain));
    }

    return true;
  }

  extractEmailFromName(name) {
    const emailMatch = name.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    return emailMatch ? emailMatch[0] : null;
  }

  addUI() {
    if (document.getElementById('auto-admit-toggle')) return;

    const controlsContainer = document.querySelector('[data-allocation-index="3"]') || 
                            document.querySelector('.VfPpkd-Bz112c-LgbsSe') ||
                            document.querySelector('[role="toolbar"]');
    
    if (!controlsContainer) {
      setTimeout(() => this.addUI(), 1000);
      return;
    }

    const toggleButton = document.createElement('button');
    toggleButton.id = 'auto-admit-toggle';
    toggleButton.innerHTML = `
      <span class="auto-admit-icon">${this.isEnabled ? '🟢' : '🔴'}</span>
      <span class="auto-admit-text">${this.isEnabled ? 'Auto-Admit ON' : 'Auto-Admit OFF'}</span>
    `;
    toggleButton.style.cssText = `
      background: ${this.isEnabled ? '#34a853' : '#ea4335'};
      color: white;
      border: none;
      border-radius: 4px;
      padding: 8px 12px;
      margin: 0 4px;
      cursor: pointer;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
    `;

    toggleButton.addEventListener('click', () => {
      this.toggleAutoAdmit();
    });

    controlsContainer.appendChild(toggleButton);
  }

  async toggleAutoAdmit() {
    this.isEnabled = !this.isEnabled;
    await chrome.storage.sync.set({ enabled: this.isEnabled });
    
    const button = document.getElementById('auto-admit-toggle');
    if (button) {
      button.innerHTML = `
        <span class="auto-admit-icon">${this.isEnabled ? '🟢' : '🔴'}</span>
        <span class="auto-admit-text">${this.isEnabled ? 'Auto-Admit ON' : 'Auto-Admit OFF'}</span>
      `;
      button.style.background = this.isEnabled ? '#34a853' : '#ea4335';
    }
  }
}

if (window.location.hostname === 'meet.google.com') {
  const autoAdmit = new MeetAutoAdmit();
  
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      autoAdmit.isEnabled = changes.enabled.newValue;
    }
    if (changes.admitDelay) {
      autoAdmit.admitDelay = changes.admitDelay.newValue;
    }
    if (changes.whitelistDomains) {
      autoAdmit.whitelistDomains = changes.whitelistDomains.newValue;
    }
    if (changes.blacklistNames) {
      autoAdmit.blacklistNames = changes.blacklistNames.newValue;
    }
  });
}