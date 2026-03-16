// // src/services/tokenService.ts
// import { apiCall } from "@/helpers/utils/request";
// import { storeData } from "@/helpers/utils/storage";
// import { router } from "expo-router";
// import type { NativeEventSubscription } from "react-native";
// import { AppState, AppStateStatus } from "react-native";

// export class TokenService {
//   private static instance: TokenService;
//   private refreshInterval: number | null = null;
//   private appStateSubscription: NativeEventSubscription | null = null;

//   private CHECK_INTERVAL = 30 * 60 * 1000; // Check every 30 minutes
//   private EXPIRY_THRESHOLD = 60 * 60 * 1000; // Refresh if < 1 hour left

//   private constructor() {}

//   public static getInstance(): TokenService {
//     if (!TokenService.instance) {
//       TokenService.instance = new TokenService();
//     }
//     return TokenService.instance;
//   }

//   public async refreshToken(): Promise<{
//     success: boolean;
//     expiresAt?: number;
//   }> {
//     try {
//       const tokenInfo = await apiCall("/token/info", "get");
//       if (tokenInfo?.success && tokenInfo.data.valid) {
//         const expiresAt = new Date(tokenInfo.data.expires_at).getTime();
//         const now = Date.now();
//         const timeUntilExpiry = expiresAt - now;

//         if (timeUntilExpiry < this.EXPIRY_THRESHOLD) {
//           const res = await apiCall("/token/refresh", "POST");
//           console.log(res)
//           if (res?.success) {
//             await storeData("userToken", res?.data?.token);
//             return {
//               success: true,
//               expiresAt: new Date(res.data.expires_at).getTime(),
//             };
//           }
//         }
//         return { success: true, expiresAt };
//       }
//       // Clear token data if invalid
//       await storeData("userToken", "");
//       return { success: false };
//     } catch (error) {
//       console.error("Token refresh failed:", error);
//       return { success: false };
//     }
//   }

//   private async handleTokenRefreshFailure() {
//     console.warn("Token refresh failed, redirecting to login");
//     try {
//       // Stop the refresh interval before redirecting
//       this.stopTokenRefresh();
      
//       // Use replace to prevent going back to authenticated screens
//       router.replace("/phoneNumber/phone");
//     } catch (error) {
//       console.error("Failed to redirect to login:", error);
//     }
//   }

//   private setupPeriodicRefresh() {
//     this.refreshInterval = setInterval(async () => {
//       const result = await this.refreshToken();
//       if (!result.success) {
//         await this.handleTokenRefreshFailure();
//       }
//     }, this.CHECK_INTERVAL) as unknown as number;
//   }

//   public async startTokenRefresh() {
//     // Clear any existing interval and subscription
//     this.stopTokenRefresh();

//     // Set up periodic token refresh
//     this.setupPeriodicRefresh();

//     // Handle app state changes (pause/resume refresh)
//     this.appStateSubscription = AppState.addEventListener(
//       "change",
//       (nextAppState: AppStateStatus) => {
//         if (nextAppState === "background") {
//           // Stop checking when app is in background
//           if (this.refreshInterval) {
//             clearInterval(this.refreshInterval);
//             this.refreshInterval = null;
//           }
//         } else if (nextAppState === "active") {
//           // Resume checking when app becomes active
//           if (!this.refreshInterval) {
//             this.setupPeriodicRefresh();
//             // Check token immediately when app becomes active
//             this.refreshToken().then((result) => {
//               if (!result.success) {
//                 this.handleTokenRefreshFailure();
//               }
//             });
//           }
//         }
//       }
//     );

//     // Initial token check (await it to handle failure)
//     const result = await this.refreshToken();
//     if (!result.success) {
//       await this.handleTokenRefreshFailure();
//     }
//   }

//   public stopTokenRefresh() {
//     if (this.refreshInterval) {
//       clearInterval(this.refreshInterval);
//       this.refreshInterval = null;
//     }
    
//     if (this.appStateSubscription) {
//       this.appStateSubscription.remove();
//       this.appStateSubscription = null;
//     }
//   }
// }


// src/services/tokenService.ts
interface TokenRefreshResponse {
  success: boolean;
  data: {
    token: string;
    expires_at: string;
  };
}

import { apiCall } from "@/helpers/utils/request";
import { storeData } from "@/helpers/utils/storage";
import { router } from "expo-router";
import type { NativeEventSubscription } from "react-native";
import { AppState, AppStateStatus } from "react-native";

export class TokenService {
  private static instance: TokenService;
  private refreshInterval: number | null = null;
  private appStateSubscription: NativeEventSubscription | null = null;
  private isRefreshing: boolean = false;
  private consecutiveFailures: number = 0;
  private maxConsecutiveFailures: number = 3;

