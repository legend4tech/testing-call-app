import useSafeNavigation from "@/hooks/useSafeNavigation";
import ScrollableTabView from "@itenl/react-native-scrollable-tabview";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  PanResponder,
  Platform,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import AnimatedReanimated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import Img from "@/assets/svgs/IMG.svg";
import ProductEmpty from "@/assets/svgs/productempty.svg";
import BackButton from "@/components/buttons/BackButton";
import GradientBtn from "@/components/buttons/GradientBtn";
import Typography from "@/components/formatting/Typography";
import BagIcon from "@/components/icons/BagIcon";
import { CallIcon } from "@/components/icons/CallIcon";
import { ChatSvg } from "@/components/icons/Chat";
import { ColoredStar } from "@/components/icons/ColoredStar";
import ExpandArrows from "@/components/icons/ExpandArrows";
import { HeartIcon } from "@/components/icons/HeartIcon";
import { NotificationIcon } from "@/components/icons/NotificationIcon";
import PhoneRingingIcon from "@/components/icons/PhoneRingingIcon";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { ShareIcon } from "@/components/icons/ShareIcon";
import { ShopIconNew } from "@/components/icons/ShopIconNew";
import { ActionModal } from "@/components/modals/ActionModal";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import AppTabs from "@/components/ui/AppTabs";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";

import MainSearchBar from "@/components/ui/MainSearchBar";
import NetworkError from "@/components/ui/NetworkError";
import ReviewsTab from "@/components/ui/Vendor/ReviewsTab";
import SeeMore from "@/components/ui/Vendor/SeeMore";
import ServicesTab from "@/components/ui/Vendor/ServicesTab";
import showToast from "@/helpers/utils/showToast";
import { FontAwesome5 } from "@expo/vector-icons";

import { Colors } from "@/constants/Colors";
import images from "@/constants/images";

import AppButton from "@/components/buttons/AppButton";
import ProductCardWithoutCart from "@/components/ui/homeModules/ProductCardWithoutCart";
import ProductsGridSkeletonLoader from "@/components/ui/skeletonLoaders/ProductsGridSkeletonLoader";
import TabsSkeletonLoader from "@/components/ui/skeletonLoaders/TabsSkeletonLoader";
import useCheckLikeStatus from "@/hooks/products/useCheckLikeStatus";
import useLikeProduct from "@/hooks/products/useLikeProduct";
import useGetKudibook from "@/hooks/store/useGetKudibook";
import { useCart } from "@/hooks/useCart";
import useGetStoreDetails from "@/hooks/useGetStoreDetails";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const actionBtn = [
  { id: 1, label: "Call" },
  { id: 2, label: "Chat" },
  { id: 3, label: "Alert" },
  { id: 4, label: "Share" },
];

const { height, width } = Dimensions.get("window");

// Constants
const SLOW_CONNECTION_THRESHOLD = 8000; // 8 seconds
const SWIPE_THRESHOLD = 120; // Minimum swipe distance to trigger navigation
const VELOCITY_THRESHOLD = 800; // Minimum velocity to trigger navigation
const REVEAL_THRESHOLD = 0.15; // 15% of screen height to reveal map

// Helper function to get vendor image source
const getVendorImageSource = (
  selectedVendor: any,
  vendorData: any,
  storeInfo: any
) => {
  if (selectedVendor?.imageUrl) {
    return { uri: selectedVendor.imageUrl };
  }
  if (selectedVendor?.vendorData?.logo_image_url) {
    return { uri: selectedVendor.vendorData.logo_image_url };
  }
  if (selectedVendor?.vendorData?.image_url) {
    return { uri: selectedVendor.vendorData.image_url };
  }
  if (selectedVendor?.vendorData?.banner_image_url) {
    return { uri: selectedVendor.vendorData.banner_image_url };
  }
  if (vendorData?.image_url) {
    return { uri: vendorData.image_url };
  }
  if (storeInfo?.logo_image_url) {
    return { uri: storeInfo.logo_image_url };
  }
  return images.newRice;
};

// Helper function to get vendor name
const getVendorName = (
  selectedVendor: any,
  vendorData: any,
  storeInfo: any
) => {
  return (
    selectedVendor?.title ||
    selectedVendor?.vendorData?.name ||
    selectedVendor?.vendorData?.store_name ||
    vendorData?.name ||
    storeInfo?.name ||
    "Vendor"
  );
};

// Helper function to calculate rating
const getVendorRating = (
  selectedVendor: any,
  vendorData: any,
  storeInfo: any
) => {
  const rating =
    selectedVendor?.vendorData?.rating ??
    (vendorData?.rating === 0 ? 5 : vendorData?.rating ?? storeInfo?.rating ?? 4.5);
  return rating;
};

// Bottom Kitchen Card Component
const BottomKitchenCard = React.memo(
  ({
    selectedVendor,
    vendorData,
    storeInfo,
    storeDetail,
    activeButtons,
    onActionBtnPress,
    onClose,
    animatedStyle,
    insets,
    isAndroid,
  }: {
    selectedVendor: any;
    vendorData: any;
    storeInfo: any;
    storeDetail: any;
    activeButtons: number[];
    onActionBtnPress: (id: number) => void;
    onClose: () => void;
    animatedStyle: any;
    insets: { bottom: number };
    isAndroid: boolean;
  }) => {
    const imageSource = getVendorImageSource(selectedVendor, vendorData, storeInfo);
    const vendorName = getVendorName(selectedVendor, vendorData, storeInfo);
    const rating = getVendorRating(selectedVendor, vendorData, storeInfo);

    const containerStyle = [
      {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10000,
        elevation: 10000,
        width: "100%",
      },
      animatedStyle,
    ];

    const AnimatedContainer = isAndroid ? AnimatedReanimated.View : Animated.View;

    return (
      <AnimatedContainer
        style={containerStyle}
        pointerEvents="box-none"
      >
        <Pressable
          style={[
            styles.bottomKitchenCard,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
          pointerEvents="auto"
          onPress={onClose}
        >
          <View style={styles.bottomKitchenCardContent}>
            <Image source={imageSource} style={styles.bottomKitchenCardImage} />
            <View style={styles.bottomKitchenCardInfo}>
              <Typography
                size={16}
                weight="700"
                numberOfLines={1}
                style={{
                  color: Colors.white.mediumLight,
                  textTransform: "capitalize",
                  fontFamily: "Nunito",
                }}
              >
                {vendorName}
              </Typography>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 4,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Typography
                    size={12}
                    weight="400"
                    style={{
                      color: Colors.gray.medium,
                      fontFamily: "Nunito",
                      marginRight: 4,
                    }}
                  >
                    {`${rating}`}
                  </Typography>
                  <ColoredStar />
                </View>
                {(selectedVendor?.vendorData?.distance_km ||
                  storeInfo?.distance_km) && (
                  <Typography
                    size={12}
                    weight="400"
                    style={{
                      color: Colors.gray.medium,
                      fontFamily: "Nunito",
                    }}
                  >
                    {`${Math.ceil(
                      selectedVendor?.vendorData?.distance_km ||
                        storeInfo?.distance_km ||
                        0
                    )}km away`}
                  </Typography>
                )}
                <View
                  className="flex-row items-center"
                  style={{ gap: 4, marginLeft: 8 }}
                >
                  <BagIcon
                    width={14}
                    height={14}
                    color={Colors.gray.medium}
                  />
                  <Typography
                    size={12}
                    weight="400"
                    style={{
                      color: Colors.gray.medium,
                      fontFamily: "Nunito",
                    }}
                  >
                    {storeDetail?.data?.all?.total_products ?? 0}
                  </Typography>
                </View>
                <View
                  className="flex-row items-center"
                  style={{ gap: 4, marginLeft: 8 }}
                >
                  <FontAwesome5
                    name="briefcase"
                    size={14}
                    color={Colors.gray.medium}
                  />
                  <Typography
                    size={12}
                    weight="400"
                    style={{
                      color: Colors.gray.medium,
                      fontFamily: "Nunito",
                    }}
                  >
                    {storeDetail?.data?.all_services?.total_services ?? 0}
                  </Typography>
                </View>
              </View>
            </View>
            <View style={styles.bottomKitchenCardActions}>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onActionBtnPress(1);
                }}
                style={[
                  styles.bottomActionButton,
                  { opacity: activeButtons.includes(1) ? 1 : 0.7 },
                ]}
              >
                <CallIcon width={20} height={20} fillColor="#fff" />
              </Pressable>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onActionBtnPress(2);
                }}
                style={[
                  styles.bottomActionButton,
                  { opacity: activeButtons.includes(2) ? 1 : 0.7 },
                ]}
              >
                <ChatSvg
                  width={20}
                  height={20}
                  fillColor="#fff"
                  strokeColor="#fff"
                />
              </Pressable>
            </View>
          </View>
        </Pressable>
      </AnimatedContainer>
    );
  }
);

BottomKitchenCard.displayName = "BottomKitchenCard";

