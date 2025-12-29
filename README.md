# uMingle Ultimate Sniffer

A Chrome extension that detects and identifies peer IP addresses on uMingle by intercepting WebRTC connections and performing IP geolocation lookups.

## Features

- **Real-time Peer Detection**: Hooks into RTCPeerConnection to capture peer IP addresses instantly
- **IP Filtering**: Automatically filters out:
  - Local network addresses (10.x.x.x, 192.168.x.x, 127.x.x.x, 172.16-31.x.x, 169.254.x.x)
  - Cloudflare IPs (104.16-31.x.x, 172.64-71.x.x)
- **Geolocation Lookup**: Queries ipwhois.app API to get location and ISP information for detected peers
- **Console Logging**: Displays formatted peer information directly in the browser console
- **Deduplication**: Prevents duplicate IP logging

## How It Works

The extension uses a multi-layer architecture to intercept and process WebRTC peer IPs:

### 1. **Content Script** (`content.js` - MAIN world)
- Directly hooks into `RTCPeerConnection` constructor
- Monitors ICE candidates and stats for peer IP addresses
- Filters out local and Cloudflare IPs
- Dispatches `NEW_PEER_IP` events with detected IPs

### 2. **Bridge Script** (`bridge.js` - ISOLATED world)
- Listens for `NEW_PEER_IP` custom events from the content script
- Communicates with the background service worker via `chrome.runtime.sendMessage()`
- Requests IP geolocation information

### 3. **Background Service Worker** (`background.js`)
- Receives IP lookup requests
- Queries ipwhois.app API
- Returns geolocation data (city, country, ISP)
- Supports both internal and external message listeners

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the extension directory
6. The extension is now active on `https://umingle.com/*`

## Detected Information

For each peer detected, the console displays:
- **IP**: The peer's public IP address
- **Location**: City and country information
- **ISP**: Internet Service Provider information

### Sample Console Output
```
[PEER DETECTED]
┌─────────────┬──────────────────────┐
│ IP          │ 203.0.113.42         │
│ Location    │ San Francisco, United States │
│ ISP         │ Example ISP          │
└─────────────┴──────────────────────┘
```

## Permissions

- **scripting**: Required to inject content scripts
- **host_permissions**: 
  - `https://ipwhois.app/*` - For IP geolocation API
  - `https://umingle.com/*` - Target website

## Technical Details

### IP Detection Methods
1. **ICE Candidate Parsing**: Extracts IPs from WebRTC ICE candidates
2. **Stats Polling**: Queries PeerConnection stats every 500ms for remote candidate addresses

### Performance Considerations
- High-speed stats polling every 500ms for responsive detection
- IP deduplication using a Set to prevent redundant API calls
- Cloudflare IP filtering to reduce noise

## API Reference

### ipwhois.app API Response
```json
{
  "success": true,
  "type": "IPv4",
  "continent": "North America",
  "continent_code": "NA",
  "country": "United States",
  "country_code": "US",
  "region": "California",
  "city": "San Francisco",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "isp": "Example ISP",
  "org": "Example Org",
  "timezone": "America/Los_Angeles",
  "currency": "USD"
}
```

## Disclaimer

This extension is provided for educational and informational purposes. Users are responsible for complying with all applicable laws and regulations regarding data collection and privacy. Always ensure you have proper consent before collecting or monitoring peer information.

## Version

**v3.0** - Manifest V3 compatible Chrome extension

## License

Use at your own discretion.