  private CHECK_INTERVAL = 30 * 60 * 1000; // Check every 30 minutes
  private EXPIRY_THRESHOLD = 60 * 60 * 1000; // Refresh if < 1 hour left
  private NETWORK_TIMEOUT = 20000; // 20 seconds

  private constructor() {}

  public static getInstance(): TokenService {
    if (!TokenService.instance) {
      TokenService.instance = new TokenService();
    }
    return TokenService.instance;
  }

  public async refreshToken(): Promise<{
    success: boolean;
    expiresAt?: number;
  }> {
    // Prevent multiple simultaneous refresh attempts
    if (this.isRefreshing) {
      console.log("Token refresh already in progress, skipping...");
      return { success: true };
    }

    this.isRefreshing = true;

    try {
      // CRITICAL: Don't make API call if we can't reach the server
      // Just assume token is valid until we can verify
      let tokenInfo: any;
      
      try {
        tokenInfo = await Promise.race([
          apiCall("/token/info", "get"),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Token info timeout")), this.NETWORK_TIMEOUT)
          )
        ]);
      } catch (networkError: any) {
        // Network issue - assume token is still valid
        console.warn("⚠️ Cannot reach server, assuming token is valid");
        // Don't increment failures for network issues
        return { success: true }; // Keep user logged in
      }

      if (tokenInfo?.success && tokenInfo.data.valid) {
        const expiresAt = new Date(tokenInfo.data.expires_at).getTime();
        const now = Date.now();
        const timeUntilExpiry = expiresAt - now;

        // Token is still valid and not close to expiry
        if (timeUntilExpiry >= this.EXPIRY_THRESHOLD) {
          console.log(`✅ Token valid for ${Math.floor(timeUntilExpiry / 60000)} minutes`);
          this.consecutiveFailures = 0; // Reset failure count
          return { success: true, expiresAt };
        }

        // Token needs refresh but is still valid
        console.log("⚠️ Token expiring soon, attempting refresh...");
        
        try {
          const res = await Promise.race([
            apiCall("/token/refresh", "POST"),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error("Token refresh timeout")), this.NETWORK_TIMEOUT)
            )
          ])as TokenRefreshResponse;

          if (res?.success) {
            await storeData("userToken", res?.data?.token);
            console.log("✅ Token refreshed successfully");
            this.consecutiveFailures = 0; // Reset failure count
            return {
              success: true,
              expiresAt: new Date(res.data?.expires_at).getTime(),
            };
          }
        } catch (refreshError: any) {
          // CRITICAL: If refresh fails but token is still valid, don't fail!
          console.warn("⚠️ Token refresh failed, but current token still valid for", Math.floor(timeUntilExpiry / 60000), "minutes");
          // Don't increment failure count since we have a valid token
          return { success: true, expiresAt }; // Return success with current token
        }
      }

      // Token is actually invalid (not just network issue)
      if (tokenInfo && tokenInfo.data && tokenInfo.data.valid === false) {
        console.error("❌ Token is invalid according to server");
        this.consecutiveFailures++;
        return { success: false }; // Token is actually invalid
      }
      
      // Some other issue but not confirmed invalid - don't log out yet
      console.warn("⚠️ Unclear token status, will retry later");
      this.consecutiveFailures++;
      return { success: true }; // Keep user logged in for now

    } catch (error: any) {
      // Network error - don't count as failure
      if (error.message?.includes("timeout") || 
          error.code === "ECONNABORTED" || 
          error.message?.includes("Network")) {
        console.warn("⚠️ Network issue, keeping user logged in");
        return { success: true }; // Don't logout on network issues
      }

      // Some other error
      console.error("❌ Token refresh error:", error.message);
      this.consecutiveFailures++;
      
      // Only fail after multiple actual errors (not network issues)
      return { success: this.consecutiveFailures < this.maxConsecutiveFailures };
      
    } finally {
      this.isRefreshing = false;
    }
  }

  private async handleTokenRefreshFailure() {
    // CRITICAL: Only redirect if token is actually invalid, not just if refresh failed
    if (this.consecutiveFailures < this.maxConsecutiveFailures) {
      console.log(`⏳ Token issues detected (${this.consecutiveFailures}/${this.maxConsecutiveFailures}), will retry`);
      return;
    }

    console.error("🚨 Token appears to be invalid after multiple checks, logging out");
    
    try {
      // Stop the refresh interval before redirecting
      this.stopTokenRefresh();
      
      // Clear the token
      await storeData("userToken", "");
      
      // Reset failure count
      this.consecutiveFailures = 0;
      
      // Use replace to prevent going back to authenticated screens
      router.replace("/phoneNumber/phone");
    } catch (error) {
      console.error("Failed to handle logout:", error);
    }
  }

  private setupPeriodicRefresh() {
    // Clear any existing interval first
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    this.refreshInterval = setInterval(async () => {
      console.log("⏰ Running scheduled token check...");
      const result = await this.refreshToken();
      
      if (!result.success) {
        await this.handleTokenRefreshFailure();
      }
    }, this.CHECK_INTERVAL) as unknown as number;

    console.log(`✅ Token refresh scheduled every ${this.CHECK_INTERVAL / 60000} minutes`);
  }

  public async startTokenRefresh() {
    console.log("🔄 Starting token refresh service...");
    
    // Clear any existing interval and subscription
    this.stopTokenRefresh();

    // Reset failure count when starting fresh
    this.consecutiveFailures = 0;

    // Set up periodic token refresh
    this.setupPeriodicRefresh();

    // Handle app state changes (pause/resume refresh)
    this.appStateSubscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        if (nextAppState === "background") {
          console.log("📱 App went to background, pausing token refresh");
          // Stop checking when app is in background to save resources
          if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
          }
        } else if (nextAppState === "active") {
          console.log("📱 App became active, resuming token refresh");
          // Resume checking when app becomes active
          if (!this.refreshInterval) {
            this.setupPeriodicRefresh();
            
            // Check token immediately when app becomes active (but don't block)
            this.refreshToken().then((result) => {
              if (!result.success) {
                this.handleTokenRefreshFailure();
              }
            }).catch(err => {
              console.error("Error checking token on app resume:", err);
            });
          }
        }
      }
    );

    // Initial token check (don't await - let it run in background)
    this.refreshToken().then((result) => {
      if (!result.success) {
        this.handleTokenRefreshFailure();
      }
    }).catch(err => {
      console.error("Error during initial token check:", err);
    });
  }

  public stopTokenRefresh() {
    console.log("🛑 Stopping token refresh service");
    
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
    
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    // Reset state
    this.isRefreshing = false;
    this.consecutiveFailures = 0;
  }

  // Public method to check if service is running
  public isRunning(): boolean {
    return this.refreshInterval !== null;
  }

  // Public method to manually trigger a refresh (useful for debugging)
  public async manualRefresh(): Promise<void> {
    console.log("🔧 Manual token refresh triggered");
    const result = await this.refreshToken();
    console.log("Manual refresh result:", result);
  }
}