// ✅ Move Header component OUTSIDE to prevent recreation
const Header = React.memo(function Header(props: {
  goBack: () => void;
  vendorData: any;
  displayText: string;
  isFetching?: boolean;
  expanded: boolean;
  setExpanded: (v: boolean) => void;
  actionBtn: any[];
  activeButtons: number[];
  onActionBtnPress: (id: number) => void;
  fullText: string;
  onToggleSearch: () => void;
}) {
  const {
    vendorData,
    displayText,
    expanded,
    setExpanded,
    actionBtn,
    activeButtons,
    onActionBtnPress,
    fullText,
    onToggleSearch,
  } = props;

  const words = fullText?.split(" ");

  return (
    <View style={styles.headerContainer}>
      <View style={styles.vendorInfoContainer}>
        <Image
          source={
            vendorData?.image_url
              ? { uri: vendorData?.image_url }
              : vendorData?.logo_image_url
                ? { uri: vendorData?.logo_image_url }
                : images.newRice
          }
          className="w-[100px] h-[100px] rounded-full"
        />
        <View className="flex-1">
          <View className="flex-row items-center gap-x-2">
            <Typography
              size={20}
              weight="700"
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                color: Colors.white.mediumLight,
                textTransform: "capitalize",
                fontFamily: "Nunito",
                flexShrink: 1,
                maxWidth: "70%",
              }}
            >
              {vendorData?.name ?? "Rice"}
            </Typography>
            <View
              className="flex-row items-center gap-x-1"
              style={{ flexShrink: 0 }}
            >
              <Typography
                size={14}
                weight="400"
                style={{
                  color: Colors.gray.medium,
                  fontFamily: "Nunito",
                  marginLeft: 9,
                  marginRight: 4,
                }}
              >{`${vendorData?.rating === 0 ? 5 : (vendorData?.rating ?? 4.5)}`}</Typography>
              <ColoredStar />
            </View>
          </View>
          <Typography
            size={14}
            weight="400"
            style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}
          >
            {displayText}{" "}
            {words?.length > 10 && (
              <Text
                onPress={() => setExpanded(!expanded)}
                style={{
                  color: Colors.primary.darkBlue,
                  fontFamily: "Nunito",
                  fontWeight: "600",
                  fontSize: 14,
                }}
              >
                {expanded ? "see less" : "see more"}
              </Text>
            )}
          </Typography>
          <View className="w-[202px] mt-2 flex-row justify-between items-center">
            {actionBtn.map((btn) => {
              const isActive = activeButtons.includes(btn.id);

              const renderIcon = () => {
                switch (btn.id) {
                  case 1:
                    return <CallIcon width={24} height={24} fillColor="#fff" />;
                  case 2:
                    return (
                      <ChatSvg
                        width={24}
                        height={24}
                        fillColor="#fff"
                        strokeColor="#fff"
                      />
                    );
                  case 3:
                    return <NotificationIcon color="#fff" />;
                  case 4:
                    return (
                      <ShareIcon width={24} height={24} strokeColor="#fff" />
                    );
                  default:
                    return null;
                }
              };

              return (
                <Pressable
                  key={btn.id}
                  onPress={() => onActionBtnPress(btn.id)}
                  className="flex-col items-center"
                  style={{ opacity: isActive ? 1 : 0.7 }}
                >
                  {renderIcon()}
                  <Typography
                    size={12}
                    weight="400"
                    style={{
                      color: isActive
                        ? Colors.white.main
                        : Colors.white.medium2,
                      fontFamily: "Nunito",
                      marginTop: 4,
                    }}
                  >
                    {btn.label}
                  </Typography>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
});

const UsersProfile = () => {
  const { vendor, source, id: vendorId } = useLocalSearchParams(); // Rename to avoid conflict with button id
  const vendorData = vendor ? JSON.parse(vendor as string) : {};
  const { navigate } = useSafeNavigation();
  // Check network connectivity

  const { getKudibook } = useGetKudibook();
  const networkStatus = useNetworkStatus();
  const isOffline =
    !networkStatus.isConnected || networkStatus.isInternetReachable === false;

  // Track loading time to detect slow internet
  const [loadingStartTime, setLoadingStartTime] = useState<number | null>(null);
  const [isSlowConnection, setIsSlowConnection] = useState(false);

  // Separate search states for products and services
  const [productSearchText, setProductSearchText] = useState("");
  const [serviceSearchText, setServiceSearchText] = useState("");

  const {
    data: storeDetail,
    storeInfo,
    categories,
    reviews,
    hasNextPage,
    servicesHasNextPage,
    isPending,
    isFetchingNextPage,
    fetchNextPage,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetStoreDetails(vendorId as string, productSearchText);

  // console.log('🔑 storeDetail:', JSON.stringify(storeDetail, null, 2));

  // Track loading start time
  useEffect(() => {
    if (isPending && !loadingStartTime) {
      setLoadingStartTime(Date.now());
      setIsSlowConnection(false);
    } else if (!isPending && loadingStartTime) {
      setLoadingStartTime(null);
      setIsSlowConnection(false);
    }
  }, [isPending, loadingStartTime]);
  

  // Detect slow connection
  useEffect(() => {
    if (loadingStartTime && isPending && !isOffline) {
      const timer = setTimeout(() => {
        const elapsed = Date.now() - loadingStartTime;
        if (elapsed >= SLOW_CONNECTION_THRESHOLD && isPending) {
          setIsSlowConnection(true);
        }
      }, SLOW_CONNECTION_THRESHOLD);

      return () => clearTimeout(timer);
    }
  }, [loadingStartTime, isPending, isOffline]);

  // Create slow connection error (prioritize this over offline error)
  const slowConnectionError =
    isSlowConnection && isPending && !storeDetail
      ? {
          code: "ECONNABORTED",
          message: "Connection is taking too long. Your internet may be slow.",
          isAxiosError: true,
        }
      : null;

  // Create a synthetic error if offline and no data (only if not slow connection)
  const offlineError =
    isOffline && !storeDetail && !isSlowConnection
      ? {
          code: "ERR_NETWORK",
          message: "No internet connection",
          isAxiosError: true,
        }
      : null;

  // Prioritize slow connection error over offline error, then actual error
  const displayError = slowConnectionError || offlineError || error;
  const shouldShowError =
    isSlowConnection || (isOffline && !isSlowConnection) || isError;

  // Create a disabled RefreshControl to prevent pull-to-refresh
  const disabledRefreshControl = useMemo(
    () => (
      <RefreshControl
        refreshing={false}
        onRefresh={() => {}}
        enabled={false}
        tintColor="transparent"
        colors={["transparent"]}
        progressViewOffset={-1000}
        style={{ opacity: 0, height: 0 }}
      />
    ),
    []
  );

  const { mutate: likeProduct } = useLikeProduct();

  // Memoize handleLikeProduct to prevent ProductItem re-renders
  const handleLikeProduct = useCallback(
    (id: string) => {
      likeProduct(id);
    },
    [likeProduct]
  );

  const [activeButtons, setActiveButtons] = useState<number[]>([]);
  const [toastVisible, setToastVisible] = useState(false);

  const { cartItems: dbCartItems, refreshCart } = useCart();

  // Cart button animation values - must be declared before use
  const cartButtonTranslateY = useSharedValue(100); // Start off-screen (below)
  const cartButtonOpacity = useSharedValue(0);

  // Refresh cart whenever screen comes into focus (e.g., when navigating back from adding a product)
  useFocusEffect(
    useCallback(() => {
      refreshCart();
    }, [refreshCart])
  );

  // Animated style for cart button
  const cartButtonAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: cartButtonTranslateY.value }],
      opacity: cartButtonOpacity.value,
    };
  });

  // Animate cart button when items are added/removed
  useEffect(() => {
    if (!cartButtonTranslateY || !cartButtonOpacity) return;

    if (dbCartItems && dbCartItems.length > 0) {
      // Slide up from bottom with spring animation
      cartButtonTranslateY.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
      cartButtonOpacity.value = withTiming(1, {
        duration: 300,
      });
    } else {
      // Slide down and fade out
      cartButtonTranslateY.value = withSpring(100, {
        damping: 15,
        stiffness: 150,
      });
      cartButtonOpacity.value = withTiming(0, {
        duration: 250,
      });
    }
  }, [dbCartItems?.length]);

  const [showModal, setShowModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastMessageBody, setToastMessageBody] = useState("");
  const [isFav, setIsFav] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const insets = useSafeAreaInsets();

  // Reanimated values for map reveal animation
  const lastScrollY = useRef(0);

  // Animation value for bottom sheet-like swipe down
  const translateY = useRef(new Animated.Value(0)).current;
  const [isMapRevealed, setIsMapRevealed] = useState(false);
  const isMapRevealedRef = useRef(false); // Track isMapRevealed in ref for gesture listener
  // Enable gesture when map is closed (to reveal) OR when scroll is at top (to close)
  const [canSwipeDown, setCanSwipeDown] = useState(true);
  const currentTranslateY = useRef(0);
  const panStartY = useRef(0);

  // Android-specific swipe-down gesture values using reanimated
  const androidSwipeDownTranslateY = useSharedValue(0);
  const androidPrevTranslateY = useSharedValue(0);
  const isAtTop = useSharedValue(true); // Track if at top of scroll
  const isMapRevealedShared = useSharedValue(false); // Track map revealed state for Android gesture

  // Android-specific bottom card animation values
  const androidBottomCardOpacity = useSharedValue(0);
  const androidBottomCardTranslateY = useSharedValue(100);

  // Keep ref in sync with state
  useEffect(() => {
    isMapRevealedRef.current = isMapRevealed;
    // Update shared value for Android gesture
    if (Platform.OS === "android") {
      isMapRevealedShared.value = isMapRevealed;
    }
  }, [isMapRevealed]);


  const disableScrolling = useCallback(() => {
    if (scrollableTabViewRef.current) {
      const scrollView = scrollableTabViewRef.current.getScrollView?.();
      if (scrollView) {
        scrollView.setNativeProps({ scrollEnabled: false });
      }
    }
  }, []);

  const enableScrolling = useCallback(() => {
    if (scrollableTabViewRef.current) {
      const scrollView = scrollableTabViewRef.current.getScrollView?.();
      if (scrollView) {
        scrollView.setNativeProps({ scrollEnabled: true });
      }
    }
  }, []);

  const androidSwipeDownGesture = useMemo(() => {
    if (Platform.OS !== "android") return null;

    return Gesture.Pan()
      .minDistance(5) // Lower minimum distance for immediate response
      .activeOffsetY(5) // Only activate for downward swipes (positive = down)
      .failOffsetY(-5) // Fail immediately if swiping up (negative) - allows normal scrolling
      .failOffsetX(30) // Fail if horizontal movement is too much
      .enabled(true) // Ensure gesture is enabled
      .shouldCancelWhenOutside(false) // Don't cancel when outside
      .withTestId("android-swipe-down-header") // For debugging
      .onStart(() => {
        "worklet";
        // Only activate if at top and map not revealed
        if (!isAtTop.value || isMapRevealedShared.value) {
          return; // Don't handle if not at top or map is revealed
        }
        // Store the current value as the starting point
        androidPrevTranslateY.value = androidSwipeDownTranslateY.value;
        // Disable scrolling only when we're handling the gesture
        runOnJS(disableScrolling)();
      })
      .onUpdate((event) => {
        "worklet";
        // Only handle if at top, map not revealed, and swiping down (positive translationY)
        if (
          isAtTop.value &&
          !isMapRevealedShared.value &&
          event.translationY > 0
        ) {
          // Follow the finger directly - no animation, just set the value immediately
          // Allow full screen height for smooth dragging
          const maxTranslation = height; // Allow full screen height
          const currentTranslation = Math.min(
            androidPrevTranslateY.value + event.translationY,
            maxTranslation
          );
          // Directly set the value to follow the finger in real-time
          androidSwipeDownTranslateY.value = currentTranslation;

          // Update bottom card based on swipe progress - also follow directly
          const progress = Math.min(currentTranslation / height, 1);
          androidBottomCardOpacity.value = progress;
          androidBottomCardTranslateY.value = (1 - progress) * 100;
        } else if (event.translationY < -10) {
          // If swiping up more than 10px, cancel the gesture and re-enable scrolling
          runOnJS(enableScrolling)();
          androidSwipeDownTranslateY.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardOpacity.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardTranslateY.value = withSpring(100, {
            damping: 15,
            stiffness: 150,
          });
        }
      })
      .onEnd((event) => {
        "worklet";
        // Always re-enable scrolling on end
        runOnJS(enableScrolling)();

        const shouldNavigate =
          event.translationY > SWIPE_THRESHOLD ||
          (event.translationY > 60 && event.velocityY > VELOCITY_THRESHOLD);

        if (shouldNavigate && event.translationY > 0) {
          // Animate to full height (no navigation)
          androidSwipeDownTranslateY.value = withSpring(height, {
            damping: 15,
            stiffness: 150,
          });
          // Show bottom card
          androidBottomCardOpacity.value = withSpring(1, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardTranslateY.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
        } else {
          // Spring back to original position
          androidSwipeDownTranslateY.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardOpacity.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardTranslateY.value = withSpring(100, {
            damping: 15,
            stiffness: 150,
          });
        }
      })
      .onFinalize(() => {
        "worklet";
        // Always re-enable scrolling
        runOnJS(enableScrolling)();
        // Reset translation and bottom card if gesture was cancelled
        if (
          androidSwipeDownTranslateY.value > 0 &&
          androidSwipeDownTranslateY.value < 100
        ) {
          androidSwipeDownTranslateY.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardOpacity.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardTranslateY.value = withSpring(100, {
            damping: 15,
            stiffness: 150,
          });
        }
      });
  }, [height, disableScrolling, enableScrolling]);

  // Android animated style for swipe-down
  const androidAnimatedStyle = useAnimatedStyle(() => {
    if (Platform.OS !== "android") return {};

    return {
      transform: [{ translateY: androidSwipeDownTranslateY.value }],
    };
  }, []);

  // Android animated style for bottom card
  const androidBottomCardAnimatedStyle = useAnimatedStyle(() => {
    if (Platform.OS !== "android") return {};

    return {
      opacity: androidBottomCardOpacity.value,
      transform: [{ translateY: androidBottomCardTranslateY.value }],
    };
  }, []);

  // Animation values for search bar
  const searchBarOpacity = useRef(new Animated.Value(0)).current;
  const searchBarTranslateY = useRef(new Animated.Value(-20)).current;

  // Animation values for collapsing header into bottom kitchen card
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerCollapseProgress = useRef(new Animated.Value(0)).current;
  const bottomCardOpacity = useRef(new Animated.Value(0)).current;
  const bottomCardTranslateY = useRef(new Animated.Value(100)).current;
  const isCardVisibleRef = useRef(false); // Track if card is currently visible

  // Update bottom card visibility based on map reveal progress
  useEffect(() => {
    // Listen to translateY changes to sync with map reveal animation
    const listenerId = translateY.addListener(({ value }) => {
      const screenHeight = Dimensions.get("window").height;
      // Calculate progress: 0 when map is hidden, 1 when fully revealed
      const progress = Math.min(Math.max(value / screenHeight, 0), 1);

      // Animate bottom card based on map reveal progress
      const targetOpacity = progress;
      const targetTranslateY = (1 - progress) * 100; // Slide up as map reveals

      bottomCardOpacity.setValue(targetOpacity);
      bottomCardTranslateY.setValue(targetTranslateY);
    });

    return () => {
      translateY.removeListener(listenerId);
    };
  }, [translateY, bottomCardOpacity, bottomCardTranslateY]);

  // Handle pagination from parent scroll
  const handleScrollEnd = () => {
    if (firstIndex === 0 && hasNextPage && !isFetching) {
      fetchNextPage();
    }
  };

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    if (isCloseToBottom && firstIndex === 0 && hasNextPage && !isFetching) {
      fetchNextPage();
    }

    // Track scroll for collapsing header animation
    const scrollOffset = contentOffset.y;
    const collapseThreshold = 80; // Start collapsing after 80px scroll
    const maxCollapse = 250; // Fully collapsed at 250px

    // Clamp scroll progress between 0 and 1
    const progress = Math.min(
      Math.max(
        (scrollOffset - collapseThreshold) / (maxCollapse - collapseThreshold),
        0
      ),
      1
    );

    // Update header collapse animation
    headerCollapseProgress.setValue(progress);

    // Only show bottom card when map is revealed (handled in useEffect)
    // This check is just to keep the ref in sync during scroll
    if (isMapRevealed !== isCardVisibleRef.current) {
      // State change will be handled by useEffect
    }

    // Update scrollY for other animations
    scrollY.setValue(scrollOffset);
  };

  // console.log('🔑 vendorData:', vendorData);

  const activeTabRef = useRef(0);
  const [expanded, setExpanded] = useState(false);
  const fullText =
    vendorData?.description ?? vendorData?.store_description ?? "";
  const words = fullText?.split(" ");
  const shortText = words?.slice(0, 10).join(" ");
  const displayText = expanded
    ? fullText
    : shortText + (words?.length > 10 ? "..." : "");

  const scrollableTabViewRef = useRef<any>(null);
  const [firstIndex, setFirstIndex] = useState(0);

  const latitude = storeInfo?.latitude ?? 6.616032;
  const longitude = storeInfo?.longitude ?? 3.3580761;

  // Get stores from Kudibook (instead of nearby stores)
  const kudibookStores = useMemo(() => {
    if (!getKudibook?.data?.categories) return [];

    // Flatten all stores from all categories
    const allStores = getKudibook.data.categories.flatMap(
      (category: any) => category.stores || []
    );

    return allStores;
  }, [getKudibook]);

  // Transform kudibook stores to map markers format
  const nearbyVendors = useMemo(() => {
    // Use only Kudibook stores
    const allStores = kudibookStores || [];

    if (!allStores || !Array.isArray(allStores) || allStores.length === 0) {
      if (__DEV__) {
      }
      return [];
    }

    // Remove duplicates by ID and filter valid stores
    const uniqueStores = new Map();
    allStores.forEach((store: any) => {
      if (store?.id && !uniqueStores.has(store.id.toString())) {
        uniqueStores.set(store.id.toString(), store);
      }
    });

    const vendors = Array.from(uniqueStores.values())
      .filter((vendor: any) => {
        // Exclude current store and ensure vendor has valid coordinates (not 0,0)
        const isNotCurrentStore =
          vendor?.id?.toString() !== vendorId?.toString();
        const hasValidCoords =
          vendor?.latitude != null &&
          vendor?.longitude != null &&
          vendor?.latitude !== 0 &&
          vendor?.longitude !== 0;

        return isNotCurrentStore && hasValidCoords;
      })
      .map((vendor: any) => ({
        id: vendor.id,
        latitude: parseFloat(vendor.latitude),
        longitude: parseFloat(vendor.longitude),
        title: vendor.name || vendor.store_name || vendor.title || "Vendor",
        imageUrl:
          vendor.logo_image_url || vendor.image_url || vendor.banner_image_url,
        // Store full vendor data for later use
        vendorData: vendor,
      }));

    return vendors;
  }, [kudibookStores, vendorId, getKudibook]);

  // ✅ Memoize callbacks to prevent recreation
  const goBack = useCallback(() => {
    // Check both ref and current translateY value to ensure accuracy
    // Map is considered revealed if either the state says so OR translateY is significantly moved
    // Use a threshold of 10% of screen height to detect if map is being revealed
    const revealThreshold = Dimensions.get("window").height * 0.1;
    const isMapActuallyRevealed =
      isMapRevealedRef.current || currentTranslateY.current > revealThreshold;

    if (isMapActuallyRevealed) {
      // If map is revealed, close it first
      if (Platform.OS === "ios") {
        // iOS: Close instantly
        setCanSwipeDown(false);
        translateY.stopAnimation();
        translateY.flattenOffset();
        translateY.setValue(0);
        translateY.setOffset(0);
        setIsMapRevealed(false);
        currentTranslateY.current = 0;
      } else {
        // Android: Smooth close
        translateY.flattenOffset();
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        }).start(() => {
          setIsMapRevealed(false);
          currentTranslateY.current = 0;
          translateY.setOffset(0);
          translateY.setValue(0);
        });
      }
    } else {
      // Otherwise navigate back
      router.back();
    }
  }, [translateY]);

  const handleSetExpanded = useCallback((value: boolean) => {
    setExpanded(value);
  }, []);

  const handleShare = useCallback(async () => {
    try {
      const vendorName = vendorData?.name || "Vendor";
      const vendorDescription = vendorData?.description || "";

      // Create share message
      const shareMessage =
        `Check out this vendor on KudiCall!\n\n` +
        `🏪 ${vendorName}\n` +
        (vendorDescription ? `📝 ${vendorDescription}\n\n` : "\n") +
        `Download KudiCall to see more vendors!`;

      const result = await Share.share({
        message: shareMessage,
        title: vendorName,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          showToast("success", "Vendor shared successfully");
        } else {
          // Shared
          showToast("success", "Vendor shared successfully");
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
      }
    } catch (error: any) {
      showToast("error", "Failed to share vendor");
    }
  }, [vendorData]);

  // Handle button press (like, call, chat, share)
  const onActionBtnPress = useCallback(
    (id: number) => {
      setActiveButtons((prev) =>
        prev.includes(id) ? prev.filter((btnId) => btnId !== id) : [...prev, id]
      );

      if (id === 3) {
        navigate({
          pathname: "/(call)/KeywordMessage",
          params: { keyword: vendor },
        });
      }
      // Use storeInfo (from API) or fallback to vendorData (from route params) - shared for chat and call
      const storeData = storeInfo || vendorData;
      if (id === 2) {
        // Navigate to chat with store/vendor
        // recipientId should be the store_id for store chats
        navigate({
          pathname: "/(chats)/ChatBoard",
          params: {
            chatId: vendorId,
            chatType: "user",
            recipientId: vendorId as string, // Store/vendor ID as recipient
            storeId: vendorId as string, // Store ID for store chats
            recipientName: storeData?.store_name || storeData?.name || "Store",
            data: JSON.stringify(storeData),
          },
        });
      }

      if (id === 1) {
        // Navigate to BeforeYouCall screen with vendor/store ID
        // vendorId is the route param (store/vendor ID), not the button id
        const storeDisplayName = storeData?.store_name || storeData?.name || storeInfo?.name;
        router.replace({
          pathname: "/(buy)/BeforeYouCall",
          params: {
            callee_id: vendorId as string, // Vendor/store ID from route params
            call_type: "audio", // Default to audio call
            source: "store", // Explicitly indicate this is a store call
            id_type: "store_id", // Store ID is a UUID string
            call_ui_type: "store", // Use store UI variant in IncomingCall
            ...(storeDisplayName && { callee_name: storeDisplayName }),
          },
        });
      
      }

      if (id === 4) {
        handleShare();
      }
    },
    [
      vendor,
      activeButtons,
      handleShare,
      storeInfo,
      vendorData,
      vendorId,
      navigate,
    ]
  );

  // Handle filter button press
  const handleFilterPress = useCallback(() => {
    switch (activeTabRef.current) {
      case 0:
        navigate("/(call)/KeywordFilter");
        break;
      case 1:
        navigate("/(call)/ProductFilter");
        break;
      default:
        navigate("/(call)/KeywordFilter");
    }
  }, [navigate]);

  const gotoCart = useCallback(() => {
    navigate({
      pathname: "/(call)/Cart",
      params: { source: source === "onCall" ? "onCall" : "" },
    });
  }, [source, navigate]);

  // Header map for background
  const HeaderMap = useMemo(
    () => (
      <VendorStoreMap
        latitude={latitude}
        longitude={longitude}
        height={210}
        vendors={nearbyVendors}
        mainStoreImageUrl={
          storeInfo?.logo_image_url ||
          storeInfo?.image_url ||
          vendorData?.image_url
        }
        onMarkerPress={(marker: any) => {
          // Find the full vendor data from nearbyVendors or use marker data
          if (marker.id === "main-store") {
            setSelectedVendor({
              id: vendorId,
              title: storeInfo?.name || vendorData?.name,
              imageUrl:
                storeInfo?.logo_image_url ||
                storeInfo?.image_url ||
                vendorData?.image_url,
              vendorData: {
                name: storeInfo?.name || vendorData?.name,
                rating: storeInfo?.rating || vendorData?.rating,
                distance_km: 0,
              },
            });
          } else {
            const vendorMarker = nearbyVendors.find(
              (v: any) => v.id === marker.id
            );
            setSelectedVendor(vendorMarker || marker);
          }
        }}
      />
    ),
    [
      latitude,
      longitude,
      nearbyVendors,
      storeInfo?.logo_image_url,
      storeInfo?.image_url,
      vendorData?.image_url,
    ]
  );

  // Pull to refresh removed - using gesture-based map reveal instead

  // Helper functions to update animated value from UI thread

  const handleCloseMapIOS = useCallback(
    (shouldClose: boolean, velocity?: number) => {
      // Close immediately - same as closeMap function
      setCanSwipeDown(false);
      translateY.stopAnimation();
      translateY.flattenOffset();
      translateY.setValue(0);
      translateY.setOffset(0);
      setIsMapRevealed(false);
      currentTranslateY.current = 0;
      setTimeout(() => setCanSwipeDown(true), 200);
    },
    [translateY]
  );

  const handleCloseMapAndroid = useCallback(
    (currentValue: number) => {
      // Close with smooth animation - same as closeMap function
      translateY.flattenOffset();
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }).start(() => {
        setIsMapRevealed(false);
        currentTranslateY.current = 0;
        translateY.setOffset(0);
        translateY.setValue(0);
      });
    },
    [translateY]
  );

  const handleRevealMap = useCallback(
    (currentValue: number, finalTransY: number) => {
      const revealThreshold = height * REVEAL_THRESHOLD;
      const draggedDown = finalTransY > 0 || currentValue > 0;

      if (
        currentValue >= revealThreshold ||
        (draggedDown && currentValue > 50)
      ) {
        Animated.spring(translateY, {
          toValue: height,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }).start(() => {
          setIsMapRevealed(true);
          currentTranslateY.current = height;
          translateY.setOffset(height);
          translateY.setValue(0);
        });
      } else {
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }).start(() => {
          currentTranslateY.current = 0;
          translateY.setOffset(0);
          translateY.setValue(0);
        });
      }
    },
    [translateY, height]
  );

  // Touch handlers for swipe down gesture
  // PanResponder for drag down gesture
  const panResponder = useRef(
    PanResponder.create({
      // Don't capture on start - let ScrollView handle initial touches
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      // Only capture when we detect a downward swipe at the top (iOS only)
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Android: Disabled - using reanimated gesture handler instead
        if (Platform.OS === "android") {
          return false;
        }

        // iOS: Only handle if at top of scroll and can swipe down
        if (
          Platform.OS === "ios" &&
          (canSwipeDown || isMapRevealed) &&
          lastScrollY.current <= 0
        ) {
          const { dy } = gestureState;
          // Only capture downward swipes (positive dy) with sufficient movement
          // This allows upward scrolling to work normally
          if (dy > 10) {
            // Disable scrolling only when we're handling the gesture
            if (scrollableTabViewRef.current) {
              const scrollView = scrollableTabViewRef.current.getScrollView?.();
              if (scrollView) {
                scrollView.setNativeProps({
                  scrollEnabled: false,
                  bounces: false,
                  alwaysBounceVertical: false,
                });
              }
            }
            return true;
          }
        }
        return false;
      },
      onMoveShouldSetPanResponderCapture: () => false,
      onPanResponderGrant: (evt, gestureState) => {
        // iOS: Store the starting position
        panStartY.current = currentTranslateY.current;
        translateY.setOffset(panStartY.current);
        translateY.setValue(0);
      },
      onPanResponderMove: (evt, gestureState) => {
        // iOS: Original map reveal logic
        const { dy } = gestureState;
        const newValue = panStartY.current + dy;

        if (isMapRevealedRef.current && dy > 0) {
          // Map is revealed and dragging down - allow full range with resistance
          const overshoot = newValue - height;
          const resistance =
            overshoot > 0 ? height + overshoot * 0.25 : newValue;
          translateY.setValue(Math.max(0, resistance) - panStartY.current);
          currentTranslateY.current = Math.max(0, resistance);
        } else if (!isMapRevealedRef.current && dy > 0) {
          // Map is hidden and dragging down - clamp to height with resistance
          const overshoot = newValue - height;
          const resistance =
            overshoot > 0 ? height + overshoot * 0.25 : newValue;
          const clampedValue = Math.max(0, Math.min(height * 1.15, resistance));
          translateY.setValue(clampedValue - panStartY.current);
          currentTranslateY.current = clampedValue;
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        // iOS: Original release logic
        const { dy, vy } = gestureState;
        const currentValue = currentTranslateY.current;
        const velocity = vy * 1000; // Convert to px/s

        translateY.flattenOffset();

        // Always re-enable scrolling on release
        if (scrollableTabViewRef.current) {
          const scrollView = scrollableTabViewRef.current.getScrollView?.();
          if (scrollView) {
            scrollView.setNativeProps({ scrollEnabled: true });
          }
        }

        if (isMapRevealedRef.current) {
          // Map is revealed - close on any downward swipe
          if (Platform.OS === "ios") {
            handleCloseMapIOS(true, velocity);
          } else {
            handleCloseMapAndroid(currentValue);
          }
        } else {
          // Map is hidden - check if should reveal
          handleRevealMap(currentValue, dy);
        }
      },
      onPanResponderTerminate: (evt, gestureState) => {
        // Re-enable scrolling if gesture is terminated
        if (scrollableTabViewRef.current) {
          const scrollView = scrollableTabViewRef.current.getScrollView?.();
          if (scrollView) {
            scrollView.setNativeProps({ scrollEnabled: true });
          }
        }
        translateY.flattenOffset();
      },
      // Allow native ScrollView to handle scrolling when we're not handling the gesture
      onShouldBlockNativeResponder: () => false,
    })
  ).current;

  const handleMapScroll = useCallback(
    (event: any) => {
      const offsetY = event.nativeEvent?.contentOffset?.y || 0;
      const currentScroll = offsetY;
      const prevScroll = lastScrollY.current;
      lastScrollY.current = currentScroll;

      // Update Android shared value for scroll position
      if (Platform.OS === "android") {
        const wasAtTop = isAtTop.value;
        isAtTop.value = currentScroll <= 0;
        // If we scrolled away from top, reset swipe translation and re-enable scrolling
        if (
          wasAtTop &&
          currentScroll > 0 &&
          androidSwipeDownTranslateY.value > 0
        ) {
          androidSwipeDownTranslateY.value = 0;
          enableScrolling();
        }
      }

      // On iOS: Don't interfere with touch-based closing
      if (Platform.OS === "ios") {
        // If map is revealed and we're closing, don't interfere
        if (isMapRevealed && !canSwipeDown) {
          return;
        }
      }

      // Enable gesture when:
      // 1. Map is closed (always allow to reveal) - set to true
      // 2. Map is revealed AND scroll is at top (allow to close)
      if (!isMapRevealed) {
        // Map is closed - always allow swiping down to reveal
        setCanSwipeDown(true);
        // Always keep scrolling enabled - let PanResponder handle gesture detection
        // Don't disable scrolling here, it causes hangs
        if (scrollableTabViewRef.current) {
          const scrollView = scrollableTabViewRef.current.getScrollView?.();
          if (scrollView) {
            scrollView.setNativeProps({ scrollEnabled: true });
          }
        }
      } else {
        // Map is revealed - only allow closing when at top
        setCanSwipeDown(currentScroll <= 0);
        // Always keep scrolling enabled when map is revealed
        if (scrollableTabViewRef.current) {
          const scrollView = scrollableTabViewRef.current.getScrollView?.();
          if (scrollView) {
            scrollView.setNativeProps({ scrollEnabled: true });
          }
        }
      }

      // On Android only: close map when scrolled up significantly
      if (
        Platform.OS === "android" &&
        isMapRevealed &&
        currentScroll > 50 &&
        prevScroll <= 50
      ) {
        translateY.flattenOffset();
        Animated.timing(translateY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        }).start(() => {
          setIsMapRevealed(false);
          currentTranslateY.current = 0;
          translateY.setOffset(0);
          translateY.setValue(0);
        });
      }
    },
    [isMapRevealed, translateY, height, canSwipeDown]
  );

  // Memoize actionBtn array
  const actionBtnMemo = useMemo(() => actionBtn, []);

  // Toggle search bar
  const toggleSearchBar = useCallback(() => {
    setShowSearchBar((prev) => !prev);
  }, []);

  // Handle search bar animations based on showSearchBar state
  useEffect(() => {
    if (showSearchBar) {
      // Show search bar - reset animation values first, then animate in
      searchBarOpacity.setValue(0);
      searchBarTranslateY.setValue(-20);
      Animated.parallel([
        Animated.spring(searchBarOpacity, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.spring(searchBarTranslateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();
    } else {
      // Hide search bar - animate out
      Animated.parallel([
        Animated.timing(searchBarOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(searchBarTranslateY, {
          toValue: -20,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showSearchBar, searchBarOpacity, searchBarTranslateY]);

  // Tab Components - wrap in useCallback to prevent recreating on every render
  // Memoized Product Item Component - must be outside renderItem to use hooks
  const ProductItem = React.memo(
    function ProductItem({ item, index, onLikeProduct, storeInfo, navigate }: any) {
      const { data: likedStatus } = useCheckLikeStatus(item?.product?.id);
      const heights = [173, 220, 190, 250, 200];
      const itemHeight = heights[index % heights.length];

      // Memoize the like handler to prevent unnecessary re-renders
      const handleLike = useCallback(() => {
        onLikeProduct(item?.product?.id);
      }, [onLikeProduct, item?.product?.id]);

      // Memoize the navigation handler
      const handlePress = useCallback(() => {
        navigate({
          pathname: "/(call)/VendorProfileProductView",
          params: {
            id: item?.product?.id,
            product: JSON.stringify(item),
            storeName: storeInfo?.name,
            storeImage: vendorData?.logo_image_url,
          },
        });
      }, [navigate, item, storeInfo?.name]);

      return (
        <View
          style={{
            width: (width - 48) / 2,
            marginVertical: 8,
            marginHorizontal: 8,
          }}
        >
          <ProductCardWithoutCart
            width="w-full"
            customHeight={itemHeight}
            likedStatus={(likedStatus as any)?.data?.is_liked}
            onLikeProduct={handleLike}
            onPress={handlePress}
            data={item}
            storeInfo={storeInfo}
            index={index}
          />
        </View>
      );
    },
    (prevProps, nextProps) => {
      // Compare all relevant props to prevent unnecessary re-renders
      return (
        prevProps.item?.product?.id === nextProps.item?.product?.id &&
        prevProps.index === nextProps.index &&
        prevProps.storeInfo?.name === nextProps.storeInfo?.name &&
        // Note: likedStatus is managed internally by useCheckLikeStatus, so we don't need to compare it
        // The hook will handle updates internally without causing parent re-renders
        prevProps.onLikeProduct === nextProps.onLikeProduct &&
        prevProps.navigate === nextProps.navigate
      );
    }
  );

  const Product = React.memo(
    React.forwardRef((props: any, ref: any) => {
      const [selectedTab, setSelectedTab] = React.useState(1);
      const flatListRef = useRef<FlatList>(null);

      // Refs to store latest values for useImperativeHandle
      const hasNextPageRef = useRef(hasNextPage);
      const isFetchingRef = useRef(isFetching);
      const isFetchingNextPageRef = useRef(isFetchingNextPage);
      const fetchNextPageRef = useRef(fetchNextPage);
      const [isLoadingMore, setIsLoadingMore] = useState(false);

      // Update refs when values change
      useEffect(() => {
        hasNextPageRef.current = hasNextPage;
        isFetchingRef.current = isFetching;
        isFetchingNextPageRef.current = isFetchingNextPage;
        fetchNextPageRef.current = fetchNextPage;
      }, [hasNextPage, isFetching, isFetchingNextPage, fetchNextPage]);

      // Expose onEndReached method to ScrollableTabView
      React.useImperativeHandle(ref, () => {
        return {
          onEndReached: async () => {
            // This is called by ScrollableTabView when user scrolls to bottom
            if (
              hasNextPageRef.current &&
              !isFetchingRef.current &&
              !isFetchingNextPageRef.current &&
              !isLoadingMore &&
              fetchNextPageRef.current
            ) {
              setIsLoadingMore(true);
              try {
                await fetchNextPageRef.current();
              } finally {
                // Small delay to ensure loader is visible
                setTimeout(() => setIsLoadingMore(false), 500);
              }
            }
          },
        };
      }, [isLoadingMore]);

      const products = storeDetail?.data?.all?.products ?? [];
      const totalProducts = storeDetail?.data?.all?.total_products ?? 0;

      // Memoize categories to prevent unnecessary tabList recreation
      const stableCategories = useMemo(() => categories || [], [categories]);

      // Memoize tab list to prevent conditional hook call
      const tabListMemo = useMemo(() => {
        // Only include "All" tab if there are categories
        const tabs =
          stableCategories.length > 0
            ? [{ label: "All", value: 1 }]
            : [];

        return [
          ...tabs,
          ...stableCategories.map((item: any) => ({
            label: item?.category?.name,
            value: item?.category?.id,
            image: item?.category?.image,
          })),
        ];
      }, [stableCategories]);

      // SwipeableTabs format (id, label, key) - use index for key to avoid duplicates (e.g. category id 1 vs "All" value 1)
      const swipeableTabs = useMemo(
        () =>
          tabListMemo.map((t: any, index: number) => ({
            id: t.value,
            label: t.label,
            key: `tab-${index}-${t.value}`,
          })),
        [tabListMemo]
      );

      // Filter products based on selected tab only (search is now handled by API)
      const filteredProducts = useMemo(() => {
        // If totalProducts is 0 or products array is empty, return empty array
        if (
          totalProducts === 0 ||
          !Array.isArray(products) ||
          products.length === 0
        ) {
          return [];
        }

        let filtered = products;

        // Filter by category (tab selection)
        // selectedTab === 1 means "All", so don't filter
        if (selectedTab !== 1) {
          filtered = filtered.filter(
            (product: any) => product?.product?.category_id === selectedTab
          );
        }

        // Search is now handled by the API endpoint, so no client-side filtering needed
        return filtered;
      }, [products, selectedTab, totalProducts]);

      return (
        <View
          style={styles.tabContent}
          onStartShouldSetResponder={() => false}
          onMoveShouldSetResponder={() => false}
        >
          <View className="my-2">
            {showSearchBar && (
              <Animated.View
                style={{
                  opacity: searchBarOpacity,
                  transform: [{ translateY: searchBarTranslateY }],
                }}
              >
                <View className="px-4 pb-4 ">
                  <MainSearchBar
                    onSearch={setProductSearchText}
                    sufixElement={<SearchIcon />}
                    placeholder="Search products"
                    searchable={true}
                    value={productSearchText}
                  />
                </View>
              </Animated.View>
            )}
            {isPending && !isOffline && !categories ? (
              <View style={{ paddingHorizontal: 16 }}>
                <TabsSkeletonLoader showAllTab={true} tabCount={3} />
              </View>
            ) : swipeableTabs.length > 0 ? (
              <SwipeableTabs
                tabs={swipeableTabs}
                activeTab={selectedTab}
                onTabChange={(tabId) => setSelectedTab(tabId)}
                marginTop="mt-0"
                customTab={
                  <View className="pb-1 w-full">
                    <AppTabs
                      contentContainerStyle={{ paddingHorizontal: 12 }}
                      tabList={tabListMemo}
                      selectedTab={selectedTab}
                      setSelectedTab={setSelectedTab}
                    />
                  </View>
                }
                tabStyle={true}
                showSeeMore={false}
                renderScene={(tabId) => {
                  const productsForTab =
                    totalProducts === 0 ||
                    !Array.isArray(products) ||
                    products.length === 0
                      ? []
                      : tabId === 1
                        ? products
                        : products.filter(
                            (product: any) =>
                              product?.product?.category_id === tabId
                          );
                  return (
                    <View style={{ paddingHorizontal: 12, flex: 1 }}>
                      <FlatList
                        ref={tabId === selectedTab ? flatListRef : undefined}
                        nestedScrollEnabled={true}
                        scrollEnabled={true}
                        data={productsForTab}
                        keyExtractor={(item: any) =>
                          item?.product?.id || item?.id
                        }
                        showsVerticalScrollIndicator={false}
                        numColumns={2}
                        contentContainerStyle={{
                          flexGrow: 1,
                          paddingBottom: 200,
                        }}
                        removeClippedSubviews={false}
                        initialNumToRender={12}
                        maxToRenderPerBatch={10}
                        windowSize={5}
                        style={{ flex: 1 }}
                        refreshControl={undefined}
                        renderItem={({ item, index }: any) => (
                          <ProductItem
                            item={item}
                            index={index}
                            onLikeProduct={handleLikeProduct}
                            storeInfo={storeInfo}
                            navigate={navigate}
                          />
                        )}
                        ListFooterComponent={
                          isFetching && hasNextPage ? (
                            <View
                              style={{
                                alignItems: "center",
                                justifyContent: "center",
                                paddingHorizontal: 8,
                                marginTop: 12,
                              }}
                            >
                              <ActivityIndicator
                                size="small"
                                color={Colors.white.main}
                              />
                            </View>
                          ) : null
                        }
                        ListEmptyComponent={
                          shouldShowError ? (
                            <View
                              style={{
                                flex: 1,
                                justifyContent: "center",
                                alignItems: "center",
                                paddingHorizontal: 32,
                                paddingVertical: 40,
                              }}
                            >
                              <NetworkError
                                error={displayError}
                                onRetry={() => {
                                  if (isOffline) refetch();
                                  else refetch();
                                }}
                                compact={false}
                              />
                            </View>
                          ) : isPending &&
                            !isOffline &&
                            !storeDetail ? (
                            <ProductsGridSkeletonLoader
                              count={4}
                              skeletonHeight={173}
                              showProfile={true}
                            />
                          ) : (
                            <View
                              style={{
                                alignItems: "center",
                                marginTop: 100,
                                paddingHorizontal: 32,
                              }}
                            >
                              {productSearchText?.trim() ||
                              tabId !== 1 ? (
                                <Text
                                  style={{
                                    color: Colors.gray.medium,
                                    fontSize: 16,
                                    textAlign: "center",
                                  }}
                                >
                                  {productSearchText?.trim()
                                    ? `No products found for "${productSearchText}"`
                                    : "No products in this category"}
                                </Text>
                              ) : (
                                <View
                                  style={{
                                    alignItems: "center",
                                    gap: 12,
                                  }}
                                >
                                  <ProductEmpty />
                                  <View
                                    style={{
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                  >
                                    <Typography size={16}>
                                      No products yet. Check back soon or{" "}
                                    </Typography>
                                    <Typography size={16}>
                                      invite a vendor.{" "}
                                    </Typography>
                                  </View>
                                  <AppButton
                                    title="Invite vendor"
                                    style={{ width: 160 }}
                                    height={48}
                                  />
                                </View>
                              )}
                            </View>
                          )
                        }
                        onEndReachedThreshold={0.5}
                      />
                    </View>
                  );
                }}
                tabBarStyle="0"
                sceneContainerStyle={{
                  paddingHorizontal: 0,
                  paddingBottom: 0,
                  marginBottom: 0,
                  flex: 1,
                }}
                activeColor={Colors.white.mediumLight}
                inactiveColor="#8F8F8F"
                indicatorColor="#ECECEC"
                defaultHeight="100%"
              />
            ) : (
              <View style={{ paddingHorizontal: 12, flex: 1 }}>
                <FlatList
                  ref={flatListRef}
                  nestedScrollEnabled={true}
                  scrollEnabled={true}
                  data={filteredProducts}
                  keyExtractor={(item: any) =>
                    item?.product?.id || item?.id
                  }
                  showsVerticalScrollIndicator={false}
                  numColumns={2}
                  contentContainerStyle={{
                    flexGrow: 1,
                    paddingBottom: 200,
                  }}
                  removeClippedSubviews={false}
                  initialNumToRender={12}
                  maxToRenderPerBatch={10}
                  windowSize={5}
                  style={{ flex: 1 }}
                  refreshControl={undefined}
                  renderItem={({ item, index }: any) => (
                    <ProductItem
                      item={item}
                      index={index}
                      onLikeProduct={handleLikeProduct}
                      storeInfo={storeInfo}
                      navigate={navigate}
                    />
                  )}
                  ListFooterComponent={
                    isFetching && hasNextPage ? (
                      <View
                        style={{
                          alignItems: "center",
                          justifyContent: "center",
                          paddingHorizontal: 8,
                          marginTop: 12,
                        }}
                      >
                        <ActivityIndicator
                          size="small"
                          color={Colors.white.main}
                        />
                      </View>
                    ) : null
                  }
                  ListEmptyComponent={
                    shouldShowError ? (
                      <View
                        style={{
                          flex: 1,
                          justifyContent: "center",
                          alignItems: "center",
                          paddingHorizontal: 32,
                          paddingVertical: 40,
                        }}
                      >
                        <NetworkError
                          error={displayError}
                          onRetry={() => {
                            if (isOffline) refetch();
                            else refetch();
                          }}
                          compact={false}
                        />
                      </View>
                    ) : isPending && !isOffline && !storeDetail ? (
                      <ProductsGridSkeletonLoader
                        count={4}
                        skeletonHeight={173}
                        showProfile={true}
                      />
                    ) : (
                      <View
                        style={{
                          alignItems: "center",
                          marginTop: 100,
                          paddingHorizontal: 32,
                        }}
                      >
                        {productSearchText?.trim() || selectedTab !== 1 ? (
                          <Text
                            style={{
                              color: Colors.gray.medium,
                              fontSize: 16,
                              textAlign: "center",
                            }}
                          >
                            {productSearchText?.trim()
                              ? `No products found for "${productSearchText}"`
                              : "No products in this category"}
                          </Text>
                        ) : (
                          <View
                            style={{ alignItems: "center", gap: 12 }}
                          >
                            <ProductEmpty />
                            <View
                              style={{ alignItems: "center", gap: 4 }}
                            >
                              <Typography size={16}>
                                No products yet. Check back soon or{" "}
                              </Typography>
                              <Typography size={16}>
                                invite a vendor.{" "}
                              </Typography>
                            </View>
                            <AppButton
                              title="Invite vendor"
                              style={{ width: 160 }}
                              height={48}
                            />
                          </View>
                        )}
                      </View>
                    )
                  }
                  onEndReachedThreshold={0.5}
                />
              </View>
            )}
          </View>
        </View>
      );
    })
  );

  const Service = React.memo(
    React.forwardRef((props: any, ref: any) => {
      const services = storeDetail?.data?.all_services?.services ?? [];
      const serviceCategories = useMemo(
        () => storeDetail?.data?.service_categories || [],
        [storeDetail?.data?.service_categories]
      );

      return (
        <View style={styles.tabContent}>
          <ServicesTab
            ref={ref}
            services={services}
            serviceCategories={serviceCategories}
            isPending={isPending}
            isFetching={isFetching}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={servicesHasNextPage}
            isOffline={isOffline}
            shouldShowError={shouldShowError}
            displayError={displayError}
            onRefetch={refetch}
            navigate={navigate}
            storeInfo={storeInfo}
            showSearchBar={showSearchBar}
            searchText={serviceSearchText}
            onSearchTextChange={setServiceSearchText}
            showCategoryTabs={true}
            showInviteButton={false}
            useMasonryList={false}
            emptyStateMarginTop={100}
          />
        </View>
      );
    })
  );

  const MoreInfo = useCallback(() => {
    // console.log("storeInfo",JSON.stringify(storeInfo, null, 2))
    return (
      <View style={styles.tabContent}>
        <SeeMore item={storeInfo} />
      </View>
    );
  }, [storeInfo]);

  const Review = useCallback(() => {
    return (
      <View style={styles.tabContent}>
        <ReviewsTab reviews={reviews} emptyStateMarginTop={125} />
      </View>
    );
  }, [reviews]);

  // ✅ Memoize stacks array
  const stacks = useMemo(() => {
    const baseStacks: any[] = [
      {
        screen: Product,
        tabLabel: `Products (${storeDetail?.data?.all?.total_products ?? 0})`,
      },
    ];

    // Add Services tab if there are services
    const totalServices = storeDetail?.data?.all_services?.total_services ?? 0;

    baseStacks.push({
      screen: Service,
      tabLabel: `Services (${totalServices ?? 0})`,
    });

    baseStacks.push(
      {
        screen: Review,
        tabLabel: "Reviews (0)",
      },
      {
        screen: MoreInfo,
        tabLabel: "More Info",
      }
    );

    return baseStacks;
  }, [
    Product,
    Service,
    Review,
    MoreInfo,
    storeDetail?.data?.all?.total_products,
    storeDetail?.data?.all_services?.total_services,
  ]);

  // Auto-switch to appropriate tab based on available data
  useEffect(() => {
    const totalProducts = storeDetail?.data?.all?.total_products ?? 0;
    const hasReviews =
      reviews?.reviews &&
      Array.isArray(reviews.reviews) &&
      reviews.reviews.length > 0;
    if (totalProducts === 0) {
      // No products: show Review tab if reviews exist, otherwise MoreInfo
      if (hasReviews) {
        setFirstIndex(1); // Review tab
      } else {
        setFirstIndex(2); // MoreInfo tab
      }
    } else {
      // Has products: default to Products tab
      setFirstIndex(0);
    }
  }, [storeDetail?.data?.all?.total_products, reviews?.reviews]);

  // ✅ Memoize callbacks
  const TitleComponent = useCallback(() => {
    const vendorName = vendorData?.name || storeInfo?.name || "Vendor";
    return (
      <View
        style={[
          styles.titleContainer,
          {
            pointerEvents: "box-none",
            alignItems: "center",
            justifyContent: "center",
            opacity: 1, // Force full opacity, disable fade
          },
        ]}
      >
        <Typography
          numberOfLines={1}
          style={{
            flexShrink: 1,
            fontSize: 16,
            fontWeight: "500",
            color: Colors.white.medium,
            textTransform: "capitalize",
            textAlign: "center",
            opacity: 1, // Force full opacity
            width: "100%",
          }}
        >
          {vendorName}
        </Typography>
      </View>
    );
  }, [vendorData?.name, storeInfo?.name]);

  const handleTabChange = useCallback(
    (index: number, tabLabel: string) => {
      activeTabRef.current = index;
    },
    [stacks.length]
  );

  // ✅ Memoize static props

  // Function to close map - instant on iOS
  const closeMap = useCallback(() => {
    // Smooth close animation for both iOS and Android
    setCanSwipeDown(false);
    translateY.flattenOffset();
    Animated.timing(translateY, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    }).start(() => {
      setIsMapRevealed(false);
      currentTranslateY.current = 0;
      translateY.setOffset(0);
      translateY.setValue(0);
    });
  }, [translateY]);

  // Function to toggle map visibility - called when expand button is pressed
  const toggleMap = useCallback(() => {
    if (Platform.OS === "android") {
      // Android: Toggle using reanimated shared values
      const currentValue = androidSwipeDownTranslateY.value;
      const isCurrentlyDown = currentValue > height * 0.3; // Consider "down" if more than 30% of screen

      if (isCurrentlyDown) {
        // Bring page up completely
        androidSwipeDownTranslateY.value = withTiming(0, {
          duration: 300,
        });
        androidBottomCardOpacity.value = withTiming(0, {
          duration: 300,
        });
        androidBottomCardTranslateY.value = withTiming(100, {
          duration: 300,
        });
        androidPrevTranslateY.value = 0;
      } else {
        // Bring page down completely - use full height like iOS
        androidSwipeDownTranslateY.value = withTiming(height, {
          duration: 300,
        });
        androidBottomCardOpacity.value = withTiming(1, {
          duration: 300,
        });
        androidBottomCardTranslateY.value = withTiming(0, {
          duration: 300,
        });
        androidPrevTranslateY.value = height;
      }
      return;
    }

    // iOS: Original implementation
    if (isMapRevealed) {
      // Map is revealed - close it
      closeMap();
    } else {
      // Map is hidden - reveal it
      setCanSwipeDown(false);
      translateY.stopAnimation();
      translateY.flattenOffset();

      // Animate page down to reveal map
      Animated.spring(translateY, {
        toValue: height,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start(() => {
        setIsMapRevealed(true);
        currentTranslateY.current = height;
        translateY.setOffset(height);
        translateY.setValue(0);
        setTimeout(() => setCanSwipeDown(true), 200);
      });
    }
  }, [translateY, height, isMapRevealed, closeMap]);

  // Memoize header component with proper dependencies
  const headerComponent = useMemo(() => {
    const headerContent = (
      <View style={styles.headerContainer}>
        {/* On iOS: Add a pressable overlay when map is revealed to close it easily */}
        {Platform.OS === "ios" && isMapRevealed && (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeMap}
            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          />
        )}
        <View style={[{ flex: 1 }]}>
          <View style={styles.mapContainer}>
            <View style={{ height: 210 }}></View>
            <LinearGradient
              colors={[
                "rgba(0,0,0,0.1)",
                "rgba(14,14,14,0.7)",
                Colors.primary.main,
              ]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <Header
            goBack={goBack}
            vendorData={vendorData}
            displayText={displayText}
            activeButtons={activeButtons}
            onActionBtnPress={onActionBtnPress}
            expanded={expanded}
            setExpanded={handleSetExpanded}
            actionBtn={actionBtnMemo}
            isFetching={isFetching}
            fullText={fullText}
            onToggleSearch={toggleSearchBar}
          />
        </View>
      </View>
    );

    // Android: Wrap header with GestureDetector for swipe-down
    if (Platform.OS === "android" && androidSwipeDownGesture) {
      return (
        <GestureDetector gesture={androidSwipeDownGesture}>
          <View style={{ flex: 1, width: "100%" }} collapsable={false}>
            {headerContent}
          </View>
        </GestureDetector>
      );
    }

    return headerContent;
  }, [
    goBack,
    vendorData,
    displayText,
    activeButtons,
    onActionBtnPress,
    expanded,
    handleSetExpanded,
    actionBtnMemo,
    isFetching,
    fullText,
    toggleSearchBar,
    HeaderMap,
    isMapRevealed,
    closeMap,
    androidSwipeDownGesture,
    // headerAnimatedStyle
  ]);

  // Add background map that's always visible and revealed when scrolling down
  const backgroundMapComponent = useMemo(
    () => (
      <View style={styles.backgroundMapWrapper}>
        <VendorStoreMap
          latitude={latitude}
          longitude={longitude}
          height={height}
          vendors={nearbyVendors}
          mainStoreImageUrl={
            storeInfo?.logo_image_url ||
            storeInfo?.image_url ||
            vendorData?.image_url
          }
          onMarkerPress={(marker: any) => {
            // Find the full vendor data from nearbyVendors or use marker data
            if (marker.id === "main-store") {
              setSelectedVendor({
                id: vendorId,
                title: storeInfo?.name || vendorData?.name,
                imageUrl:
                  storeInfo?.logo_image_url ||
                  storeInfo?.image_url ||
                  vendorData?.image_url,
                vendorData: {
                  name: storeInfo?.name || vendorData?.name,
                  rating: storeInfo?.rating || vendorData?.rating,
                  distance_km: 0,
                },
              });
            } else {
              const vendorMarker = nearbyVendors.find(
                (v: any) => v.id === marker.id
              );
              setSelectedVendor(vendorMarker || marker);
            }
          }}
        />

      </View>
    ),
    [
      latitude,
      longitude,
      isMapRevealed,
      closeMap,
      nearbyVendors,
      storeInfo?.logo_image_url,
      storeInfo?.image_url,
      vendorData?.image_url,
      height,
    ]
  );
  // iOS: Use map reveal translateY
  const iosAnimatedStyle = useMemo(
    () => ({
      transform: [{ translateY }],
    }),
    []
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* Fixed Background Map - Always visible, revealed when scrolling down */}
        {backgroundMapComponent}
        {/* Fixed Top Navigation - Back Button and Search */}
        <View
          className="flex-row justify-between items-center absolute w-full px-4"
          style={styles.navPosition}
        >
          <BackButton handlePress={goBack} otherStyles="bg-[#141414]" />
          <View className="flex-row items-center gap-x-3">
            <Pressable
              onPress={toggleSearchBar}
              className={`bg-[#141414] flex items-center justify-center w-10 h-10 rounded-full`}
            >
              <SearchIcon />
            </Pressable>
            <Pressable
              onPress={toggleMap}
              className={`bg-[#141414] flex items-center justify-center w-10 h-10 rounded-full`}
            >
              <ExpandArrows />
            </Pressable>
          </View>
        </View>
        {Platform.OS === "android" && androidSwipeDownGesture ? (
          <AnimatedReanimated.View
            style={[
              { flex: 1, zIndex: 1, backgroundColor: "transparent" },
              androidAnimatedStyle,
            ]}
          >
            <Animated.View style={{ flex: 1 }}>
              {/* Linear Gradient overlay - transparent at top, black at bottom */}
              <LinearGradient
                colors={[
                  "transparent",
                  "rgba(0,0,0,0.25)",
                  "rgba(0,0,0,0.5)",
                  "rgba(0,0,0,0.8)",
                  Colors.primary.main,
                ]}
                locations={[0, 0.12, 0.22, 0.32, 0.42]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <ScrollableTabView
                title={TitleComponent}
                titleArgs={{
                  style: { opacity: 1 },
                  interpolateOpacity: {
                    inputRange: [0, 1],
                    outputRange: [1, 1],
                  },
                  interpolateHeight: {},
                }}
                ref={scrollableTabViewRef}
                onTabviewChanged={handleTabChange}
                stacks={stacks}
                tabWrapStyle={{ flex: 1, paddingLeft: 16 }}
                tabActiveOpacity={1}
                enableCachePage={false}
                lazy={true}
                tabsStyle={styles.tabsStyle}
                onScroll={(event: any) => {
                  const offsetY = event.nativeEvent?.contentOffset?.y || 0;
                  if (offsetY < 0) {
                    return;
                  }
                  handleScroll(event);
                  handleMapScroll(event);
                }}
                scrollEventThrottle={16}
                onMomentumScrollEnd={handleScrollEnd}
                tabStyle={styles.tabStyle}
                tabUnderlineStyle={styles.tabUnderlineStyle}
                textStyle={styles.textStyle}
                textActiveStyle={styles.textActiveStyle}
                header={headerComponent}
                firstIndex={firstIndex}
                useScroll={true}
                toTabsOnTab={true}
                oneTabHidden={true}
                tabsEnableAnimated={false}
                tabsEnableAnimatedUnderlineContentWidth={true}
                bounces={false}
                alwaysBounceVertical={false}
                refreshControl={disabledRefreshControl}
                overScrollMode="never"
              />
            </Animated.View>
          </AnimatedReanimated.View>
        ) : (
          <Animated.View
            style={[
              { flex: 1, zIndex: 1, backgroundColor: "transparent" },
              iosAnimatedStyle,
            ]}
            {...panResponder.panHandlers}
          >
            <Animated.View style={{ flex: 1 }}>
              {/* Linear Gradient overlay - transparent at top, black at bottom */}
              <LinearGradient
                colors={[
                  "transparent",
                  "rgba(0,0,0,0.25)",
                  "rgba(0,0,0,0.5)",
                  "rgba(0,0,0,0.8)",
                  Colors.primary.main,
                ]}
                locations={[0, 0.12, 0.22, 0.32, 0.42]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <ScrollableTabView
                title={TitleComponent}
                titleArgs={{
                  style: { opacity: 1 }, // Force full opacity
                  interpolateOpacity: {
                    inputRange: [0, 1],
                    outputRange: [1, 1], // Always output 1 (no fade)
                  },
                  interpolateHeight: {}, // Keep default height behavior
                }}
                ref={scrollableTabViewRef}
                onTabviewChanged={handleTabChange}
                stacks={stacks}
                tabWrapStyle={{ flex: 1, paddingLeft: 16 }}
                tabActiveOpacity={1}
                enableCachePage={false}
                lazy={true}
                tabsStyle={styles.tabsStyle}
                onScroll={(event: any) => {
                  // Prevent pull-to-refresh by blocking negative scroll values
                  const offsetY = event.nativeEvent?.contentOffset?.y || 0;
                  if (offsetY < 0) {
                    // Block negative scroll to prevent pull-to-refresh
                    return;
                  }
                  handleScroll(event);
                  handleMapScroll(event);
                }}
                scrollEventThrottle={16}
                onMomentumScrollEnd={handleScrollEnd}
                tabStyle={styles.tabStyle}
                tabUnderlineStyle={styles.tabUnderlineStyle}
                textStyle={styles.textStyle}
                textActiveStyle={styles.textActiveStyle}
                header={headerComponent}
                firstIndex={firstIndex}
                useScroll={true}
                toTabsOnTab={true}
                oneTabHidden={true}
                tabsEnableAnimated={false}
                tabsEnableAnimatedUnderlineContentWidth={true}
                bounces={false}
                alwaysBounceVertical={false}
                refreshControl={disabledRefreshControl}
                overScrollMode="never"
              />
            </Animated.View>
          </Animated.View>
        )}
        {dbCartItems?.length > 0 && (
          <AnimatedReanimated.View
            style={[
              {
                paddingHorizontal: 16,
                bottom: insets.bottom,
                position: "absolute",
                right: 5,
                left: 5,
                zIndex: 10,
              },
              cartButtonAnimatedStyle,
            ]}
          >
            <GradientBtn
              disabled={false}
              title="Go to cart"
              handlePress={gotoCart}
              size={16}
              weight="600"
              color="#fff"
            />
          </AnimatedReanimated.View>
        )}

        {/* Bottom Kitchen Card - Appears as map is revealed */}
        <BottomKitchenCard
          selectedVendor={selectedVendor}
          vendorData={vendorData}
          storeInfo={storeInfo}
          storeDetail={storeDetail}
          activeButtons={activeButtons}
          onActionBtnPress={onActionBtnPress}
          onClose={
            Platform.OS === "android"
              ? () => {
                  androidSwipeDownTranslateY.value = withTiming(0, {
                    duration: 300,
                  });
                  androidBottomCardOpacity.value = withTiming(0, {
                    duration: 300,
                  });
                  androidBottomCardTranslateY.value = withTiming(100, {
                    duration: 300,
                  });
                }
              : closeMap
          }
          animatedStyle={
            Platform.OS === "android"
              ? androidBottomCardAnimatedStyle
              : {
                  opacity: bottomCardOpacity,
                  transform: [{ translateY: bottomCardTranslateY }],
                }
          }
          insets={insets}
          isAndroid={Platform.OS === "android"}
        />
      </View>
      <ActionModal
        visible={toastVisible}
        isFav={isFav}
        messageHeading={toastMessage}
        messageBody={toastMessageBody}
      />
      <BottomSheetModal
        visible={showModal}
        header={
          <Typography size={20} weight="700" color={Colors.white.dark}>
            About keyword
          </Typography>
        }
        onClose={() => setShowModal(false)}
        snapPoints={["55%"]}
        scrollable={true}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalImageContainer}>
            <Img />
          </View>

          <Typography size={16}>
            This page shows vendors and products related to the keyword you
            searched (e.g., Electrician). You can:
          </Typography>

          <View style={styles.modalRow}>
            <HeartIcon
              width={24}
              height={24}
              strokeColor={Colors.gray.medium}
            />
            <Typography size={16}>
              Like or share the keyword to revisit or send to others
            </Typography>
          </View>

          <View style={styles.modalRow}>
            <PhoneRingingIcon
              width={24}
              height={24}
              fill={Colors.gray.medium}
            />
            <Typography size={16}>
              Call or chat directly with vendors who offer products or services
              in this category
            </Typography>
          </View>

          <View style={styles.modalRow}>
            <ShopIconNew stroke={Colors.gray.medium} />
            <Typography size={16}>
              Compare options across vendors and products
            </Typography>
          </View>

          <Typography size={16} style={{ marginTop: 13 }}>
            Find what you need and connect instantly.
          </Typography>
        </View>
      </BottomSheetModal>
    </GestureHandlerRootView>
  );
};

export default UsersProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary.main,
  },
  headerContainer: {
    // backgroundColor: Colors.primary.main,
  },
  mapContainer: {
    position: "relative",
    height: 210,
  },
  backgroundMapContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    backgroundColor: Colors.primary.main,
    elevation: 9999,
  },
  backgroundMapWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    backgroundColor: Colors.primary.main,
  },
  mapCloseButton: {
    position: "absolute",
    top: 60,
    right: 16,
    width: 44,
    height: 44,
    backgroundColor: "#141414",
    borderRadius: 22,
    zIndex: 10000,
    justifyContent: "center",
    alignItems: "center",
  },
  vendorInfoContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    backgroundColor: Colors.primary.main,
    paddingTop: 0,
    paddingBottom: 16,
    columnGap: 16,
  },
  vendorImage: {
    width: 103,
    height: 100,
    borderRadius: 12,
  },
  vendorDetails: {
    flex: 1,
  },
  actionButtonsContainer: {
    width: 202,
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "column",
    alignItems: "center",
  },
  headerSpacer: {
    height: 20,
  },
  tabContent: {
    flex: 1,
    minHeight: height - 15,
    backgroundColor: Colors.primary.main,
    // paddingHorizontal: 12
  },
  productScrollContent: {
    flexDirection: "row",
    paddingBottom: 400,
    justifyContent: "space-between",
  },
  productColumn: {
    width: "48%",
  },
  tabsStyle: {
    height: 40,
    fontFamily: "Nunito-SemiBold",
    backgroundColor: Colors.primary.main,
    columnGap: 8,
  },
  modalContent: {
    paddingHorizontal: 0,
  },
  modalImageContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  modalRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
    paddingRight: 8,
    alignItems: "center",
  },
  tabUnderlineStyle: {
    backgroundColor: "#fff",
    height: 1,
  },
  textStyle: {
    color: "#8F8F8F",
    fontFamily: "Nunito-SemiBold",
    fontSize: 16,
    fontWeight: "400",
  },
  tabStyle: {
    backgroundColor: Colors.primary.main,
    borderBottomColor: "#22242f",
    borderBottomWidth: 0.01,
    width: "100%",
    fontFamily: "Nunito-SemiBold",
  },
  textActiveStyle: {
    color: "#F7F7F7",
    fontFamily: "Nunito-SemiBold",
    fontSize: 16,
    fontWeight: "700",
  },
  navPosition: {
    top: Platform.OS === "android" ? height * 0.047 : height * 0.051,
    zIndex: 10,
  },
  titleContainer: {
    flex: 1,
    paddingTop: height * 0.05,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    backgroundColor: Colors.primary.main,
    opacity: 1, // Force full opacity, disable fade animations
  },
  filterTabButton: {
    width: 40,
    height: 40,
    marginLeft: width * 0.15,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  bottomKitchenCard: {
    backgroundColor: "#141414",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  bottomKitchenCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomKitchenCardImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  bottomKitchenCardInfo: {
    flex: 1,
  },
  bottomKitchenCardActions: {
    flexDirection: "row",
    gap: 12,
  },
  bottomActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1C1C1C",
    justifyContent: "center",
    alignItems: "center",
  },
});