import useSafeNavigation from "@/hooks/useSafeNavigation";
import ScrollableTabView from "@itenl/react-native-scrollable-tabview";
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
  TouchableOpacity,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgUri } from "react-native-svg";

import Img from "@/assets/svgs/IMG.svg";
import Info from "@/assets/svgs/info-circle.svg";
import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import { CallIcon } from "@/components/icons/CallIcon";
import { CartNewIcon } from "@/components/icons/CartNewIcon";
import { ChatSvg } from "@/components/icons/Chat";
import EmptyState from "@/components/icons/EmptyState";
import ExpandArrows from "@/components/icons/ExpandArrows";
import { FilterIcon } from "@/components/icons/FilterIcons";
import { HeartIcon } from "@/components/icons/HeartIcon";
import PhoneRingingIcon from "@/components/icons/PhoneRingingIcon";
import { ShareIcon } from "@/components/icons/ShareIcon";
import { ShopIconNew } from "@/components/icons/ShopIconNew";
import { ActionModal } from "@/components/modals/ActionModal";
import { DeleteModal } from "@/components/modals/DeleteModal";
import VendorStoreMap from "@/components/screen-components/VendorStoreMap";
import AdvertComp from "@/components/ui/AdvertComp";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import { KitchenCard } from "@/components/ui/homeModules/KitchenCard";

import NetworkError from "@/components/ui/NetworkError";
import ProductAdvertComp from "@/components/ui/ProductAdvertComp";
import KitchenCardSkeletonLoader from "@/components/ui/skeletonLoaders/KitchenCardSkeltonLoader";
import ProductsTab from "@/components/ui/Vendor/ProductsTab";
import ReviewsTab from "@/components/ui/Vendor/ReviewsTab";
import ServicesTab from "@/components/ui/Vendor/ServicesTab";
import { Colors } from "@/constants/Colors";
import { useCall } from "@/contexts/CallContext";
import { appData, products } from "@/data/dummyData";
import useLikeProduct from "@/hooks/products/useLikeProduct";
import useGetKudibook from "@/hooks/store/useGetKudibook";
import useGetCategoryDetails from "@/hooks/useGetCategoryDetails";
import useGetKeywordsDetails from "@/hooks/useGetKeywordsDetails";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
const actionBtn = [
  { id: 1, label: "Like" },
  { id: 2, label: "Call" },
  { id: 3, label: "Chat" },
  { id: 4, label: "Share" },
];

const { height } = Dimensions.get("window");

// ✅ Move Header component OUTSIDE to prevent recreation
// Component to handle Image/SVG rendering with fallback
const ImageOrSvg = React.memo(({ uri, style }: { uri: string; style: any }) => {
  const [renderMode, setRenderMode] = React.useState<
    "image" | "svg" | "svg-fallback"
  >(() => {
    // Check if it's explicitly an SVG by extension - try SVG first
    const isExplicitSvg =
      uri?.toLowerCase().endsWith(".svg") ||
      uri?.toLowerCase().includes(".svg?");
    return isExplicitSvg ? "svg" : "image";
  });

  // If explicitly SVG, try SVG first
  if (renderMode === "svg" && uri) {
    return (
      <View style={[style, { width: 110, height: 110, overflow: "hidden" }]}>
        <SvgUri
          uri={uri}
          width={110}
          height={110}
          style={{ width: 110, height: 110 }}
          onError={() => {
            // If SVG fails, try Image instead
            setRenderMode("image");
          }}
        />
      </View>
    );
  }

  // If Image failed, try SVG as fallback
  if (renderMode === "svg-fallback" && uri) {
    return (
      <View style={[style, { width: 110, height: 110, overflow: "hidden" }]}>
        <SvgUri
          uri={uri}
          width={110}
          height={110}
          style={{ width: 110, height: 110 }}
        />
      </View>
    );
  }

  // Try Image first for all non-explicit SVG URLs
  return (
    <Image
      source={{ uri }}
      style={style}
      onError={() => {
        // If Image fails, try SVG as fallback
        if (renderMode === "image") {
          setRenderMode("svg-fallback");
        }
      }}
    />
  );
});
ImageOrSvg.displayName = "ImageOrSvg";

