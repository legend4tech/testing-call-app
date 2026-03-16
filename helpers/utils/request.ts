import { createApiInstance } from "@/config/axiosInstance";
import { AxiosResponse, Method } from "axios";
import showToast from "./showToast";

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T | null;
}

class ApiError extends Error {
  response?: AxiosResponse<ApiResponse>;
  request?: any;

  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

const handleError = (err: ApiError) => {
  console.error(err);
  if (err.response?.data) {
    showToast("error", err.response.data.message || "Request Failed");
    console.log("err.response.data", err.response.data);
  } else if (err?.request) {
    showToast(
      "error",
      "No response received from server. Please try again later."
    );
    console.log("err.request", err.request);
  } else if (err?.message) {
    showToast("error", err.message);
  } else {
    showToast("error", "An unknown error occurred. Please try again later.");
    console.log("err", err);
  }
};

const apiCall = async <T = any>(
  url: string,
  method: Method,
  data: any = null
): Promise<ApiResponse<T> | null> => {
  try {
    const api = await createApiInstance();
    // Set timeout to 30000ms (30 seconds) for POST requests, use default for others
    const timeout = method.toUpperCase() === "POST" ? 30000 : undefined;
    const response: AxiosResponse<ApiResponse<T>> = await api({
      url,
      method,
      data,
      timeout,
    });

    if (!response.data.success) {
      throw new ApiError(response.data.message || "Request Failed");
    }
    return response.data;
  } catch (err) {
    throw err;
  }
};

export { apiCall, handleError };
export type { ApiResponse };

export const makeRequest = async <T = any>(
  method: Method,
  url: string,
  data: any = null
): Promise<ApiResponse<T>> => {
  try {
    const axiosInstance = await createApiInstance();
    // Set timeout to 30000ms (30 seconds) for POST requests, use default for others
    const timeout = method.toUpperCase() === "POST" ? 30000 : undefined;
    const response = await axiosInstance({ method, url, data, timeout });
    const responseData: ApiResponse<T> = response.data;
    return responseData;
  } catch (error: any) {
    throw error;
  }
};