// src/services/tokenService.ts

// import { apiCall } from '@/helpers/utils/request';
// import { AppState } from 'react-native';
// import { storeData } from '@/helpers/utils/storage';

// // Singleton TokenService for background token refresh
// export class TokenService {
//   private static instance: TokenService;
//   private refreshInterval: number | null = null;

//   private CHECK_INTERVAL = 30 * 60 * 1000; // every 30 minutes
//   private EXPIRY_THRESHOLD = 60 * 60 * 1000; // 1 hour threshold

//   private constructor() {}

//   public static getInstance(): TokenService {
//     if (!TokenService.instance) {
//       TokenService.instance = new TokenService();
//     }
//     return TokenService.instance;
//   }

//   public async refreshToken(): Promise<{ success: boolean; expiresAt?: number }> {
//     try {
//       const tokenInfo = await apiCall('/token/info', 'get');
//       if (tokenInfo?.success && tokenInfo.data.valid) {
//         const expiresAt = new Date(tokenInfo.data.expires_at).getTime();
//         const now = Date.now();
//         const timeUntilExpiry = expiresAt - now;

//         if (timeUntilExpiry < this.EXPIRY_THRESHOLD) {
//           const res = await apiCall('/token/refresh', 'get');
//           if (res?.success) {
//             await storeData('userToken', res.data.token);
//             return {
//               success: true,
//               expiresAt: new Date(res.data.expires_at).getTime(),
//             };
//           }
//         }
//         return { success: true, expiresAt };
//       }

//       console.warn('Token is invalid or expired. Will retry refresh later.');
//       // Don't clear token or redirect, just return failure.
//       return { success: false };

//     } catch (error) {
//       console.error('Token refresh failed:', error);
//       return { success: false };
//     }
//   }

//   public startTokenRefresh() {
//     this.stopTokenRefresh();

//     this.refreshInterval = setInterval(async () => {
//       const result = await this.refreshToken();
//       if (!result.success) {
//         console.warn('Token refresh failed. Will retry on next interval.');
//         // Optional: track failures, notify user, or retry manually
//       }
//     }, this.CHECK_INTERVAL);

//     AppState.addEventListener('change', (nextAppState) => {
//       if (nextAppState === 'background') {
//         this.stopTokenRefresh();
//       } else if (nextAppState === 'active') {
//         this.startTokenRefresh(); // Restart interval when app becomes active
//       }
//     });

//     // Run an initial token check
//     this.refreshToken();
//   }

//   public stopTokenRefresh() {
//     if (this.refreshInterval) {
//       clearInterval(this.refreshInterval);
//       this.refreshInterval = null;
//     }
//   }
// }
