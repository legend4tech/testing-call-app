import eventBus from "@/helpers/utils/eventBus";
import { TokenService } from "@/services/tokenService";
import axios, { AxiosInstance } from "axios";
import axiosRetry from "axios-retry";
import { getData } from "../helpers/utils/storage";

export const BASE_URL = "https://api.kudicall.com/v1";

let shouldHandle401 = true;
export const setShouldHandle401 = (value: boolean) => {
  shouldHandle401 = value;
};
export const createApiInstance = async (): Promise<AxiosInstance> => {
  try {
    const token = await getData<string>("userToken");
    
    // Normalize token for initial header setup
    let initialToken: string | null = null;
    if (token) {
      const tokenStr = String(token).trim();
      if (tokenStr && tokenStr !== "null" && tokenStr !== "undefined" && tokenStr !== "") {
        initialToken = tokenStr;
      }
    }

    const instance = axios.create({
      baseURL: BASE_URL,
      timeout: 15000,
      headers: initialToken ? {
        Authorization: `Bearer ${initialToken}`,
      } : {},
    });

    // Add request interceptor to ensure fresh token
    instance.interceptors.request.use(
      async (config) => {
        const latestToken = await getData("userToken");

        let normalizedToken: string | null = null;
        if (latestToken) {
          const tokenStr = String(latestToken).trim();
          if (tokenStr && tokenStr !== "null" && tokenStr !== "undefined" && tokenStr !== "") {
            normalizedToken = tokenStr;
          }
        }

        if (!normalizedToken) {
          // Only log in dev, and avoid spamming - requests will fail with 401
          if (__DEV__) {
            console.warn("⚠️ No auth token - request may fail with 401", config.url);
          }
        } else {
          config.headers.Authorization = `Bearer ${normalizedToken}`;

          const method = config.method?.toUpperCase();
          if (method === "POST" || method === "PUT" || method === "DELETE") {
            try {
              const tokenService = TokenService.getInstance();
              await tokenService.refreshToken();

              const freshToken = await getData("userToken");
              if (freshToken) {
                const freshTokenStr = String(freshToken).trim();
                if (freshTokenStr && freshTokenStr !== "null" && freshTokenStr !== "undefined" && freshTokenStr !== "") {
                  config.headers.Authorization = `Bearer ${freshTokenStr}`;
                }
              }
            } catch (refreshError) {
              console.warn("⚠️ Token refresh failed in interceptor, using current token");
            }
          }
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    instance.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response && error.response.status === 401) {
          const requestUrl = error.config?.url || "";
          const userToken = await getData("userToken");
          const hasValidToken = userToken && userToken !== "";

          const permissionBasedEndpoints = [
            '/stores/me/sales',
            '/stores/me',
            '/stores/me/',
            '/vendor/',
            '/store/',
          ];

          const isPermissionBased = permissionBasedEndpoints.some(endpoint => 
            requestUrl.includes(endpoint)
          );

          if (shouldHandle401 && hasValidToken && !isPermissionBased) {
            eventBus.emit("handleSessionExpired", null);
          }
        }
        return Promise.reject(error);
      }
    );

    axiosRetry(instance, {
      retries: 2,
      retryDelay: (retryCount: any) => retryCount * 1000,
      retryCondition: (error: any) => {
        if (error.response?.status === 401 && !shouldHandle401) {
          return false;
        }
        return (
          axiosRetry.isNetworkOrIdempotentRequestError(error) ||
          (error.response?.status >= 500 &&
            error.response?.status !== 401 &&
            error.response?.status !== 404)
        );
      },
    });

    return instance;
  } catch (error) {
    console.error("Error creating axios instance:", error);
    throw error;
  }
};
