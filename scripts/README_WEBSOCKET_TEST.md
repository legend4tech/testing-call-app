# WebSocket Connection Test Script

This script allows you to test WebSocket connectivity independently from your React Native app.

## Installation

First, install the required `ws` package for Node.js:

```bash
npm install ws --save-dev --legacy-peer-deps
```

Or with yarn:

```bash
yarn add ws --dev
```

**Note:** If you encounter peer dependency conflicts (like the `@react-native-masked-view/masked-view` conflict), use the `--legacy-peer-deps` flag. The `ws` package is a Node.js-only dependency and won't conflict with your React Native packages at runtime.

### Alternative: Install Globally

If you don't want to add it to your project dependencies, install it globally:

```bash
npm install -g ws
```

Then run the script normally - it will use the globally installed version.

## Usage

### Method 1: Using npm script
```bash
npm run test-websocket <your-jwt-token>
```

### Method 2: Direct execution
```bash
node scripts/testWebSocket.js <your-jwt-token>
```

### Method 3: With environment variable
```bash
TEST_TOKEN=<your-jwt-token> node scripts/testWebSocket.js
```

### Method 4: Interactive (will prompt for token)
```bash
node scripts/testWebSocket.js
```

## What it does

1. ✅ Validates JWT token format (must have 3 parts separated by dots)
2. ✅ Connects to `wss://api.kudicall.com/v1/ws`
3. ✅ Sends a test ping message
4. ✅ Logs all incoming messages
5. ✅ Provides detailed error information
6. ✅ Attempts auto-reconnection on connection failures
7. ✅ Interprets close codes and provides helpful error messages

## Exit Codes

- `0` - Normal closure
- `1` - Connection failed, authentication error, or max reconnection attempts reached

## Example Output

```
🧪 WebSocket Connection Test
============================
🔐 Token length: 215
🔐 Token parts: 3
🔐 Token preview: eyJ0eXAiOiJKV1QiLCJh...4zOHOL8TennH1rJlOZgc
🔗 Connecting to: wss://api.kudicall.com/v1/ws?token=[TOKEN_HIDDEN]

🔌 Creating WebSocket connection...
✅ WebSocket connected successfully!

📤 Sending test message...
✅ Test message sent: {"type":"ping","timestamp":1234567890}

📩 Message received from server:
{
  "type": "pong",
  "timestamp": 1234567890
}
```

## Troubleshooting

### Error: Cannot find module 'ws'
Install the package: `npm install ws --save-dev`

### Error: Token rejected (code 1008)
- Check if token is expired
- Verify token format is correct
- Ensure token hasn't been revoked

### Error: Connection timeout
- Check your internet connection
- Verify server is reachable
- Check if firewall is blocking WebSocket connections

