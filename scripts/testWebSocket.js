/**
 * WebSocket Connection Test Script (Node.js version)
 * 
 * Run this script to test WebSocket connectivity
 * Usage: node scripts/testWebSocket.js [token]
 *        or: node scripts/testWebSocket.js
 */

const WebSocket = require('ws');
const readline = require('readline');

// Get token from command line args
const args = process.argv.slice(2);
let testToken = args[0] || process.env.TEST_TOKEN || '';

// If no token provided, prompt for it
if (!testToken) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('Enter your JWT token: ', (token) => {
    testToken = token.trim();
    rl.close();
    startTest(testToken);
  });
} else {
  startTest(testToken);
}

function startTest(testToken) {
  // Clean and validate token
  const cleanToken = testToken.trim().replace(/\s+/g, '');
  const jwtParts = cleanToken.split('.');

  console.log('🧪 WebSocket Connection Test');
  console.log('============================');
  console.log('🔐 Token length:', cleanToken.length);
  console.log('🔐 Token parts:', jwtParts.length);
  console.log('🔐 Token preview:', cleanToken.substring(0, 20) + '...' + cleanToken.substring(cleanToken.length - 20));

  if (jwtParts.length !== 3) {
    console.error('❌ Invalid JWT format - should have 3 parts');
    process.exit(1);
  }

  // Construct WebSocket URL
  const url = `wss://api.kudicall.com/v1/ws?token=${cleanToken}`;
  console.log('🔗 Connecting to:', url.replace(cleanToken, '[TOKEN_HIDDEN]'));
  console.log('');

  // Create WebSocket connection
  let ws;
  let connected = false;
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 3;

  function connect() {
    try {
      console.log('🔌 Creating WebSocket connection...');
      ws = new WebSocket(url);

      ws.on('open', () => {
        connected = true;
        reconnectAttempts = 0;
        console.log('✅ WebSocket connected successfully!');
        console.log('');
        
        // Send a test message after 1 second
        setTimeout(() => {
          if (ws.readyState === WebSocket.OPEN) {
            console.log('📤 Sending test message...');
            try {
              const testMessage = JSON.stringify({ type: 'ping', timestamp: Date.now() });
              ws.send(testMessage);
              console.log('✅ Test message sent:', testMessage);
            } catch (error) {
              console.error('❌ Failed to send test message:', error);
            }
          }
        }, 1000);
      });

      ws.on('message', (data) => {
        console.log('');
        console.log('📩 Message received from server:');
        try {
          const message = JSON.parse(data.toString());
          console.log(JSON.stringify(message, null, 2));
        } catch (error) {
          console.log('📩 Raw message:', data.toString());
        }
        console.log('');
      });

      ws.on('error', (error) => {
        console.error('❌ WebSocket error:');
        console.error('   Error object:', error);
        if (error.message) {
          console.error('   Error message:', error.message);
        }
        if (error.code) {
          console.error('   Error code:', error.code);
        }
      });

      ws.on('close', (code, reason) => {
        connected = false;
        const reasonStr = reason ? reason.toString() : 'No reason provided';
        
        console.log('');
        console.log('🔒 WebSocket closed');
        console.log('   Close code:', code);
        console.log('   Close reason:', reasonStr);
        console.log('');
        
        // Interpret close codes
        const closeCodeMessages = {
          1000: 'Normal closure',
          1001: 'Going away',
          1006: 'Abnormal closure - Connection failed before handshake completed',
          1008: 'Policy violation - Token rejected or invalid',
          1011: 'Server error',
          4000: 'Custom: Authentication failed',
          4001: 'Custom: Token expired',
        };
        
        if (closeCodeMessages[code]) {
          console.error('❌ ' + closeCodeMessages[code]);
          console.log('');
          
          if (code === 1008 || code === 4000 || code === 4001) {
            console.error('💡 This appears to be an authentication error.');
            console.error('💡 Please check:');
            console.error('   1. Token is valid and not expired');
            console.error('   2. Token format is correct');
            console.error('   3. Server accepts the token format');
            console.log('');
          }
        }
        
        // Attempt reconnection for non-auth errors
        if (code !== 1000 && code !== 1008 && code !== 4000 && code !== 4001 && reconnectAttempts < maxReconnectAttempts) {
          reconnectAttempts++;
          const delay = 2000 * reconnectAttempts; // Exponential backoff
          console.log(`🔄 Attempting reconnection ${reconnectAttempts}/${maxReconnectAttempts} in ${delay}ms...`);
          setTimeout(() => {
            connect();
          }, delay);
        } else if (reconnectAttempts >= maxReconnectAttempts) {
          console.error('❌ Max reconnection attempts reached');
          process.exit(1);
        } else {
          process.exit(code === 1000 ? 0 : 1);
        }
      });

      // Set timeout for connection
      setTimeout(() => {
        if (!connected && ws.readyState !== WebSocket.OPEN) {
          console.error('❌ Connection timeout - server did not respond in 10 seconds');
          if (ws) {
            ws.close();
          }
          process.exit(1);
        }
      }, 10000);

    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
      process.exit(1);
    }
  }

  // Start connection
  connect();

  // Keep process alive
  process.on('SIGINT', () => {
    console.log('');
    console.log('🛑 Closing WebSocket connection...');
    if (ws) {
      ws.close(1000, 'Client disconnect');
    }
    process.exit(0);
  });
}




























