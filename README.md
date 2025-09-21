# Meet Auto Admit Extension

A Chrome extension that automatically admits participants to Google Meet meetings.

## Features

- 🟢 **Auto-Admit**: Automatically admit waiting participants
- ⚙️ **Smart Rules**: Domain whitelist and name blacklist filtering
- 🔄 **Toggle Control**: Easy on/off toggle in meeting interface
- ⏱️ **Customizable Delay**: Configurable admit delay (100-10000ms)
- 📊 **Statistics**: Track auto-admit count and history
- 🎨 **Clean UI**: Modern popup interface for settings

## Screenshots

<img width="400" height="682" alt="image" src="https://github.com/user-attachments/assets/7ddc8dbb-35ae-417a-8c55-3e24faa3e4f3" />

## Installation

### Manual Installation (Developer Mode)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/quangvo09/meet-auto-admit-ext.git
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" (toggle in top-right corner)

4. Click "Load unpacked" and select the extension folder

5. The extension should now appear in your extensions list

## Usage

### Basic Usage

1. **Join a Google Meet**: The extension activates automatically on `meet.google.com`
2. **Toggle Auto-Admit**: Click the green/red button in the meeting controls or use the extension popup
3. **Configure Settings**: Click the extension icon to access advanced settings

### Settings

- **Enable Auto Admit**: Master toggle for the extension
- **Admit Delay**: Time to wait before auto-admitting (default: 1000ms)
- **Whitelist Domains**: Only admit participants from specific domains (e.g., `company.com`)
- **Blacklist Names**: Block participants containing certain keywords

### Status Indicators

- 🟢 **Green**: Auto-admit enabled and active
- 🔴 **Red**: Auto-admit disabled
- **Badge**: Shows "ON"/"OFF" status on extension icon

## How It Works

The extension uses:
- **Content Scripts**: Inject functionality into Google Meet pages
- **MutationObserver**: Monitor DOM changes for new participants
- **Chrome Storage API**: Persist user settings
- **Background Service Worker**: Handle extension lifecycle events

## File Structure

```
meet-auto-admit-ext/
├── manifest.json              # Extension configuration
├── src/
│   ├── content/
│   │   └── meet-injector.js   # Main auto-admit logic
│   ├── background/
│   │   └── service-worker.js  # Background processes
│   ├── popup/
│   │   ├── popup.html         # Settings interface
│   │   ├── popup.css          # UI styling
│   │   └── popup.js           # Popup functionality
│   └── utils/
│       ├── dom-helpers.js     # DOM manipulation utilities
│       └── storage.js         # Storage management
├── icons/                     # Extension icons (16, 32, 48, 128px)
├── package.json
└── README.md
```

## Development

### Prerequisites
- Google Chrome browser
- Basic knowledge of JavaScript and Chrome Extension APIs

### Development Setup

1. Clone the repository
2. Make your changes
3. Load the extension in Developer Mode (see Installation)
4. Test on `meet.google.com`

### Building
```bash
npm run package
```
This creates a `meet-auto-admit-ext.zip` file ready for distribution.

### Testing
- Test with various Google Meet scenarios
- Verify settings persistence
- Check auto-admit functionality with different participant types

## Permissions

The extension requires these permissions:
- `activeTab`: Access the current Google Meet tab
- `storage`: Save user preferences
- `host_permissions`: Access to `meet.google.com`

## Privacy

- **No Data Collection**: The extension doesn't collect or transmit personal data
- **Local Storage Only**: All settings stored locally on your device
- **Open Source**: Full source code available for inspection

## Browser Compatibility

- ✅ Chrome (Manifest V3)
- ❓ Edge (should work but untested)
- ❌ Firefox (different extension API)
- ❌ Safari (different extension system)

## Troubleshooting

### Extension Not Working
1. Ensure you're on `meet.google.com`
2. Check if extension is enabled in `chrome://extensions/`
3. Refresh the Google Meet page
4. Check browser console for errors

### Auto-Admit Not Triggering
1. Verify extension is enabled (green toggle)
2. Check admit delay settings (might be too high)
3. Ensure participants are in waiting room
4. Check whitelist/blacklist settings

### Settings Not Saving
1. Check Chrome storage permissions
2. Try resetting settings to defaults
3. Reinstall the extension if needed

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- **Issues**: Report bugs on [GitHub Issues](https://github.com/quangvo09/meet-auto-admit-ext/issues)
- **Feature Requests**: Submit via GitHub Issues with enhancement label

## Changelog

### v1.0.0
- Initial release
- Basic auto-admit functionality
- Settings interface
- Domain whitelist/blacklist support
- In-meeting toggle controls

## Disclaimer

This extension is for productivity enhancement. Please:
- Respect meeting host preferences
- Follow your organization's meeting policies
- Use responsibly in professional settings
- Be aware of privacy implications when auto-admitting participants

---

Made with ❤️ for productive meetings