const Header = React.memo(function Header(props: {
  setShowModal: (v: boolean) => void;
  handleFilterPress: () => void;

  keyword: any;
  displayText: string;
  expanded: boolean;
  setExpanded: (v: boolean) => void;
  actionBtn: any[];
  activeButtons: number[];
  onActionBtnPress: (id: number) => void;
  fullText: string;
}) {
  const {
    keyword,
    displayText,
    expanded,
    setExpanded,
    actionBtn,
    activeButtons,
    onActionBtnPress,
    fullText,
  } = props;

  keyword;
  const words = fullText.split(" ");

  return (
    <View>
      {/* Map Section */}
      <View style={styles.mapContainer}>
        <LinearGradient
          colors={[
            "rgba(0,0,0,0.1)",
            "rgba(14,14,14,0.7)",
            Colors.primary.main,
          ]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[StyleSheet.absoluteFill]}
        />
      </View>

      <View style={styles.vendorInfoContainer}>
        <ImageOrSvg
          uri={keyword?.image_url || keyword?.icon || appData.appLogo}
          style={styles.vendorImage}
        />

        <View style={styles.vendorDetails}>
          <Typography
            size={20}
            weight="700"
            style={{
              textTransform: "capitalize",
              color: Colors.white.mediumLight,
              fontFamily: "Nunito",
            }}
          >
            {keyword?.name ?? "Rice"}
          </Typography>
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
          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            {actionBtn.map((btn) => {
              const isActive = activeButtons.includes(btn.id);

              const renderIcon = () => {
                switch (btn.id) {
                  case 1:
                    return (
                      <HeartIcon width={24} height={24} strokeColor="#fff" />
                    );
                  case 2:
                    return <CallIcon width={24} height={24} fillColor="#fff" />;
                  case 3:
                    return (
                      <ChatSvg
                        width={24}
                        height={24}
                        fillColor="#fff"
                        strokeColor="#fff"
                      />
                    );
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
                  style={[styles.actionButton, { opacity: isActive ? 1 : 0.7 }]}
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

      {/* <View style={styles.headerSpacer} /> */}
    </View>
  );
});

const KeywordDetails = () => {
  const { keywordData, id, category_id } = useLocalSearchParams();
  const { longitude, latitude } = useSelector((state: RootState) => state.user);
  const { navigate } = useSafeNavigation();
  const keyword = keywordData ? JSON.parse(keywordData as string) : {};

  // Derive category_id: from params, or from keywordData (store_category_id for keywords, id for categories)
  const effectiveCategoryId =
    category_id ||
    keyword?.store_category_id?.toString() ||
    (keyword?.id && !id ? keyword.id.toString() : undefined);

  // Check network connectivity
  const networkStatus = useNetworkStatus();
  const isOffline =
    !networkStatus.isConnected || networkStatus.isInternetReachable === false;

  // Track loading time to detect slow internet
  const [loadingStartTime, setLoadingStartTime] = useState<number | null>(null);
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const SLOW_CONNECTION_THRESHOLD = 8000; // 8 seconds
  const { data: categoryData, isPending: isCategoryPending } =
    useGetCategoryDetails(effectiveCategoryId as string);
  const {
    data: perKeywordData,
    isPending,
    isError,
    error,
    refetch,
  } = useGetKeywordsDetails({
    id: id as string,
    lat: latitude,
    lng: longitude,
  });
  const { getKudibook } = useGetKudibook();

  // Like product functionality
  const { mutate: likeProduct } = useLikeProduct();
  const handleLikeProduct = useCallback(
    (id: string) => {
      likeProduct(id);
    },
    [likeProduct]
  );

  // Share functionality for inviting vendors
  const handleShareInvite = useCallback(async () => {
    try {
      const keywordName = keyword?.name || "this category";
      const shareMessage =
        `Join KudiCall and become a vendor! 🛍️\n\n` +
        `I'm exploring ${keywordName} on KudiCall and I think you'd be a great fit!\n\n` +
        `Download KudiCall to start selling your products and services.\n\n` +
        `Let's grow together! 💪`;

      const result = await Share.share({
        message: shareMessage,
        title: "Invite Vendor to KudiCall",
      });

      if (result.action === Share.sharedAction) {
        // Success - toast will be shown if needed
      } else if (result.action === Share.dismissedAction) {
        // User dismissed - no action needed
      }
    } catch (error: any) {
      console.error("Error sharing invite:", error);
      // Optionally show error toast if showToast is available
    }
  }, [keyword?.name]);

  // Extract all services from all vendors
  const allServices = useMemo(() => {
    const vendors = categoryData?.data?.vendors ?? [];
    const services: any[] = [];

    vendors.forEach((vendor: any) => {
      if (vendor?.services && Array.isArray(vendor.services)) {
        vendor.services.forEach((service: any) => {
          services.push({
            ...service,
            store: vendor?.store, // Include store info with each service
          });
        });
      }
    });

    return services;
  }, [categoryData?.data?.vendors]);

  // Extract all reviews from all vendors
  const allReviews = useMemo(() => {
    const vendors = categoryData?.data?.vendors ?? [];
    const reviews: any[] = [];

    vendors.forEach((vendor: any) => {
      if (vendor?.reviews?.reviews && Array.isArray(vendor.reviews.reviews)) {
        vendor.reviews.reviews.forEach((review: any) => {
          reviews.push({
            ...review,
            store: vendor?.store, // Include store info with each review
          });
        });
      }
    });

    return reviews;
  }, [categoryData?.data?.vendors]);

  // Extract all products from all vendors
  const allProducts = useMemo(() => {
    const vendors = categoryData?.data?.vendors ?? [];
    const products: any[] = [];

    vendors.forEach((vendor: any) => {
      if (vendor?.products && Array.isArray(vendor.products)) {
        vendor.products.forEach((product: any) => {
          products.push({
            ...product,
            store: vendor?.store, // Include store info with each product
          });
        });
      }
    });

    return products;
  }, [categoryData?.data?.vendors]);

  // Get keyword name from multiple possible sources - use perKeywordData when available

  // Track loading start time
  React.useEffect(() => {
    if (isPending && !loadingStartTime) {
      setLoadingStartTime(Date.now());
      setIsSlowConnection(false);
    } else if (!isPending && loadingStartTime) {
      setLoadingStartTime(null);
      setIsSlowConnection(false);
    }
  }, [isPending, loadingStartTime]);

  // Detect slow connection
  React.useEffect(() => {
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

  // Create a synthetic error if offline and no data
  const offlineError =
    isOffline && !perKeywordData
      ? {
          code: "ERR_NETWORK",
          message: "No internet connection",
          isAxiosError: true,
        }
      : null;

  // Create slow connection error
  const slowConnectionError =
    isSlowConnection && isPending && !perKeywordData
      ? {
          code: "ECONNABORTED",
          message: "Connection is taking too long. Your internet may be slow.",
          isAxiosError: true,
        }
      : null;

  // Use offline error if offline, then slow connection error, otherwise use actual error
  const displayError = offlineError || slowConnectionError || error;
  const shouldShowError = isOffline || isSlowConnection || isError;

  const [activeButtons, setActiveButtons] = useState<number[]>([]);
  const [toastVisible, setToastVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  // State for ProductAdvertComp removal confirmation modals
  const [showProductAdvertRemoveModal, setShowProductAdvertRemoveModal] =
    useState(false);
  const [showServiceAdvertRemoveModal, setShowServiceAdvertRemoveModal] =
    useState(false);
  // State for showing adverts in each tab
  const [showVendorAdvert, setShowVendorAdvert] = useState(true);
  const [showProductAdvert, setShowProductAdvert] = useState(true);
  const [showServiceAdvert, setShowServiceAdvert] = useState(true);
  const [toastMessage, setToastMessage] = useState("");
  const [toastMessageBody, setToastMessageBody] = useState("");
  const [isFav, setIsFav] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isMapRevealed, setIsMapRevealed] = useState(false);
  const [canSwipeDown, setCanSwipeDown] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const insets = useSafeAreaInsets();
  const { callActive } = useCall();

  // Animation value for bottom sheet-like swipe down
  const translateY = useRef(new Animated.Value(0)).current;
  const isMapRevealedRef = useRef(false);
  const currentTranslateY = useRef(0);
  const panStartY = useRef(0);
  const lastScrollY = useRef(0);

  // Animation values for bottom card
  const bottomCardOpacity = useRef(new Animated.Value(0)).current;
  const bottomCardTranslateY = useRef(new Animated.Value(100)).current;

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

  // Update bottom card visibility based on map reveal progress
  useEffect(() => {
    // Listen to translateY changes to sync with map reveal animation
    const listenerId = translateY.addListener(({ value }) => {
      const screenHeight = Dimensions.get("window").height;
      // Calculate progress: 0 when map is hidden, 1 when fully revealed
      const progress = Math.min(Math.max(value / screenHeight, 0), 1);

      // Make card appear earlier and more sharply - start showing at 10% reveal
      const appearThreshold = 0.1;
      let cardProgress = 0;

      if (progress >= appearThreshold) {
        // Use linear interpolation for immediate, sharp appearance
        const normalizedProgress =
          (progress - appearThreshold) / (1 - appearThreshold);
        // Linear interpolation - appears immediately and smoothly
        cardProgress = Math.min(normalizedProgress * 1.2, 1); // Slight multiplier for faster appearance
      }

      // Animate bottom card based on map reveal progress
      const targetOpacity = cardProgress;
      const targetTranslateY = (1 - cardProgress) * 100; // Slide up as map reveals

      bottomCardOpacity.setValue(targetOpacity);
      bottomCardTranslateY.setValue(targetTranslateY);
    });

    return () => {
      translateY.removeListener(listenerId);
    };
  }, [translateY, bottomCardOpacity, bottomCardTranslateY]);

  // ✅ Use useRef instead of useState to prevent rerenders
  const activeTabRef = useRef(0);
  const fullText =
    keyword?.description ||
    perKeywordData?.data?.keyword?.description ||
    "Explore rice across stores—compare prices and menus, filter by rating or tasty snacks & more unique flavor to satisfy yourself through out the weekkend.";
  const words = fullText.split(" ");
  const shortText = words.slice(0, 10).join(" ");

  const displayText = expanded
    ? fullText
    : shortText + (words.length > 10 ? "..." : "");

  const scrollableTabViewRef = useRef<any>(null);
  const [firstIndex] = useState(0);

  // Android-specific swipe-down gesture handlers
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
      .minDistance(5)
      .activeOffsetY(5)
      .failOffsetY(-5)
      .failOffsetX(30)
      .enabled(true)
      .shouldCancelWhenOutside(false)
      .withTestId("android-swipe-down-header")
      .onStart(() => {
        "worklet";
        if (!isAtTop.value || isMapRevealedShared.value) {
          return;
        }
        androidPrevTranslateY.value = androidSwipeDownTranslateY.value;
        runOnJS(disableScrolling)();
      })
      .onUpdate((event) => {
        "worklet";
        if (
          isAtTop.value &&
          !isMapRevealedShared.value &&
          event.translationY > 0
        ) {
          const maxTranslation = height;
          const currentTranslation = Math.min(
            androidPrevTranslateY.value + event.translationY,
            maxTranslation
          );
          androidSwipeDownTranslateY.value = currentTranslation;

          const progress = Math.min(currentTranslation / height, 1);
          androidBottomCardOpacity.value = progress;
          androidBottomCardTranslateY.value = (1 - progress) * 100;
        } else if (event.translationY < -10) {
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
        runOnJS(enableScrolling)();

        const swipeThreshold = 120;
        const velocityThreshold = 800;
        const shouldNavigate =
          event.translationY > swipeThreshold ||
          (event.translationY > 60 && event.velocityY > velocityThreshold);

        if (shouldNavigate && event.translationY > 0) {
          androidSwipeDownTranslateY.value = withSpring(height, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardOpacity.value = withSpring(1, {
            damping: 15,
            stiffness: 150,
          });
          androidBottomCardTranslateY.value = withSpring(0, {
            damping: 15,
            stiffness: 150,
          });
        } else {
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
        runOnJS(enableScrolling)();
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

  // ✅ Memoize callbacks to prevent recreation
  const handleSetExpanded = useCallback((value: boolean) => {
    setExpanded(value);
  }, []);

  const handleSetShowModal = useCallback((value: boolean) => {
    setShowModal(value);
  }, []);

  // Handle button press (like, call, chat, share)
  const onActionBtnPress = useCallback(
    (id: number) => {
      setActiveButtons((prev) =>
        prev?.includes(id)
          ? prev?.filter((btnId) => btnId !== id)
          : [...prev, id]
      );

      // Chat button (id: 3) - Navigate to ChatBoard with category info
      if (id === 3) {
        const navParams = {
          chatId: effectiveCategoryId,
          chatType: "category",
          storeCategoryId: effectiveCategoryId,
          recipientName: keyword?.name || categoryData?.data?.name || "Category",
          data: JSON.stringify({
            ...keyword,
            isCategory: true,
            store_category_id: effectiveCategoryId,
          }),
        };
        router.push({
          pathname: "/(chats)/ChatBoard",
          params: navParams,
        });
      }

      // Share button (id: 4) - Call handleShareInvite
      if (id === 4) {
        handleShareInvite();
      }

      // Like/Favorite button (id: 1)
      if (id === 1) {
        const isActive = activeButtons.includes(id);
        const message = isActive
          ? "Removed from favorites"
          : "Added to favorites";
        const isFav = !isActive;
        const messageBody = !isActive
          ? "You've favourited this keyword. We will notify you on every change around this keyword."
          : "You've removed this keyword from your favourite. We will not notify you on changes around this keyword.";

        setToastMessage(message);
        setIsFav(isFav);
        setToastMessageBody(messageBody);
        setToastVisible(true);
        // setTimeout(() => setToastVisible(false), 1500);
      }
    },
    [keyword, activeButtons, handleShareInvite, effectiveCategoryId, categoryData?.data?.name]
  );

  // Handle filter button press
  const handleFilterPress = useCallback(() => {
    // Determine which filter to show based on active tab
    switch (activeTabRef.current) {
      case 0: // Vendors
        navigate("/(call)/KeywordFilter");
        break;
      case 1: // Products
        navigate("/(call)/ProductFilter");
        break;
      default:
        navigate("/(call)/KeywordFilter");
    }
  }, []);

  // Split products into 2 columns
  const leftColumn: any[] = [];
  const rightColumn: any[] = [];
  products.forEach((item, index) => {
    if (index % 2 === 0) leftColumn.push({ ...item, index });
    else rightColumn.push({ ...item, index });
  });

  // Close map function
  const closeMap = useCallback(() => {
    if (Platform.OS === "ios") {
      setCanSwipeDown(false);
      translateY.stopAnimation();
      translateY.flattenOffset();
      translateY.setValue(0);
      translateY.setOffset(0);
      setIsMapRevealed(false);
      currentTranslateY.current = 0;
      setTimeout(() => setCanSwipeDown(true), 200);
    } else {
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

    // iOS: Use closeMap
    closeMap();
  }, [height, closeMap]);

  // Handle scroll for pagination and gesture enabling
  const handleScroll = useCallback((event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    // Update scrollY for other animations
    const scrollOffset = contentOffset.y;
    lastScrollY.current = scrollOffset;
  }, []);

  // Get stores from Kudibook (instead of nearby stores) - exactly as in UsersProfile
  const kudibookStores = useMemo(() => {
    if (!getKudibook?.data?.categories) return [];

    // Flatten all stores from all categories
    const allStores = getKudibook.data.categories.flatMap(
      (category: any) => category.stores || []
    );

    return allStores;
  }, [getKudibook]);

  // Transform kudibook stores to map markers format - exactly as in UsersProfile
  const nearbyVendors = useMemo(() => {
    // Use only Kudibook stores
    const allStores = kudibookStores || [];

    if (!allStores || !Array.isArray(allStores) || allStores.length === 0) {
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
        const isNotCurrentStore = vendor?.id?.toString() !== id?.toString();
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
  }, [kudibookStores, id, getKudibook]);

  // ✅ Memoize MapMemo for header

  // Calculate center point based on vendors if available, otherwise use user location
  const mapCenter = useMemo(() => {
    if (nearbyVendors.length > 0) {
      // Calculate center from all vendors
      const latitudes = nearbyVendors.map((v) => v.latitude);
      const longitudes = nearbyVendors.map((v) => v.longitude);
      return {
        latitude: (Math.min(...latitudes) + Math.max(...latitudes)) / 2,
        longitude: (Math.min(...longitudes) + Math.max(...longitudes)) / 2,
      };
    }
    return { latitude, longitude };
  }, [nearbyVendors, latitude, longitude]);

  // Background map for full screen swipe reveal
  const backgroundMapComponent = useMemo(
    () => (
      <View style={styles.backgroundMapWrapper}>
        <VendorStoreMap
          latitude={mapCenter.latitude}
          longitude={mapCenter.longitude}
          height={height}
          vendors={nearbyVendors}
          onMarkerPress={(marker: any) => {
            // Find the full vendor data from nearbyVendors or use marker data
            if (marker.id === "main-store") {
              // For keyword details, main-store is the calculated center point
              // Select the first vendor or show keyword location
              const firstVendor =
                nearbyVendors.length > 0 ? nearbyVendors[0] : null;
              setSelectedVendor(
                firstVendor || {
                  id: "center",
                  title: keyword?.name || "Keyword Location",
                  latitude: mapCenter.latitude,
                  longitude: mapCenter.longitude,
                }
              );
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
      mapCenter.latitude,
      mapCenter.longitude,
      height,
      nearbyVendors,
      keyword?.name,
    ]
  );

  // ✅ Memoize actionBtn array
  const actionBtnMemo = useMemo(() => actionBtn, []);

  // Handle close map functions
  const handleCloseMapIOS = useCallback(
    (shouldClose: boolean, velocity?: number) => {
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
      const revealThreshold = height * 0.15;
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

  // PanResponder for drag down gesture (iOS only)
  const panResponder = useRef(
    PanResponder.create({
      // iOS: Don't capture on start - let ScrollView handle initial touches
      // Android: Disabled - no swipe down functionality
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      // Only capture when we detect a downward swipe at the top (iOS only)
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Disable for Android
        if (Platform.OS === "android") {
          return false;
        }
        // iOS: Only handle if at top of scroll and can swipe down
        if ((canSwipeDown || isMapRevealed) && lastScrollY.current <= 0) {
          const { dy } = gestureState;
          // iOS: Only capture downward swipes with sufficient movement (10px)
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
        panStartY.current = currentTranslateY.current;
        translateY.setOffset(panStartY.current);
        translateY.setValue(0);
      },
      onPanResponderMove: (evt, gestureState) => {
        const { dy } = gestureState;
        const newValue = panStartY.current + dy;

        if (isMapRevealedRef.current && dy > 0) {
          const overshoot = newValue - height;
          const resistance =
            overshoot > 0 ? height + overshoot * 0.25 : newValue;
          translateY.setValue(Math.max(0, resistance) - panStartY.current);
          currentTranslateY.current = Math.max(0, resistance);
        } else if (!isMapRevealedRef.current && dy > 0) {
          const overshoot = newValue - height;
          const resistance =
            overshoot > 0 ? height + overshoot * 0.25 : newValue;
          const clampedValue = Math.max(0, Math.min(height * 1.15, resistance));
          const relativeValue = clampedValue - panStartY.current;
          translateY.setValue(Math.max(0, relativeValue));
          currentTranslateY.current = clampedValue;
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        const { dy, vy } = gestureState;
        const currentValue = currentTranslateY.current;
        const velocity = vy * 1000;

        translateY.flattenOffset();

        // Always re-enable scrolling on release
        if (scrollableTabViewRef.current) {
          const scrollView = scrollableTabViewRef.current.getScrollView?.();
          if (scrollView) {
            scrollView.setNativeProps({ scrollEnabled: true });
          }
        }

        if (isMapRevealedRef.current) {
          if (Platform.OS === "ios") {
            handleCloseMapIOS(true, velocity);
          } else {
            handleCloseMapAndroid(currentValue);
          }
        } else {
          handleRevealMap(currentValue, dy);
        }
      },
      onPanResponderTerminate: (evt, gestureState) => {
        // Always re-enable scrolling if gesture is terminated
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

      if (Platform.OS === "ios") {
        if (isMapRevealed && !canSwipeDown) {
          return;
        }
      }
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

  const animatedStyle = {
    transform: [{ translateY }],
  };

  // Tab Components - wrap in useCallback to prevent recreating on every render
  const Vendor = useCallback(() => {
    const vendorData =
      perKeywordData?.data.stores ?? categoryData?.data?.vendors ?? [];
    const hasData = Array.isArray(vendorData) && vendorData.length > 0;
    const isEmpty = Array.isArray(vendorData) && vendorData.length === 0;

    return (
      <View style={[styles.tabContent]}>
        <View
          style={{
            opacity: showVendorAdvert ? 1 : 0,
            height: showVendorAdvert ? "auto" : 0,
            overflow: "hidden",
            marginBottom: showVendorAdvert ? 0 : 0,
          }}
        >
          <AdvertComp
            handlePress={() => setShowVendorAdvert(false)}
            description="You've created a store, complete KYC to be visible on kudibook"
            modalDescription="Are you sure you want to remove this advertisement from the Vendors tab? This will only affect the Vendors tab."
          />
        </View>
        <FlatList
          scrollEnabled={false}
          contentContainerStyle={{ paddingBottom: 200,  }}
          data={vendorData}
          renderItem={({ item, index }) => {
            const stores = vendorData;
            const isLast = index === stores.length - 1;
            return (
              <KitchenCard
                onCallPress={() =>
                  router.push({
                    pathname: "/(buy)/BeforeYouCall",
                    params: {
                      callee_id: item?.store?.id || item?.id,
                      call_type: "audio",
                      call_ui_type: "store",
                      id_type: "store_id",
                      callee_name: item?.store?.name || item?.store_name || item?.name || undefined,
                    },
                  })
                }
                onPress={() =>
                  navigate({
                    pathname: "/(call)/UsersProfile",
                    params: {
                      vendor: JSON.stringify(item),
                      id: item?.store?.id || item?.id,
                    },
                  })
                }
                lastChild={isLast}
                key={item?.store?.id || item?.id}
                data={item}
              />
            );
          }}
          ListEmptyComponent={
            // Show network error only if there's an actual error AND we're not just showing an empty array
            shouldShowError && !isEmpty && !hasData ? (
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
                    if (isOffline) {
                      refetch();
                    } else {
                      refetch();
                    }
                  }}
                  compact={false}
                />
              </View>
            ) : isPending && !isOffline && !hasData ? (
              <View style={{ marginTop: 12 }}>
                <KitchenCardSkeletonLoader />
              </View>
            ) : (
              <View style={{ alignItems: "center", marginTop: 50, gap: 12 }}>
                <EmptyState />
                <View style={{ alignItems: "center", gap: 4 }}>
                  <Typography size={16}>There are no vendors here,</Typography>
                  <Typography size={16}>
                    invite vendors you know to join KudiCall
                  </Typography>
                </View>
                <AppButton
                  title="Invite vendor"
                  style={{ width: 160 }}
                  handlePress={handleShareInvite}
                />
              </View>
            )
          }
        />
      </View>
    );
  }, [
    perKeywordData?.data.stores,
    categoryData?.data?.vendors,
    shouldShowError,
    displayError,
    isOffline,
    refetch,
    isPending,
    handleShareInvite,
  ]);
  (Vendor as React.ComponentType).displayName = "Vendor";

  // Stable callbacks for ProductAdvertComp
  const handleProductAdvertClick = useCallback(() => {
    setShowProductAdvertRemoveModal(true);
  }, []);

  const handleProductActionClick = useCallback(() => {
    router.push("/(product)/AddProduct");
  }, []);

  const handleServiceAdvertClick = useCallback(() => {
    setShowServiceAdvertRemoveModal(true);
  }, []);

  const handleServiceActionClick = useCallback(() => {
    router.push("/(product)/AddServices");
  }, []);

  // Memoized Product Item Component with like functionality
  const Product = useCallback(() => {
    const productData = perKeywordData?.data?.products ?? allProducts;
    // Only show error if there's an actual error AND we have no data from any source
    const hasActualError = !!(
      shouldShowError &&
      displayError &&
      productData.length === 0 &&
      allProducts.length === 0
    );

    return (
      <View style={styles.tabContent}>
        <View
          style={{
            opacity: showProductAdvert ? 1 : 0,
            height: showProductAdvert ? "auto" : 0,
            overflow: "hidden",
            marginBottom: 0,
          }}
        >
          <ProductAdvertComp
            onActionBtnClick={handleProductActionClick}
            handlePress={handleProductAdvertClick}
            actionText="Add product"
            title="Grow your sales fast"
            description="Add your products, customers are calling."
            description2="calling you're missing sales!"
            rightSpace={-120}
          />
        </View>
        <ProductsTab
          products={productData}
          isPending={isPending}
          isFetching={false}
          hasNextPage={false}
          isOffline={isOffline}
          shouldShowError={hasActualError}
          displayError={displayError}
          onLikeProduct={handleLikeProduct}
          onRefetch={refetch}
          onInviteVendor={handleShareInvite}
          navigate={navigate}
          showSearchBar={false}
          showCategoryTabs={false}
          showInviteButton={true}
          useMasonryList={true}
          emptyStateMarginTop={70}
        />
      </View>
    );
  }, [
    perKeywordData?.data.products,
    allProducts,
    handleLikeProduct,
    shouldShowError,
    displayError,
    isOffline,
    refetch,
    isPending,
    handleShareInvite,
    navigate,
    handleProductActionClick,
    handleProductAdvertClick,
  ]);
  (Product as React.ComponentType).displayName = "Product";

  const Review = useCallback(() => {
    return (
      <View style={styles.tabContent}>
        <ReviewsTab reviews={allReviews} emptyStateMarginTop={140} />
      </View>
    );
  }, [allReviews]);
  (Review as React.ComponentType).displayName = "Review";

  const Services = useCallback(() => {
    // Only show error if there's an actual error AND we have no services
    const hasActualError = !!(
      shouldShowError &&
      displayError &&
      allServices.length === 0
    );

    return (
      <View style={styles.tabContent}>
        <View
          style={{
            opacity: showServiceAdvert ? 1 : 0,
            height: showServiceAdvert ? "auto" : 0,
            overflow: "hidden",
            marginBottom: showServiceAdvert ? 16 : 0,
          }}
        >
          <ProductAdvertComp
            bgColor="#B77B1F"
            onActionBtnClick={handleServiceActionClick}
            handlePress={handleServiceAdvertClick}
            rightSpace={-159}
            description="List your service and connect with"
            description2="customers who need your skills."
            actionText="Add service"
            title="Turn your skill to real cash"
            imageUrl="https://res.cloudinary.com/dlmrfu7uw/image/upload/v1764859429/img_bg_gosfj9.png"
          />
        </View>
        <ServicesTab
          services={allServices}
          isPending={isPending}
          isFetching={false}
          isFetchingNextPage={false}
          hasNextPage={false}
          isOffline={isOffline}
          shouldShowError={hasActualError}
          displayError={displayError}
          onRefetch={refetch}
          onInviteVendor={handleShareInvite}
          navigate={navigate}
          showSearchBar={false}
          showCategoryTabs={false}
          showInviteButton={true}
          useMasonryList={true}
          emptyStateMarginTop={80}
        />
      </View>
    );
  }, [
    allServices,
    navigate,
    shouldShowError,
    displayError,
    isOffline,
    refetch,
    isPending,
    handleShareInvite,
    handleServiceActionClick,
    handleServiceAdvertClick,
  ]);
  (Services as React.ComponentType).displayName = "Services";

  // Calculate total stores count from both sources
  const totalStoresCount = useMemo(() => {
    const stores =
      perKeywordData?.data?.stores ?? categoryData?.data?.vendors ?? [];
    return stores.length;
  }, [perKeywordData?.data?.stores, categoryData?.data?.vendors]);

  // ✅ Mems array
  const stacks = useMemo(
    () => [
      { screen: Vendor, tabLabel: `Vendors (${totalStoresCount})` },
      {
        screen: Product,
        tabLabel: `Products (${perKeywordData?.data?.products?.length ?? allProducts.length})`,
      },
      { screen: Services, tabLabel: `Services (${allServices.length})` },
      { screen: Review, tabLabel: `Reviews (${allReviews.length})` },
    ],
    [
      Vendor,
      Product,
      Services,
      Review,
      totalStoresCount,
      perKeywordData?.data?.products?.length,
      allProducts.length,
      allServices.length,
      allReviews.length,
    ]
  );

  const handleTabChange = useCallback((index: number, tabLabel: string) => {
    // Update ref without triggering rerender
    activeTabRef.current = index;
  }, []);

  // ✅ Memoize callbacks
  const TitleComponent = useCallback(() => {
    return (
      <View
        style={[
          styles.titleContainer,
          {
            pointerEvents: "box-none",
            alignItems: "flex-start",
            justifyContent: "flex-start",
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
            textAlign: "left",
            opacity: 1, // Force full opacity
            paddingBottom: 0,
            marginBottom: 0,
          }}
        >
          {keyword?.name ?? "Keyword"}
        </Typography>
      </View>
    );
  }, [keyword?.name]);
  (TitleComponent as React.ComponentType).displayName = "TitleComponent";

  // ✅ Memoize static props
  const tabWrapStyle = useMemo(() => ({ flex: 1, paddingLeft: 16 }), []);
  const mappingProps = useMemo(() => ({ rootTime: Date.now() }), []);

  // ✅ Memoize header component with proper dependencies
  const headerComponent = useMemo(() => {
    const headerContent = (
      <Header
        setShowModal={handleSetShowModal}
        handleFilterPress={handleFilterPress}
        keyword={keyword}
        displayText={displayText}
        expanded={expanded}
        setExpanded={handleSetExpanded}
        actionBtn={actionBtnMemo}
        activeButtons={activeButtons}
        onActionBtnPress={onActionBtnPress}
        fullText={fullText}
      />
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
    handleSetShowModal,
    handleFilterPress,

    displayText,
    expanded,
    handleSetExpanded,
    actionBtnMemo,
    activeButtons,
    onActionBtnPress,
    fullText,
    androidSwipeDownGesture,
  ]);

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

  // Get vendor and product counts - combine both data sources
  const allStores =
    perKeywordData?.data?.stores ?? categoryData?.data?.vendors ?? [];
  const vendorCount = allStores.length;
  const productCount =
    perKeywordData?.data?.products?.length ?? allProducts.length;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* Fixed Background Map - Always visible, revealed when swiping down */}
        {backgroundMapComponent}

        {/* Fixed Top Navigation - Back Button and Icons */}
        <View
          className="flex-row justify-between items-center absolute w-full px-4"
          style={[
            styles.navPosition,
            {
              top: callActive
                ? Platform.OS === "android"
                  ? height * 0.02
                  : height * 0.02
                : Platform.OS === "android"
                  ? height * 0.047
                  : height * 0.051,
            },
          ]}
        >
          <BackButton
            handlePress={() => router.back()}
            otherStyles="bg-[#141414]"
          />
          <View className="flex-row items-center gap-x-3">
            <TouchableOpacity
              onPress={() => setShowModal(true)}
              className={`bg-[#141414] flex items-center justify-center w-10 h-10 rounded-full`}
            >
              <Info />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={toggleMap}
              className={`bg-[#141414] flex items-center justify-center w-10 h-10 rounded-full`}
            >
              <ExpandArrows />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleFilterPress}
              style={styles.tabBarFilterButton}
            >
              <FilterIcon />
            </TouchableOpacity>
          </View>
        </View>

        {Platform.OS === "android" ? (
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
                  style: { opacity: 1 }, // Force full opacity
                  interpolateOpacity: {
                    inputRange: [0, 1],
                    outputRange: [1, 1], // Always output 1 (no fade)
                  },
                  interpolateHeight: {}, // Keep default height behavior
                }}
                ref={scrollableTabViewRef}
                onTabviewChanged={handleTabChange}
                onScroll={(event: any) => {
                  const offsetY = event.nativeEvent?.contentOffset?.y || 0;
                  if (offsetY < 0) {
                    return;
                  }
                  handleScroll(event);
                  handleMapScroll(event);
                }}
                scrollEventThrottle={16}
                mappingProps={mappingProps}
                stacks={stacks}
                tabWrapStyle={tabWrapStyle}
                tabActiveOpacity={1}
                enableCachePage={true}
                lazy={true}
                tabsStyle={styles.tabsStyle}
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
              animatedStyle,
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
                  style: { opacity: 1 },
                  interpolateOpacity: {
                    inputRange: [0, 1],
                    outputRange: [1, 1],
                  },
                  interpolateHeight: {},
                }}
                ref={scrollableTabViewRef}
                onTabviewChanged={handleTabChange}
                onScroll={(event: any) => {
                  const offsetY = event.nativeEvent?.contentOffset?.y || 0;
                  if (offsetY < 0) {
                    return;
                  }
                  handleScroll(event);
                  handleMapScroll(event);
                }}
                scrollEventThrottle={16}
                mappingProps={mappingProps}
                stacks={stacks}
                tabWrapStyle={tabWrapStyle}
                tabActiveOpacity={1}
                enableCachePage={true}
                lazy={true}
                tabsStyle={styles.tabsStyle}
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

        {/* Bottom Info Card - Shows vendor and product counts */}
        {Platform.OS === "android" ? (
          <AnimatedReanimated.View
            style={[
              {
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 10000,
                elevation: 10000,
                width: "100%",
              },
              androidBottomCardAnimatedStyle,
            ]}
            pointerEvents="box-none"
          >
            <Pressable
              style={[
                styles.bottomInfoCard,
                { paddingBottom: Math.max(insets.bottom, 12) },
              ]}
              pointerEvents="auto"
              onPress={toggleMap}
            >
              <View style={styles.bottomInfoCardContent}>
                <View style={styles.bottomInfoCardInfo}>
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
                    {keyword?.name ?? "Keyword"}
                  </Typography>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 8,
                      gap: 16,
                    }}
                  >
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <ShopIconNew
                        stroke={Colors.gray.medium}
                        width={16}
                        height={16}
                      />
                      <Typography
                        size={14}
                        weight="400"
                        style={{
                          color: Colors.gray.medium,
                          fontFamily: "Nunito",
                          marginLeft: 6,
                        }}
                      >
                        {vendorCount} {vendorCount === 1 ? "Vendor" : "Vendors"}
                      </Typography>
                    </View>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <CartNewIcon
                        width={16}
                        height={16}
                        strokeColor={Colors.gray.medium}
                      />
                      <Typography
                        size={14}
                        weight="400"
                        style={{
                          color: Colors.gray.medium,
                          fontFamily: "Nunito",
                          marginLeft: 6,
                        }}
                      >
                        {productCount}{" "}
                        {productCount === 1 ? "Product" : "Products"}
                      </Typography>
                    </View>
                  </View>
                </View>
              </View>
            </Pressable>
          </AnimatedReanimated.View>
        ) : (
          <Animated.View
            style={[
              {
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 10000,
                elevation: 10000,
                width: "100%",
              },
              {
                opacity: bottomCardOpacity,
                transform: [{ translateY: bottomCardTranslateY }],
              },
            ]}
            pointerEvents="box-none"
          >
            <Pressable
              style={[
                styles.bottomInfoCard,
                { paddingBottom: Math.max(insets.bottom, 12) },
              ]}
              pointerEvents="auto"
              onPress={closeMap}
            >
              <View style={styles.bottomInfoCardContent}>
                <View style={styles.bottomInfoCardInfo}>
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
                    {keyword?.name ?? "Keyword"}
                  </Typography>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 8,
                      gap: 16,
                    }}
                  >
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <ShopIconNew
                        stroke={Colors.gray.medium}
                        width={16}
                        height={16}
                      />
                      <Typography
                        size={14}
                        weight="400"
                        style={{
                          color: Colors.gray.medium,
                          fontFamily: "Nunito",
                          marginLeft: 6,
                        }}
                      >
                        {vendorCount} {vendorCount === 1 ? "Vendor" : "Vendors"}
                      </Typography>
                    </View>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <CartNewIcon
                        width={16}
                        height={16}
                        strokeColor={Colors.gray.medium}
                      />
                      <Typography
                        size={14}
                        weight="400"
                        style={{
                          color: Colors.gray.medium,
                          fontFamily: "Nunito",
                          marginLeft: 6,
                        }}
                      >
                        {productCount}{" "}
                        {productCount === 1 ? "Product" : "Products"}
                      </Typography>
                    </View>
                  </View>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        )}

        {/* Modals */}
        <ActionModal
          visible={toastVisible}
          isFav={isFav}
          onClose={() => setToastVisible(false)}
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
          snapPoints={["65%"]}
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
                Call or chat directly with vendors who offer products or
                services in this category
              </Typography>
            </View>

            <View style={styles.modalRow}>
              <ShopIconNew stroke={Colors.gray.medium} />
              <Typography size={16}>
                Compare options across vendors and products
              </Typography>
            </View>

            <Typography size={16} style={{ marginTop: 13, paddingBottom: 100 }}>
              Find what you need and connect instantly.
            </Typography>
          </View>
        </BottomSheetModal>

        {/* Product Advert Removal Confirmation Modal */}
        <DeleteModal
          visible={showProductAdvertRemoveModal}
          onClose={() => setShowProductAdvertRemoveModal(false)}
          onDelete={() => {
            setShowProductAdvert(false);
            setShowProductAdvertRemoveModal(false);
          }}
          title="Remove advertisement?"
          description="Are you sure you want to remove this advertisement from the Products tab? This will only affect the Products tab."
        />

        {/* Service Advert Removal Confirmation Modal */}
        <DeleteModal
          visible={showServiceAdvertRemoveModal}
          onClose={() => setShowServiceAdvertRemoveModal(false)}
          onDelete={() => {
            setShowServiceAdvert(false);
            setShowServiceAdvertRemoveModal(false);
          }}
          title="Remove advertisement?"
          description="Are you sure you want to remove this advertisement from the Services tab? This will only affect the Services tab."
        />
      </View>
    </GestureHandlerRootView>
  );
};

export default KeywordDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary.main,
  },

  mapContainer: {
    position: "relative",
    height: 210,
  },
  vendorInfoContainer: {
    backgroundColor: Colors.primary.main,
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 16,
    columnGap: 16,
    // alignItems: "center",
  },
  vendorImage: {
    width: 110,
    height: 110,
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

    minHeight: height - 100,
    backgroundColor: Colors.primary.main,
    paddingHorizontal: 12,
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
  tabBarFilterButton: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: "#1C1C1C",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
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
    fontWeight: "600",
  },
  navPosition: {
    zIndex: 10,
  },
  titleContainer: {
    flex: 1,
    paddingTop: height * 0.06,
    paddingLeft: 60, // Add left padding to account for back button
    paddingRight: 16,
    paddingBottom: 0,
    justifyContent: "flex-start",
    flexDirection: "row",
    backgroundColor: Colors.primary.main,
    opacity: 1, // Force full opacity, disable fade animations
  },

  customTabBarContainer: {
    flexDirection: "row",
    height: 40,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    backgroundColor: Colors.primary.main,
  },
  customTabItem: {
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  customTabItemActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.white.main,
  },
  customTabText: {
    fontSize: 16,
    color: "#8F8F8F",
  },
  customTabTextActive: {
    fontSize: 16,
    color: "#F7F7F7",
    fontWeight: "600",
  },
  filterIconWrapper: {
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  tabLabelsWrapper: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "nowrap",
    flexShrink: 1,
    gap: 20, // Adjust spacing between tabs
  },
  backgroundMapWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    backgroundColor: Colors.primary.main,
    overflow: "hidden",
  },
  bottomInfoCard: {
    backgroundColor: "#141414",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  bottomInfoCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomInfoCardInfo: {
    flex: 1,
  },
});
