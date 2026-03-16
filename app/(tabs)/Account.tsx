import Sms from "@/assets/svgs/sms.svg";
import Eye from "@/assets/svgs/view.svg";
import GradientBg from "@/components/bgElement/GradientBg";
import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import useSafeNavigation from "@/hooks/useSafeNavigation";
import { RootState } from "@/redux/store";
import { Ionicons, Octicons, SimpleLineIcons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Alert,
	Animated,
	Easing,
	Image,
	Modal,
	Pressable,
	RefreshControl,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	TouchableOpacity,
	View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";

import StoreBottomSheet from "@/components/bottomsheet/StoreBottomSheet";
import BlockUserModal from "@/components/modals/BlockUserModal";
import { accountdata } from "@/data/dummyData";

import useGetUserStore from "@/hooks/store/useGetUserStore";

import AccountBottomSheet from "@/components/bottomsheet/AccountBottomSheet";
import AppButton from "@/components/buttons/AppButton";
import CalculatorPage from "@/components/CalculatorPage";
import CalculatorIcon from "@/components/icons/CalculatorIcon";
import { Naira } from "@/components/icons/Naira";
import { NotificationOutlined } from "@/components/icons/NotificationOutlined";
import WeeklyRecap from "@/components/shared/WeeklyRecap";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import TopHeader from "@/components/ui/TopHeader";
import images from "@/constants/images";
import useAuth from "@/hooks/useAuth";
import { setState as setStoreState } from "@/redux/reducers/storeSlice";
import { setState } from "@/redux/reducers/userSlice";
import showToast from "@/helpers/utils/showToast";
// import FastImage from "@d11/react-native-fast-image";
import { useCall } from "@/contexts/CallContext";
// import CallSettings from "../../assets/svgs/account/callsettings.svg";
import Dispute from "../../assets/svgs/account/disputes.svg";
import Kudihub from "../../assets/svgs/account/kudihub.svg";
import cart from "../../assets/svgs/account/cart.svg";
import Kudiline from "../../assets/svgs/account/kudiline.svg";
import LikedProduct from "../../assets/svgs/account/likedproducts.svg";
import Recap from "../../assets/svgs/account/recap.svg";
import Shop from "../../assets/svgs/account/shop.svg";
import Wallet from "../../assets/svgs/account/wallet.svg";
import Calculator from "../../components/icons/Calculator";

const accData = [
	{ id: 1, label: "Store", logo: Shop, url: "" },
	{ id: 2, label: "Cart", logo: cart, url: "" },

	// {
	// 	id: 3,
	// 	label: "Call settings",
	// 	logo: CallSettings,
	// 	url: "/(call)/CallSettings",
	// },
	{ id: 4, label: "My Orders", logo: Kudihub, url: "" },
	{ id: 5, label: "Wallet", logo: Wallet, url: "" },
	{ id: 6, label: "Liked items", logo: LikedProduct, url: "" },
	{ id: 7, label: "Issues", logo: Dispute, url: "" },
	{ id: 8, label: "Weekly recap", logo: Recap, url: "" },
	{ id: 9, label: "Calculator", logo: Calculator, url: "" },
	{ id: 10, label: "Connect KudiLine", logo: Kudiline, url: "" },
];

const stores = [
	{ id: 1, storeName: "Omar`s Kitchen", permission: "Admin" },
	{ id: 2, storeName: "Royalty closet", permission: "Owner" },
	{ id: 3, storeName: "Adrian superstores", permission: "3 Permision" },
];

const Account = () => {
	const queryClient = useQueryClient();
	const { userInfo, userAccounts } = useSelector((state: RootState) => state.user);
	const Wallet = useSelector((state: RootState) => state.user.Wallet);
	const { userStores, refetch: refetchStores } = useGetUserStore();
	const { navigate } = useSafeNavigation();
	const [refreshing, setRefreshing] = useState(false);
	const { callActive } = useCall();
	const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>({});
	const [hasWallet] = useState(false);
	const [storeAlertVisible, setStoreAlertVisible] = useState(false);
	const [openModal, setOpenModal] = useState(false);
	const [weeklyVisible, setWeekVisible] = useState(false);
	const { removeStoreAlert, storePromptNextShow } = useSelector((state: RootState) => state.userStore);
	const dispatch = useDispatch();
	const { logOut, isloggingOut } = useAuth();
	const [storeDropdown, setStoreDropdown] = useState(false);
	const [storeSheetKey, setStoreSheetKey] = useState(0);
	const [isStoreVisible, setStoreIsVisible] = useState(true);
	const [isWalletVisible, setWalletIsVisible] = useState(true);
	const [isEmailVisible, setEmailIsVisible] = useState(true);
	const [issues, setIssues] = useState(false);

	const [openLogoutModal, setOpenLogoutModal] = useState(false);
	const [showAllAccount, setShowAllAccount] = useState(false);
	const [showCalculatorModal, setShowCalculatorModal] = useState(false);
	const [lastFcmReceived, setLastFcmReceived] = useState<{
		timestamp: number;
		type?: string;
		channel_id?: string;
		caller_name?: string;
		has_notification?: boolean;
	} | null>(null);
	const [fcmDebugExpanded, setFcmDebugExpanded] = useState(false);
	// Use state to store measured content heights
	const [storeContentHeight, setStoreContentHeight] = useState(180);
	const [emailContentHeight, setEmailContentHeight] = useState(100);
	const [walletContentHeight, setWalletContentHeight] = useState(160);

	const storeHeight = useRef(new Animated.Value(isStoreVisible ? storeContentHeight : 0)).current;
	const emailHeight = useRef(new Animated.Value(isEmailVisible ? emailContentHeight : 0)).current;
	const walletHeight = useRef(new Animated.Value(isWalletVisible ? walletContentHeight : 0)).current;

	// Sync animated values when content heights change
	useEffect(() => {
		if (isStoreVisible) {
			storeHeight.setValue(storeContentHeight);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [storeContentHeight, isStoreVisible]);

	useEffect(() => {
		if (isWalletVisible) {
			walletHeight.setValue(walletContentHeight);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [walletContentHeight, isWalletVisible]);

	useEffect(() => {
		if (isEmailVisible) {
			emailHeight.setValue(emailContentHeight);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [emailContentHeight, isEmailVisible]);

	// Load last FCM received for debug (verify backend sends when app closed)
	const loadLastFcm = useCallback(() => {
		AsyncStorage.getItem("lastFcmReceived").then((raw) => {
			if (raw) {
				try {
					setLastFcmReceived(JSON.parse(raw));
				} catch {
					setLastFcmReceived(null);
				}
			} else {
				setLastFcmReceived(null);
			}
		});
	}, []);
	useEffect(() => loadLastFcm(), [loadLastFcm]);
	useFocusEffect(loadLastFcm); // Refresh when navigating to Account tab

	const handlePress = (item: any) => {
		if (item.title === "Logout") {
			setOpenLogoutModal(true);
		} else {
			navigate(item.link as any);
		}
	};
	const now = Date.now();
	const nextShow = storePromptNextShow ? new Date(storePromptNextShow).getTime() : null;

	const shouldShowStorePrompt = useMemo(() => {
		return userInfo?.store_id === null && removeStoreAlert === false && (!nextShow || now >= nextShow);
	}, [userInfo?.store_id, removeStoreAlert, nextShow, now]);

	const onPressLink = () => navigate("/(account)/ActivityAndRewards");

	const handleNavigation = (tab: number) => {
		if (tab === 1) {
			if (!Wallet?.id || Wallet === null) {
				Alert.alert("Create wallet first", "You need to create a wallet before you can create or access a store.");
				return;
			}
			// Increment key to force remount and ensure bottom sheet opens
			setStoreSheetKey((prev) => prev + 1);
			setStoreDropdown(true);
		}
		if (tab === 2) {
			navigate({ pathname: "/(call)/Cart"});
		}
		if (tab === 3) {
			// router.push("/FullName");
			navigate("/(call)/CallSettings");
		}
		if (tab === 4) {
			navigate("/(account)/MyOrders");
		}
		if (tab === 5) {
			if (!Wallet?.id || Wallet === null) {
				navigate("/(wallet)/CreateWallet");
				return;
			} else {
				navigate("/(wallet)/Wallet");
			}
		}
		if (tab === 6) {
			navigate("/(account)/LikedItems");
		}
		if (tab === 7) {
			setIssues((prev) => !prev);
		}
		if (tab === 8) {
			setWeekVisible((prev) => !prev);
		}
		if (tab === 9) {
			setShowCalculatorModal(true);
		}
		if (tab === 10) {
			// Connect KudiLine - add navigation or action here
			// router.push("/(account)/ConnectKudiLine");
			navigate("/(account)/ConnectKudiLine");
		}
	};

	const handleClick = function () {
		if (!Wallet?.id || Wallet === null) {
			Alert.alert("Create wallet first", "You need to create a wallet before you can create a store.");
			setStoreDropdown(false);
			return;
		}
		if (userInfo?.email_verified) {
			navigate("/(account)/CreateStore");

			setStoreDropdown(false);
		} else {
			setStoreDropdown(false);
			let timer = setTimeout(() => {
				setOpenModal(true);
			}, 50);
			return () => clearTimeout(timer);
		}
	};
	const handleAddemail = function () {
		dispatch(setState({ key: "addEmail", value: "true" }));
		navigate({ pathname: "/(user)/UpdateEmail" });
	};

	// Handle account switching
	const handleAccountSwitch = useCallback(
		(selectedUser: any) => {
			// Check if selected account is different from current user
			if (selectedUser.id === userInfo?.id) {
				// Already logged in as this account, just close the sheet
				setShowAllAccount(false);
				return;
			}

			// Close the bottom sheet first
			setShowAllAccount(false);

			// Navigate to phone verification with the selected account's phone number
			navigate({
				pathname: "/(auth)/phoneNumber/[action]",
				params: {
					action: "phone",
					userNumber: selectedUser.phone_number || selectedUser.phone,
					switchAccount: "true",
					accountId: selectedUser.id.toString(),
				},
			});
		},
		[userInfo?.id, navigate]
	);

	// Handle store switching
	const handleStoreSwitch = useCallback(
		(selectedStore: any) => {
			// Validate store before updating Redux
			if (!selectedStore || !selectedStore.id) {
				console.error('❌ Cannot switch store: Invalid store data', selectedStore);
				showToast('error', 'Invalid store data. Please try again.');
				setStoreDropdown(false);
				return;
			}

			try {
				// Update storeInfo in Redux
				dispatch(setState({ key: "storeInfo", value: selectedStore }));

				// Invalidate and refetch queries that depend on storeId
				queryClient.invalidateQueries({ queryKey: ["storesProducts"], exact: false });
				queryClient.invalidateQueries({ queryKey: ["storesServices"], exact: false });
				queryClient.refetchQueries({ queryKey: ["storesProducts"], exact: false });
				queryClient.refetchQueries({ queryKey: ["storesServices"], exact: false });

				// Close the bottom sheet
				setStoreDropdown(false);
			} catch (error) {
				console.error('❌ Error switching store:', error);
				showToast('error', 'Failed to switch store. Please try again.');
				setStoreDropdown(false);
			}
		},
		[dispatch, queryClient]
	);

	const toggleBtn = (type?: string) => {
		if (type === "email") {
			const finalHeight = isEmailVisible ? 0 : emailContentHeight;
			Animated.timing(emailHeight, {
				toValue: finalHeight,
				duration: 300,
				easing: Easing.out(Easing.cubic),
				useNativeDriver: false,
			}).start();
			setEmailIsVisible((prev) => !prev);
		} else if (type === "store") {
			const finalHeight = isStoreVisible ? 0 : storeContentHeight;
			Animated.timing(storeHeight, {
				toValue: finalHeight,
				duration: 300,
				easing: Easing.out(Easing.cubic),
				useNativeDriver: false,
			}).start();
			setStoreIsVisible((prev) => !prev);
		} else if (type === "wallet") {
			const finalHeight = isWalletVisible ? 0 : walletContentHeight;
			Animated.timing(walletHeight, {
				toValue: finalHeight,
				duration: 300,
				easing: Easing.out(Easing.cubic),
				useNativeDriver: false,
			}).start();
			setWalletIsVisible((prev) => !prev);
		}
	};
	const handleImageError = useCallback((imageKey: string) => {
		console.warn(`Image failed to load: ${imageKey}`);
		setImageErrors((prev) => ({ ...prev, [imageKey]: true }));
	}, []);

	// Pull to refresh handler
	const onRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			// Refetch user stores and wallet data
			await Promise.all([refetchStores(), queryClient.invalidateQueries({ queryKey: ["wallet"] })]);
		} catch (error) {
			console.error("Error refreshing account data:", error);
		} finally {
			setRefreshing(false);
		}
	}, [refetchStores, queryClient]);

	const handleShowStoreAlert = function () {
		const tomorrow = new Date();
		tomorrow.setDate(tomorrow.getDate() + 1);
		dispatch(setStoreState({ key: "storePromptNextShow", value: tomorrow.toISOString() }));
		setStoreAlertVisible(false);
	};

	const renderProfileImage = () => {
		if (userInfo?.profile_image_url && !imageErrors["profile"]) {
			return (
				<Image
					source={{ uri: userInfo.profile_image_url }}
					style={{ width: 36, height: 36, borderRadius: 18 }}
					onError={() => handleImageError("profile")}
					defaultSource={images.avatar2}
				/>
			);
		}
		return <Image source={images.avatarProfile} style={{ width: 36, height: 36, borderRadius: 18 }} onError={() => handleImageError("avatar2")} />;
	};

	return (
		<Wrapper paddingH={14} useBottomSafeArea={false} useTopSafeArea={callActive ? false : true}>
			<View className="h-full w-full pt-3 flex-1 bg-primary">
				<View className=" items-center justify-between flex-row" style={[styles.header]}>
					<Typography size={24} weight="700" color={Colors.white.main}>
						Account
					</Typography>
					<View className="flex-row items-center gap-x-3">
						<TouchableOpacity onPress={onPressLink} className="rounded-full bg-gray-100 w-[36px] h-[36px] flex justify-center items-center">
							<Image source={Icons.award} className="h-6 w-6" />
						</TouchableOpacity>
						<TouchableOpacity
							onPress={() => navigate("/(user)/Notifications")}
							className="rounded-full bg-gray-100 w-[36px] h-[36px] flex justify-center items-center">
							<NotificationOutlined width={24} height={24} />
						</TouchableOpacity>
						<TouchableOpacity onPress={() => setShowAllAccount(true)}>{renderProfileImage()}</TouchableOpacity>
					</View>
				</View>

				<ScrollView
					style={{ flex: 1 }}
					contentContainerStyle={{ paddingBottom: 100 }}
					showsVerticalScrollIndicator={false}
					refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ECECEC" colors={["#ECECEC"]} />}>
					<>
						{/* First: Show store creation prompt if no store exists */}
						{shouldShowStorePrompt && (
							<GradientBg
								colors={["#A34C00", "#7A3900"]}
								handlePress={() => toggleBtn("store")}
								style={{ borderRadius: 20, paddingTop: 16, paddingHorizontal: 16, marginBottom: 16 }}>
								<TouchableOpacity onPress={() => toggleBtn("store")}>
									<View className="justify-between flex-row items-start">
										<View style={{ flexDirection: "row", gap: 10, marginBottom: 4 }}>
											<Image source={Icons.accstore} style={{ width: 24, height: 24 }} />
											<Typography size={18} weight="600" color={Colors.white.light}>
												Start Selling Now!
											</Typography>
										</View>
										<View className="flex-row items-center">
											<Octicons
												onPress={() => toggleBtn("store")}
												name={isStoreVisible ? "chevron-up" : "chevron-down"}
												size={24}
												color={Colors.white.medium}
											/>
											<Pressable
												onPress={(e) => {
													e.stopPropagation?.();
													setStoreAlertVisible(true);
												}}>
												<SimpleLineIcons name="close" size={20} disabled={true} color={Colors.white.medium} style={{ marginLeft: 12 }} />
											</Pressable>
										</View>
									</View>
								</TouchableOpacity>
								<Animated.View style={{ height: storeHeight, overflow: "hidden" }}>
									<View
										onLayout={(e) => {
											const { height } = e.nativeEvent.layout;
											if (height > 0 && height !== storeContentHeight) {
												setStoreContentHeight(height);
												// Update animated value if visible
												if (isStoreVisible) {
													storeHeight.setValue(height);
												}
											}
										}}
										style={{ opacity: isStoreVisible ? 1 : 0 }}>
										{isStoreVisible && (
											<Typography size={16} weight="500" color={Colors.white.dark}>
												Open your store and reach buyers instantly via call or chat
											</Typography>
										)}
										{isStoreVisible && (
											<View style={styles.infoRow}>
												<View className="flex-row items-center">
													<Typography size={14} weight="400" color={Colors.white.medium} style={{ marginRight: 4 }}>
														0
													</Typography>
													<Typography size={14} weight="400" color={Colors.white.medium}>
														Categories
													</Typography>
												</View>
												<View className="w-[1px] h-4 mx-3" style={{ backgroundColor: Colors.white.medium }} />
												<View className="flex-row items-center">
													<Typography size={14} weight="400" color={Colors.white.medium} style={{ marginRight: 4 }}>
														0
													</Typography>
													<Typography size={14} weight="400" color={Colors.white.medium}>
														Products
													</Typography>
												</View>
												<View className="w-[1px] h-4 mx-3" style={{ backgroundColor: Colors.white.medium }} />
												<View className="flex-row items-center">
													<Typography size={14} weight="400" color={Colors.white.medium} style={{ marginRight: 4 }}>
														0
													</Typography>
													<Typography size={14} weight="400" color={Colors.white.medium}>
														Rating
													</Typography>
												</View>
											</View>
										)}

										{isStoreVisible && (
											<Pressable onPress={handleClick} className="h-14 bg-[#97490C] mt-3 rounded-xl flex-row justify-center items-center">
												<Typography size={16} weight="600" color={Colors.white.medium}>
													Create My Store
												</Typography>
											</Pressable>
										)}
									</View>
								</Animated.View>
							</GradientBg>
						)}

						{/* Second: Always show wallet block regardless of storeInfo.id */}
						{!Wallet?.id && (
							<GradientBg
								colors={["#013365", "#031A30"]}
								handlePress={() => toggleBtn("wallet")}
								style={{ borderRadius: 20, paddingTop: 16, paddingHorizontal: 16, marginBottom: 16 }}>
								<View>
									<View className="justify-between flex-row items-start">
										<View style={{ flexDirection: "row", gap: 10, marginBottom: 4 }}>
											<Image source={Icons.accwallet} style={{ width: 24, height: 24 }} />
											<Typography size={18} weight="600" color={Colors.white.light}>
												{"Activate Your Wallet!"}
											</Typography>
										</View>
										<View className="flex-row items-center">
											<Octicons
												onPress={() => toggleBtn("wallet")}
												name={isWalletVisible ? "chevron-up" : "chevron-down"}
												size={24}
												color={Colors.white.medium}
											/>
										</View>
									</View>
									<Animated.View style={{ height: walletHeight, overflow: "hidden" }}>
										<View
											onLayout={(e) => {
												const { height } = e.nativeEvent.layout;
												if (height > 0 && height !== walletContentHeight) {
													setWalletContentHeight(height);
													// Update animated value if visible
													if (isWalletVisible) {
														walletHeight.setValue(height);
													}
												}
											}}
											style={{ opacity: isWalletVisible ? 1 : 0 }}>
											{isWalletVisible && (
												<Typography size={16} weight="500" color={Colors.white.dark}>
													Securely send and receive money on KudiCall
												</Typography>
											)}

											{isWalletVisible && (
												<View style={styles.infoRow}>
													<Typography size={18} weight="700" color={Colors.white.medium}>
														<Naira />
														{hasWallet ? Number(Wallet?.balance).toFixed(2) : "0.00"}
													</Typography>
													<View className="w-[0.5px] h-4 mx-3" style={{ backgroundColor: Colors.white.medium }} />
													<View className="flex-row items-center">
														<Typography size={14} weight="400" color={Colors.white.medium}>
															Not yet active
														</Typography>
													</View>
												</View>
											)}

											{isWalletVisible && (
												<Pressable
													onPress={() => navigate("/(wallet)/CreateWallet")}
													className="h-14 bg-[#00336A] mt-3 rounded-xl flex-row justify-center items-center">
													<Typography size={16} weight="600" color={Colors.white.medium}>
														Create Wallet
													</Typography>
												</Pressable>
											)}
										</View>
									</Animated.View>
								</View>
							</GradientBg>
						)}
					</>
					{/* show if the user has not set their email */}
					{!userInfo?.email_verified && (
						<GradientBg
							colors={["#00B4A00D", "#006C600D"]}
							handlePress={() => toggleBtn("email")}
							style={{
								borderRadius: 16,
								paddingTop: 12,
								paddingLeft: 12,
								paddingRight: 12,
								borderWidth: 1,
								borderColor: "#00B4A0",
								marginBottom: 16,
							}}>
							<Pressable
								style={{
									flexDirection: "row",
									justifyContent: "space-between",
									alignItems: "center",
									marginBottom: isEmailVisible ? 14 : 0,
								}}>
								<View className="flex-row items-center">
									<Image source={Icons.accemail} style={{ width: 24, height: 24 }} className="mr-2" />
									<Typography size={18} weight="700" color={Colors.white.medium}>
										{" "}
										Add your email address{" "}
									</Typography>
								</View>
								<Octicons
									onPress={() => toggleBtn("email")}
									name={isEmailVisible ? "chevron-up" : "chevron-down"}
									size={24}
									color={Colors.white.medium}
								/>
							</Pressable>
							<Animated.View style={{ height: emailHeight, overflow: "hidden" }}>
								<View
									onLayout={(e) => {
										const { height } = e.nativeEvent.layout;
										if (height > 0 && height !== emailContentHeight) {
											setEmailContentHeight(height);
											// Update animated value if visible
											if (isEmailVisible) {
												emailHeight.setValue(height);
											}
										}
									}}
									style={{ opacity: isEmailVisible ? 1 : 0 }}>
									{isEmailVisible && (
										<Typography size={16} weight="400" color={Colors.white.medium}>
											So we can help you recover your account and improve your experiemce{" "}
										</Typography>
									)}
									{isEmailVisible && (
										<Pressable onPress={handleAddemail} className="flex-row justify-end" style={{ marginTop: 8, marginBottom: 4 }}>
											<Typography size={16} weight="600" color="#12B76A">
												Add Email Now
											</Typography>
										</Pressable>
									)}
								</View>
							</Animated.View>
						</GradientBg>
					)}

					<View className="flex-row flex-wrap justify-start items-start bg-black-800 mb-4 pb-0.5 pt-[14px] rounded-xl px-3">
						{accData.map((item) => (
							<TouchableOpacity onPress={() => handleNavigation(item.id)} key={item.id} className="items-center flex-col w-[25%] mb-4">
								<View className="w-8 h-8 mb-2">
									<item.logo />
								</View>
								<Typography
									size={12}
									weight="600"
									color={Colors.white.light}
									style={{ textAlign: "center", lineHeight: 16, marginTop: 2 }}
									numberOfLines={2}>
									{item.label}
								</Typography>
							</TouchableOpacity>
						))}
					</View>

					{/* FCM Debug - verify backend sends push when app closed */}
					{/* <Pressable
						onPress={() => setFcmDebugExpanded(!fcmDebugExpanded)}
						className="bg-black-800 mb-4 rounded-xl p-3"
						style={{ borderWidth: 1, borderColor: "#333" }}>
						<View className="flex-row justify-between items-center">
							<Typography size={14} weight="600" color="#888">
								FCM Debug (tap to expand)
							</Typography>
							<Ionicons name={fcmDebugExpanded ? "chevron-up" : "chevron-down"} size={20} color="#888" />
						</View>
						{fcmDebugExpanded && (
							<View className="mt-3 pt-3 border-t border-gray-800">
								{lastFcmReceived ? (
									<>
										<Typography size={12} color="#12B76A">
											✅ Last push received: {new Date(lastFcmReceived.timestamp).toLocaleString()}
										</Typography>
										<Typography size={12} color="#B5B5B5" style={{ marginTop: 4 }}>
											Type: {lastFcmReceived.type || "—"}
										</Typography>
										{lastFcmReceived.channel_id && (
											<Typography size={12} color="#B5B5B5" numberOfLines={1}>
												Channel: {lastFcmReceived.channel_id}
											</Typography>
										)}
										{lastFcmReceived.caller_name && (
											<Typography size={12} color="#B5B5B5">
												Caller: {lastFcmReceived.caller_name}
											</Typography>
										)}
										<Typography size={12} color={lastFcmReceived.has_notification ? "#12B76A" : "#B42318"} style={{ marginTop: 4 }}>
											{lastFcmReceived.has_notification ? "Has notification payload ✓" : "Missing notification payload ✗"}
										</Typography>
									</>
								) : (
									<Typography size={12} color="#888">
										No FCM received yet (app closed). Close app, have someone call you, then open app to check.
									</Typography>
								)}
							</View>
						)}
					</Pressable> */}

					<View style={{ marginBottom: 60 }}>
						{accountdata?.map((item, index) => (
							<View key={index} className="bg-black-800 mb-4 rounded-xl p-3">
								<Typography size={16} weight="700" color={Colors.white.light} style={{ marginBottom: 20, wordWrap: "break-word" }}>
									{item.title}
								</Typography>

								{item.subList.map((subItem, subIndex) => {
									const islast = subIndex === item.subList.length - 1;

									return (
										<TouchableOpacity key={subIndex} onPress={() => handlePress(subItem)} className="flex-row items-center mb-3">
											{subItem.title === "My profile" ? (
												userInfo?.profile_image_url ? (
													<Image
														key={subIndex}
														resizeMode="cover"
														source={{ uri: userInfo.profile_image_url }}
														className={`${islast ? "" : "mb-4"} mr-2 h-5 w-5 rounded-full`}
													/>
												) : (
													<View className={`${islast ? "" : "mb-4"} mr-2 h-5 w-5 rounded-full items-center justify-center`}>
														<Ionicons name="person-outline" size={18} color="#8F8F8F" />
													</View>
												)
											) : (
												<View className={`${islast ? "" : "mb-4"} mr-2 h-5 w-5`}>{typeof subItem.icon === "function" ? subItem.icon() : null}</View>
											)}

											<View className={`${islast ? "" : "border-b-[0.5px] border-b-gray-900 pb-3"} flex-1`}>
												<Typography size={16} weight="400" color={Colors.white.light}>
													{subItem.title}{" "}
												</Typography>
											</View>
										</TouchableOpacity>
									);
								})}
							</View>
						))}
					</View>
					<AccountBottomSheet
						data={userAccounts}
						height={327}
						onClose={() => setShowAllAccount(false)}
						visible={showAllAccount}
						selectedId={userInfo?.id}
						onSelectUser={handleAccountSwitch}
						onAddNewAccount={() => navigate({ pathname: "/(auth)/phoneNumber/[action]", params: { action: "phone" } })}
						snapPoints={["35"]}
					/>
					<StoreBottomSheet
						key={`store-sheet-${storeSheetKey}`}
						storeData={userStores}
						addNewStore={handleClick}
						visible={storeDropdown}
						onClose={() => setStoreDropdown(false)}
						onSelectStore={handleStoreSwitch}
						title="Select store"
						data={stores}
						snapPoints={["50%"]}
					/>
					<BottomSheetModal snapPoints={["40%"]} visible={issues} onClose={() => setIssues(false)}>
						<Typography size={20} weight="700" color={Colors.white.dark}>
							Select issue type
						</Typography>
						<TouchableOpacity
							onPress={() => {
								setIssues(false);
								navigate("/(account)/OrderIssues");
							}}>
							<Typography size={17} style={{ marginTop: 19, marginBottom: 8 }}>
								Order issue
							</Typography>
						</TouchableOpacity>
						<View className="bg-gray-900 w-full h-[0.3px]" />
						<TouchableOpacity
							onPress={() => {
								setIssues(false);
								navigate("/(account)/ProductSuspensionIssue");
							}}
							style={{ marginTop: 8 }}>
							<Typography size={17}>Product suspension issue</Typography>
						</TouchableOpacity>
					</BottomSheetModal>

					<View style={styles.container}>
						<Modal visible={weeklyVisible} animationType="fade" backdropColor={Colors.primary.main} onRequestClose={() => setWeekVisible(false)}>
							<WeeklyRecap onClose={() => setWeekVisible(false)} />
						</Modal>

						<Modal
							visible={showCalculatorModal}
							animationType="fade"
							backdropColor={Colors.primary.main}
							onRequestClose={() => setShowCalculatorModal(false)}>
							<View style={{ flex: 1, backgroundColor: Colors.primary.main }}>
								<SafeAreaView style={{ flex: 1 }}>
									<View className="w-full flex-row justify-between items-center px-4">
										<TopHeader title="Calculator" routeTo={() => setShowCalculatorModal(false)} otherStyle={{ paddingHorizontal: 0 }} />
										<Pressable
											style={{
												marginLeft: "auto",
											}}
											onPress={() => setShowCalculatorModal(false)}>
											<CalculatorIcon />
										</Pressable>
									</View>
									<View style={{ flex: 1, width: "100%", paddingHorizontal: 16 }}>
										<CalculatorPage />
									</View>
								</SafeAreaView>
							</View>
						</Modal>
					</View>
					<BottomSheetModal
						footer={
							<View className="flex-row justify-between gap-x-5 pb-8">
								<AppButton
									title="Remove permanently"
									variant="danger"
									style={{ flex: 1 }}
									handlePress={() => {
										dispatch(setStoreState({ key: "removeStoreAlert", value: true }));
										setStoreAlertVisible(false);
									}}
								/>
								<AppButton title="Yes, hide" style={{ flex: 1 }} handlePress={handleShowStoreAlert} />
							</View>
						}
						backdropOpacity={0.5}
						snapPoints={["50%"]}
						visible={storeAlertVisible}
						onClose={() => setStoreAlertVisible(false)}>
						<Typography color="#B5B5B5" size={18} weight="700">
							Remove create store alert
						</Typography>
						<Eye style={{ margin: "auto", marginTop: 29 }} />
						<Typography style={{ margin: "auto" }} size={16}>
							Temporarily hide create store alert till tomorrow.{" "}
						</Typography>
					</BottomSheetModal>
					<BlockUserModal
						svg={<Sms />}
						title="Add Email"
						subTitle1="To create a store you need to add an email to your profile"
						variant="primary"
						onBlock={() => {
							navigate("/UpdateEmail");
							setOpenModal(false);
						}}
						leftBtnText="Cancel"
						rightBtnText="Add email"
						visible={openModal}
						onCancel={() => setOpenModal(false)}
						onClose={() => setOpenModal(false)}
					/>
					<BlockUserModal
						title="Confirm changes"
						loading={isloggingOut}
						subTitle1={" Are you sure you want to Log out?"}
						variant="primary"
						onBlock={() => {
							logOut();
							setOpenModal(false);
						}}
						leftBtnText="Cancel"
						rightBtnText="Logout"
						visible={openLogoutModal}
						onCancel={() => setOpenLogoutModal(false)}
						onClose={() => setOpenLogoutModal(false)}
					/>
				</ScrollView>
			</View>
		</Wrapper>
	);
};

export default Account;

const styles = StyleSheet.create({
	infoRow: {
		flexDirection: "row",
		marginTop: 12,
		alignItems: "center",
	},
	infoTitle: {
		fontSize: 20,
		color: "#ececec",
		marginBottom: 4,
	},
	container: {
		flex: 1,
		backgroundColor: Colors.primary.main,
	},
	mainContent: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
	header: {
		paddingBottom: 16,
		alignItems: "center",
		justifyContent: "space-between",
		flexDirection: "row",
	},
});
