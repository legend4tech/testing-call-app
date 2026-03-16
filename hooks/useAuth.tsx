import { setShouldHandle401 } from "@/config/axiosInstance";
import usePinAuth from "@/helpers/types/auth/usePinAuth";
import { storeItem } from "@/helpers/utils/appmmkvStorage";
import { apiCall, ApiResponse, handleError, makeRequest } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { storeData } from "@/helpers/utils/storage";
import { logout, setState } from "@/redux/reducers/userSlice";
import { RootState, store } from "@/redux/store";
import { ImageType, PinPayload, recoverUserAcct, submitUserWithImage } from "@/services/authServices";
import { TokenService } from "@/services/tokenService";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useDispatch, useSelector } from "react-redux";

export type PhonePayload = {
	phone_number: string;
};
type payload = {
	first_name: string;
	profile_image_id: string;
	last_name: string;
	phone_number: string;
	date_of_birth: string;
	gender: string;
};
export type PartialPayload = Partial<payload>;
const useAuth = () => {
	// const recoverySessionId=mmkv.getString("recovery_session_id")
	const { forgotPin } = useSelector((state: RootState) => state.user);
	const queryClient = useQueryClient();
	const { setPinForCurrentUser, goto } = usePinAuth();
	const dispatch = useDispatch();
	const { mutate, isPending } = useMutation<ApiResponse<any>, Error, PhonePayload>({
		mutationFn: (num) => makeRequest("POST", `${forgotPin ? "/user/pin/init-reset" : "/auth/onboard-phone"}`, num),
		onSuccess: (data) => {
			router.push({
				pathname: "/(auth)/ConfirmPhone",
				params: { pinId: data?.data?.pin_id },
			});
			dispatch(setState({ key: "userInfo", value: data?.data?.user }));
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	const { mutate: verifyPin, isPending: isVerifying } = useMutation({
		mutationFn: (pin: PinPayload) => makeRequest("POST", `${forgotPin ? "/user/pin/verify-reset" : "/auth/verify-phone"}`, pin),
		onSuccess: async (data) => {
			await storeData("userToken", data?.data?.token);
			const { user } = data.data;

			// Start token refresh service for authenticated user
			const tokenService = TokenService.getInstance();
			tokenService.startTokenRefresh();

			// Check if this is a different user than the current one
			const currentState = store.getState();
			const previousUserId = currentState.user.userInfo?.id;
			const isDifferentUser = previousUserId && previousUserId !== user.id;

			// If switching to a different user, clear all cached queries and wallet data
			if (isDifferentUser) {
				console.log("🔄 Different user detected, clearing cache and wallet data...");

				// Clear wallet data from Redux
				dispatch(setState({ key: "Wallet", value: null }));

				// Invalidate all user-specific queries
				queryClient.invalidateQueries({ queryKey: ["likedProducts"] });
				queryClient.invalidateQueries({ queryKey: ["productLikeStatus"] });
				queryClient.invalidateQueries({ queryKey: ["wallet"] });
				queryClient.invalidateQueries({ queryKey: ["walletFunding"] });
				queryClient.invalidateQueries({ queryKey: ["storesProducts"] });
				queryClient.invalidateQueries({ queryKey: ["storesServices"] });
				queryClient.invalidateQueries({ queryKey: ["vendorunder10k"] });
				queryClient.invalidateQueries({ queryKey: ["nearbyVendor"] });
				queryClient.invalidateQueries({ queryKey: ["newStores"] });
				queryClient.invalidateQueries({ queryKey: ["productCategory"] });
				queryClient.invalidateQueries({ queryKey: ["keywords"] });
				queryClient.invalidateQueries({ queryKey: ["storeDetail"] });
				queryClient.invalidateQueries({ queryKey: ["topVendors"] });

				// Remove cached data for these queries
				queryClient.removeQueries({ queryKey: ["likedProducts"] });
				queryClient.removeQueries({ queryKey: ["productLikeStatus"] });
				queryClient.removeQueries({ queryKey: ["wallet"] });

				console.log("✅ Cache cleared for new user");
			}

			// Reset isUserLockedOut to false on successful login

			if ((user?.date_of_birth !== null, user.gender !== null || user.first_name !== null || user.last_name !== null)) {
				dispatch(setState({ key: "userInfo", value: data?.data?.user }));

				// ✅ Update userAccounts when user logs in
				const state = store.getState();
				const currentAccounts = Array.isArray(state.user.userAccounts) ? state.user.userAccounts : [];
				const accountExists = currentAccounts.some((acc: any) => acc?.id === user?.id);

				if (!accountExists) {
					dispatch(setState({ key: "userAccounts", value: [...currentAccounts, user] }));
				} else {
					// Update existing account with latest user data
					const updatedAccounts = currentAccounts.map((acc: any) => (acc?.id === user?.id ? user : acc));
					dispatch(setState({ key: "userAccounts", value: updatedAccounts }));
				}
			}
			if (forgotPin) {
				router.replace("/Pin/Forgot_Pin");
			} else if (data?.data?.exists) {
				router.replace("/Home");
			} else {
				router.push("/Pin/Create_Pin");
			}
		},
		onError: (error) => {
			handleError(error);
		},
	});

	const refreshUser = () => {
		return apiCall("/token/refresh", "POST");
	};

	const updateUser = async () => {
		try {
			const data = await refreshUser();

			if (data?.success) {
				dispatch(setState({ key: "userInfo", value: data.data }));
				dispatch(setState({ key: "lastRefreshTime", value: Date.now() }));
				return true;
			}
			return false;
		} catch (error: any) {
			handleError(error);
			return false;
		}
	};

	const { mutate: verifyRecoverOtp, isPending: isSendingRecoveryOtp } = useMutation({
		mutationFn: (data: any) => apiCall("/user/recovery/verify-email-otp", "POST", data),
		onSuccess: () => {
			router.push("/phoneNumber/update");
		},
		onError: (error: any) => {
			handleError(error);
		},
	});
	const { mutate: verifyRecoverPhoneOtp, isPending: isSendingRecoveryPhoneOtp } = useMutation({
		mutationFn: (data: any) => apiCall("/user/recovery/verify-phone-otp", "POST", data),
		onSuccess: async () => {
			await storeData("from_recovery", "true");
			router.push("/Pin/Create_Pin");
		},
		onError: (error: any) => {
			handleError(error);
		},
	});
	const { mutate: updateProfile, isPending: isUpdatingProfile } = useMutation({
		mutationFn: (data: PartialPayload) => apiCall("/user/update", "PUT", data),
		onSuccess: async (data) => {
			dispatch(setState({ key: "userInfo", value: data?.data?.user }));

			showToast("success", "profile sucesfully updated");
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	const { mutate: verifyTransPin, isPending: isVerifyingPin } = useMutation({
		mutationFn: async (data: { pin: string }) => {
			const response = await apiCall("/user/verify-pin", "POST", data);
			// Check if PIN is actually valid - API returns success: true even when PIN is invalid
			// Also check if is_valid is explicitly false (not just missing/undefined)
			if (response?.data?.is_valid === false) {
				// Treat invalid PIN as an error by throwing in mutationFn
				const error = new Error(response?.message || "Invalid PIN");
				(error as any).response = { data: { message: response?.message || "Invalid PIN" } };
				throw error; // This will trigger onError handler
			}
			// If is_valid is true or undefined/missing, treat as success
			// (Some APIs might not return is_valid field when PIN is correct)
			return response;
		},
		onSuccess: async (data, variables) => {
			// console.log("data", data)
			// PIN is valid - user's onSuccess callback will be called automatically by React Query
			// Don't call setPinForCurrentUser here - let the caller handle it
		},
		onError: (error: any) => {
			// User's onError callback will be called automatically by React Query
			// Also call handleError to show toast
			handleError(error);
		},
	});

	// const { mutate: logOut, isPending: isloggingOut } = useMutation({
	//   mutationFn: () => apiCall('/auth/logout', 'POST'),
	//   onSuccess: async () => {

	//     dispatch(logout())
	//     queryClient.clear();
	//     await Image.clearMemoryCache();
	//     await Image.clearDiskCache();

	//   },
	//   onError: (error: any) => {
	//     handleError(error)
	//   }
	// })

	const { mutate: logOut, isPending: isloggingOut } = useMutation({
		mutationFn: async () => {
			console.log("🚪 Starting logout process...");

			// 1. Disable 401 handling immediately
			setShouldHandle401(false);

			// 2. Stop token service
			const tokenService = TokenService.getInstance();
			tokenService.stopTokenRefresh();
			console.log("✅ Token service stopped");

			// 3. Cancel all ongoing React Query requests
			queryClient.cancelQueries();
			console.log("✅ All queries cancelled");

			// 4. Clear the token from storage BEFORE making logout API call
			await storeData("userToken", "");
			console.log("✅ Token cleared from storage");

			// 5. Call logout API (might fail with 401, that's okay)
			try {
				const result = await apiCall("/auth/logout", "POST");
				console.log("✅ Logout API call succeeded");
				return result;
			} catch (error) {
				console.warn("⚠️ Logout API call failed (this is okay):", error);
				return { success: false };
			}
		},
		onSuccess: async () => {
			console.log("✅ Clearing local data...");

			// Clear Redux state
			dispatch(logout());
			router.replace("/phoneNumber/phone");
			// Clear React Query cache
			queryClient.clear();

			// Clear image cache
			await Image.clearMemoryCache();
			await Image.clearDiskCache();

			console.log("✅ Logout complete!");
		},
		onError: (error: any) => {
			console.error("❌ Unexpected logout error:", error);

			// Still perform local logout as failsafe
			dispatch(logout());
			queryClient.clear();

			handleError(error);
		},
		onSettled: () => {
			// Re-enable 401 handling after a delay
			// This ensures any lingering requests have completed
			setTimeout(() => {
				setShouldHandle401(true);
				console.log("✅ 401 handling re-enabled");
			}, 1000);
		},
	});
	const { mutate: changePhone, isPending: isChangingPhone } = useMutation({
		mutationFn: (data: any) => apiCall("/user/recovery/update-phone", "POST", data),
		onSuccess: (data) => {
			router.push({ pathname: "/ConfirmPhone", params: { type: "recoveryPhonePin", pinId: data?.data?.pin_id } });
		},
		onError: (error: any) => {
			handleError(error);
		},
	});

	const { mutate: uploadData, isPending: isUploading } = useMutation({
		mutationFn: ({ userPayload, compressedImage }: ImageType) => submitUserWithImage({ userPayload, compressedImage }),
		onSuccess: (data) => {
			const newUser = data?.data?.user;
			if (newUser) {
				dispatch(setState({ key: "userInfo", value: newUser }));

				// ✅ Update userAccounts when profile is completed (signup)
				const state = store.getState();
				const currentAccounts = Array.isArray(state.user.userAccounts) ? state.user.userAccounts : [];
				const accountExists = currentAccounts.some((acc: any) => acc?.id === newUser?.id);

				if (!accountExists) {
					dispatch(setState({ key: "userAccounts", value: [...currentAccounts, newUser] }));
				} else {
					// Update existing account with latest user data
					const updatedAccounts = currentAccounts.map((acc: any) => (acc?.id === newUser?.id ? newUser : acc));
					dispatch(setState({ key: "userAccounts", value: updatedAccounts }));
				}
			}
			if (data?.data?.user?.profile_image_url === null || "") {
				router.replace("/(tabs)/Home");
			} else {
				router.push("/(auth)/ProfileSuccessful");
			}
		},
		onError: (error) => {
			handleError(error);
		},
	});

	const { mutate: recoverAcct, isPending: isRecovering } = useMutation({
		mutationFn: recoverUserAcct,
		onSuccess: (data, variables) => {
			storeItem("recoverEmail", variables.email);
			storeItem("recovery_session_id", data?.data?.recovery_session_id);
			router.push({
				pathname: "/verifyEmail/[action]",
				params: {
					action: "recover",
				},
			});
		},

		onError: (error: Error) => {
			// 'error' is currently a generic Error

			// 💡 FIX: Assert the error type to AxiosError (or your custom API error type)
			const apiError = error as AxiosError<{ message: string }>;

			// Now TypeScript knows 'response' exists on apiError
			if (apiError.response?.data?.message.includes("An active recovery session already exists for this account")) {
				router.push({
					pathname: "/phoneNumber/[action]",
					params: {
						action: "update",
					},
				});
			}
		},
	});

	return {
		mutate,
		updateUser,
		verifyPin,
		updateProfile,
		logOut,
		changePhone,
		isUpdatingProfile,
		verifyRecoverPhoneOtp,
		verifyTransPin,
		isVerifyingPin,
		isSendingRecoveryPhoneOtp,
		isChangingPhone,
		isloggingOut,
		verifyRecoverOtp,
		isPending,
		isVerifying,
		uploadData,
		isUploading,
		recoverAcct,
		isRecovering,
		isSendingRecoveryOtp,
	};
};

export default useAuth;
