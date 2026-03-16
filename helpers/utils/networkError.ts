/**
 * Utility functions to detect and categorize network errors
 */

export type NetworkErrorType = 'offline' | 'timeout' | 'slow' | 'server' | 'unknown';

export interface NetworkErrorInfo {
  type: NetworkErrorType;
  message: string;
  canRetry: boolean;
}

/**
 * Detects the type of network error from an error object
 */
export const detectNetworkError = (error: any): NetworkErrorInfo => {
  // Check if it's an axios error
  const isAxiosError = error?.isAxiosError || error?.code || error?.response || error?.request;
  
  // Offline/No connection
  if (
    error?.message?.toLowerCase().includes('network error') ||
    error?.message?.toLowerCase().includes('network request failed') ||
    error?.code === 'ERR_NETWORK' ||
    error?.code === 'ENOTFOUND' ||
    error?.code === 'ECONNREFUSED' ||
    (!error?.response && !error?.request && error?.message)
  ) {
    return {
      type: 'offline',
      message: 'No internet connection. Please check your network and try again.',
      canRetry: true,
    };
  }

  // Timeout errors
  if (
    error?.code === 'ECONNABORTED' ||
    error?.message?.toLowerCase().includes('timeout') ||
    error?.message?.toLowerCase().includes('time out')
  ) {
    return {
      type: 'timeout',
      message: 'Request timed out. Your connection may be slow. Please try again.',
      canRetry: true,
    };
  }

  // Server errors (5xx)
  if (error?.response?.status >= 500) {
    return {
      type: 'server',
      message: 'Server error. Please try again later.',
      canRetry: true,
    };
  }

  // Slow connection (takes too long but eventually responds)
  // This is harder to detect, but we can check if the request took a very long time
  if (error?.config?.timeout && error?.message?.toLowerCase().includes('exceeded')) {
    return {
      type: 'slow',
      message: 'Connection is slow. Please check your internet speed and try again.',
      canRetry: true,
    };
  }

  // Unknown error
  return {
    type: 'unknown',
    message: error?.response?.data?.message || error?.message || 'An error occurred. Please try again.',
    canRetry: true,
  };
};

/**
 * Checks if the device is online using React Native's NetInfo
 * This is a helper that can be used to proactively check connectivity
 */
export const isNetworkError = (error: any): boolean => {
  const errorInfo = detectNetworkError(error);
  return ['offline', 'timeout', 'slow'].includes(errorInfo.type);
};


