import BackButton from "@/components/buttons/BackButton";
import GradientBtn from "@/components/buttons/GradientBtn";
import Typography from "@/components/formatting/Typography";
import { CallIcon } from "@/components/icons/CallIcon";
import { Naira } from "@/components/icons/Naira";
import { ShareIcon } from "@/components/icons/ShareIcon";
import CartNote from "@/components/modals/CartNote";
import ComplementaryCardSkeletonLoader from "@/components/ui/skeletonLoaders/ComplementaryCardSkeletonLoader";
import ComplementaryCard from "@/components/ui/Vendor/ComplementaryCard";
import Wrapper from "@/components/ui/Wrapper";
import AmountCard from "@/components/wallets/AmountCard";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import { sendCartProductMessage } from "@/helpers/utils/productMessageSender";
import { cartDB } from "@/services/database/cartDatabase";
import { chatDB } from "@/services/database/chatDatabase";
import showToast from "@/helpers/utils/showToast";
import { formatNaira } from "@/helpers/utils/utils";
import useGetProductById from "@/hooks/products/useGetProductById";
import { useCart } from "@/hooks/useCart";
import { RootState } from "@/redux/store";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const VendorProfileProductView = () => {
  const insets = useSafeAreaInsets();
  const { addToCart } = useCart();
  const [showModal, setShowModal] = useState(false);
  const [quantity, setQuantity] = useState(1); // Quantity can be changed here
  const [isPending, setIsPending] = useState(false);
  const [note, setNote] = useState(""); // Store note from CartNote modal
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [modalImages, setModalImages] = useState<{ url: string }[]>([]);
  const imageListRef = useRef<FlatList>(null);
  const Wallet = useSelector((state: RootState) => state.user.Wallet);
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const { width } = Dimensions.get("window");

  // Format wallet balance: if >= 10000, show as "10k", "15k", etc.
  const formatWalletBalance = useMemo(() => {
    const balance = Number(Wallet?.balance) || 0;
    if (balance >= 10000) {
      const kValue = Math.floor(balance / 1000);
      return `${kValue}k`;
    }
    return formatNaira(balance);
  }, [Wallet?.balance]);

  const { source, id, product, storeName, storeImage, chatConversationId, chatRecipientId, chatStoreId } = useLocalSearchParams();
  const rawProductData = product ? JSON.parse(product as string) : {};

  // Normalize data structure: handle both formats (nested product or flat structure)
  // If data has product fields at root level (from KeywordDetails), nest them under product
  // If data already has product nested (from UsersProfile), use as is
  // Also handle services (service_name, min_price, max_price)
  const perProductData = useMemo(() => {
    // Check if data has product fields at root level (id, product_id, price, product_name, name, images, image_url)
    // OR service fields (id, service_name, min_price, max_price, images)
    const hasRootLevelProductFields =
      rawProductData?.id ||
      rawProductData?.product_id ||
      rawProductData?.price !== undefined ||
      rawProductData?.product_name ||
      rawProductData?.name ||
      rawProductData?.image_url;
    const hasServiceFields =
      rawProductData?.service_name ||
      rawProductData?.min_price !== undefined ||
      rawProductData?.max_price !== undefined;

    if (
      (hasRootLevelProductFields || hasServiceFields) &&
      !rawProductData?.product
    ) {
      // Determine if it's a service or product
      const isService = !!rawProductData?.service_name;

      // For services, use min_price as the base price, or average of min and max if both exist
      let price = rawProductData.price;
      if (isService) {
        if (
          rawProductData.min_price !== undefined &&
          rawProductData.max_price !== undefined
        ) {
          price = (rawProductData.min_price + rawProductData.max_price) / 2;
        } else if (rawProductData.min_price !== undefined) {
          price = rawProductData.min_price;
        } else if (rawProductData.max_price !== undefined) {
          price = rawProductData.max_price;
        }
      }

      // Normalize images: handle both array and single image_url string
      let normalizedImages = rawProductData.images;
      if (!normalizedImages && rawProductData.image_url) {
        // Convert single image_url string to array format
        normalizedImages = [{ url: rawProductData.image_url }];
      } else if (normalizedImages && !Array.isArray(normalizedImages)) {
        // If images exists but is not an array, wrap it
        normalizedImages = [{ url: normalizedImages }];
      }

      // Normalize: create nested structure
      return {
        ...rawProductData,
        product: {
          id: rawProductData.id || rawProductData.product_id,
          product_id: rawProductData.product_id || rawProductData.id,
          price: price || rawProductData.price,
          product_name:
            rawProductData.product_name ||
            rawProductData.name ||
            rawProductData.service_name, // Map service_name to product_name
          name: rawProductData.name || rawProductData.product_name, // Preserve name field
          description: rawProductData.description,
          images: normalizedImages,
          store: rawProductData.store,
          store_name: rawProductData.store?.name || rawProductData.store_name,
          store_id: rawProductData.store?.id,
          // Preserve service-specific fields
          service_name: rawProductData.service_name,
          min_price: rawProductData.min_price,
          max_price: rawProductData.max_price,
          // Preserve image_url for compatibility
          image_url: rawProductData.image_url,
          image_id: rawProductData.image_id, // Preserve image_id
          ...rawProductData, // Include all other fields
        },
        images:
          normalizedImages ||
          (rawProductData.image_url ? [{ url: rawProductData.image_url }] : []), // Keep images at root for compatibility
      };
    }
    // Already has nested structure or empty
    // If it has image_url but no images array, normalize it
    if (
      rawProductData?.image_url &&
      !rawProductData?.images &&
      !rawProductData?.product?.images
    ) {
      return {
        ...rawProductData,
        images: [{ url: rawProductData.image_url }],
        product: rawProductData.product
          ? {
              ...rawProductData.product,
              images: rawProductData.product.images || [
                { url: rawProductData.image_url },
              ],
              image_url: rawProductData.image_url,
            }
          : rawProductData.product,
      };
    }
    return rawProductData;
  }, [rawProductData]);

  const { data: productData, isPending: isProductFetching } = useGetProductById(
    id as string
  );
  // If there's no valid product ID, the query is disabled — don't show loading
  const isProductLoading = !!id && isProductFetching;

  // When we have full product data from params (e.g. from vendor profile list), skip showing loading skeleton
  const isInstantProduct = !!product;

  // Params for navigating to UsersProfile (store/vendor page)
  // Use product from params first; fall back to product-by-id API (e.g. when opened from liked products)
  const usersProfileParams = useMemo(() => {
    const fromPayload =
      perProductData?.product?.store_id ||
      perProductData?.product?.store?.id ||
      perProductData?.store?.id ||
      rawProductData?.store_id;
    const fromProductApi =
      productData?.data?.product?.store_id ||
      productData?.data?.product?.store?.id ||
      productData?.data?.store?.id;
    const storeId = fromPayload || fromProductApi;
    if (!storeId) return null;
    const storeFromPayload = perProductData?.store || rawProductData?.store;
    const storeFromApi = productData?.data?.product?.store || productData?.data?.store;
    const store = storeFromPayload || storeFromApi || {};
    const vendorData = {
      ...store,
      id: storeId,
      name: (storeName as string) || store?.name,
      logo_image_url: (storeImage as string) || store?.logo_image_url,
    };
    return { id: String(storeId), vendor: JSON.stringify(vendorData) };
  }, [perProductData, storeName, storeImage, rawProductData, productData?.data]);

  const goToUsersProfile = useCallback(() => {
    if (usersProfileParams) {
      router.replace({
        pathname: "/(call)/UsersProfile",
        params: usersProfileParams,
      });
    } else {
      router.back();
    }
  }, [usersProfileParams]);

  // Don't show skeleton when we have data from params (instant products) - disabled query keeps isPending true
  const shouldShowComplementaryExtrasLoading = isProductLoading && !isInstantProduct;

  // Determine available quantity / stock for this product
  const availableQuantity = useMemo(() => {
    const productSource =
      productData?.data?.product || perProductData?.product || perProductData;

    const rawAvailable =
      parseFloat(productSource?.available_quantity) ||
      parseFloat(productSource?.availableQuantity) ||
      parseFloat(productSource?.quantity) ||
      parseFloat(productSource?.stock) ||
      parseFloat(productSource?.stock_quantity);

    // If no stock info, treat as unlimited
    return Number.isNaN(rawAvailable) || !rawAvailable ? Infinity : rawAvailable;
  }, [productData?.data?.product, perProductData]);

  // Check if current item is a service
  const isService = useMemo(() => {
    return !!(
      perProductData?.product?.service_name ||
      perProductData?.service_name ||
      perProductData?.product?.min_price !== undefined ||
      perProductData?.product?.max_price !== undefined ||
      perProductData?.min_price !== undefined ||
      perProductData?.max_price !== undefined
    );
  }, [perProductData]);

  // Get complementary groups from API data or fallback to perProductData (for instant products / products from call)
  const complementaryGroups =
    productData?.data?.product?.complimentary_groups ||
    perProductData?.product?.complimentary_groups ||
    perProductData?.complimentary_groups ||
    [];

  // Get extras groups from API or perProductData (instant products from call don't have API productData)
  const extrasGroups =
    productData?.data?.product?.extras_groups ||
    perProductData?.product?.extras_groups ||
    perProductData?.extras_groups ||
    [];
  // Flatten all products from all complementary groups
  const complementaryProducts = complementaryGroups.flatMap((group: any) => {
    // Handle products array, single product, or items (instant product format)
    if (Array.isArray(group?.products)) return group.products;
    if (group?.products) return [group.products];
    if (Array.isArray(group?.items)) {
      return group.items.map((i: any, idx: number) => ({
        id: i.id || `comp_${idx}`,
        name: i.name,
        product_name: i.name,
        price: i.price ?? 0,
      }));
    }
    return [];
  });

  // Initialize total with base product price (don't update until quantities change)
  const [total, setTotal] = useState(
    perProductData?.product?.price || perProductData.price || 0
  );

  // Track selected complementary items (don't affect price) - store as objects with details for display
  const [selectedComplementary, setSelectedComplementary] = useState<
    { id: string; name?: string; image_url?: string }[]
  >([]);

  // Track selected extra items with their quantities (affect price)
  const [selectedExtraItems, setSelectedExtraItems] = useState<
    { id: string; quantity: number; price: number }[]
  >([]);

  // Calculate total: (base price × quantity) + (sum of extra items prices × their quantities)
  // Complementary items don't affect the total
  useEffect(() => {
    const basePrice =
      perProductData?.product?.price || perProductData?.price || 0;
    const extraItemsTotal = selectedExtraItems.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);
    const calculatedTotal = basePrice * quantity + extraItemsTotal;
    setTotal(calculatedTotal);
  }, [
    quantity,
    selectedExtraItems,
    perProductData?.product?.price,
    perProductData?.price,
  ]);



  const handleComplementarySelect = (
    selectedItems: { id: string; name?: string; image_url?: string }[]
  ) => {
    // Only allow one complementary item at a time
    // selectedItems will contain at most one item when singleSelection is true
    setSelectedComplementary(selectedItems);
  };

  // Handle extra items selection change (from extras_groups only)
  // This is called when user clicks cart icon or changes quantities in ComplementaryCard
  const handleExtraItemsChange = (
    selectedItems: {
      id: string;
      quantity: number;
      price: number;
      name?: string;
      image_url?: string;
      description?: string;
      subTitle?: string;
    }[]
  ) => {
    setSelectedExtraItems(selectedItems);
  };

  const handleShare = async () => {
    try {
      const productName =
        perProductData?.product?.product_name ||
        perProductData?.product_name ||
        "Product";
      const productPrice =
        perProductData?.product?.price || perProductData?.price || 0;
      const productDescription =
        perProductData?.product?.description ||
        perProductData?.description ||
        "";
      const store =
        storeName ||
        perProductData?.product?.store_name ||
        perProductData?.product?.store?.name ||
        perProductData?.store?.name ||
        "Store";

      // Create share message
      const shareMessage =
        `Check out this product on KudiCall!\n\n` +
        `🛍️ ${productName}\n` +
        `💰 ${formatNaira(productPrice)}\n` +
        (productDescription ? `📝 ${productDescription}\n\n` : "\n") +
        `🏪 ${store}\n\n` +
        `Download KudiCall to see more products!`;

      const result = await Share.share({
        message: shareMessage,
        title: productName,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          showToast("success", "Product shared successfully");
        } else {
          // Shared
          showToast("success", "Product shared successfully");
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
      }
    } catch (error: any) {
      showToast("error", "Failed to share product");
      console.error("Error sharing product:", error);
    }
  };

  // Normalize product images once - handle both array and single image_url
  const productImages = useMemo(() => {
    // Check for images array first
    if (perProductData?.images && Array.isArray(perProductData.images)) {
      return perProductData.images.map((img: any) => ({
        url: img?.url || img?.uri || img,
      }));
    }
    // Check for nested product.images
    if (
      perProductData?.product?.images &&
      Array.isArray(perProductData.product.images)
    ) {
      return perProductData.product.images.map((img: any) => ({
        url: img?.url || img?.uri || img,
      }));
    }
    // Check for single image_url string (from liked products)
    if (perProductData?.image_url) {
      return [{ url: perProductData.image_url }];
    }
    // Check for nested product.image_url
    if (perProductData?.product?.image_url) {
      return [{ url: perProductData.product.image_url }];
    }
    return [];
  }, [
    perProductData?.images,
    perProductData?.product?.images,
    perProductData?.image_url,
    perProductData?.product?.image_url,
  ]);

  const handleProductImagePress = (index: number) => {
    setModalImages(productImages);
    setSelectedImageIndex(index);
    setShowImageModal(true);
  };

  const handleIncreaseQuantity = () => {
    const newQuantity = quantity + 1;

    if (availableQuantity !== Infinity && newQuantity > availableQuantity) {
      showToast(
        "error",
        `Only ${availableQuantity} item(s) available. Cannot add more.`
      );
      return;
    }

    setQuantity(newQuantity);
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  // Handle image press from complementary/extra items: open modal with just that image
  const handleComplementaryImagePress = (imageUrl: string) => {
    console.log(
      "🟢 VendorProfileProductView - handleComplementaryImagePress called:",
      {
        imageUrl: imageUrl,
        imageUrlType: typeof imageUrl,
        imageUrlLength: imageUrl?.length,
        modalImagesBefore: modalImages.length,
      }
    );
    setModalImages([{ url: imageUrl }]);
    setSelectedImageIndex(0);
    setShowImageModal(true);
    console.log("🟢 Modal opened - modalImages set to:", [{ url: imageUrl }]);
  };

  const skipFirstViewableRef = useRef(false);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (skipFirstViewableRef.current) {
      skipFirstViewableRef.current = false;
      return;
    }
    if (viewableItems.length > 0) {
      setSelectedImageIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  useEffect(() => {
    if (showImageModal && imageListRef.current && modalImages.length > 0) {
      skipFirstViewableRef.current = true;
      setTimeout(() => {
        try {
          imageListRef.current?.scrollToIndex({
            index: selectedImageIndex,
            animated: false,
          });
        } catch (error) {
          // Fallback to scrollToOffset if scrollToIndex fails
          imageListRef.current?.scrollToOffset({
            offset: selectedImageIndex * width,
            animated: false,
          });
        }
      }, 100);
    }
  }, [showImageModal, selectedImageIndex, modalImages.length]);

  const handleAddtoCart = async function (noteText: string = "") {
    const productId = perProductData?.product?.id || perProductData?.id;
    if (!quantity || !productId) return;

    setIsPending(true);
    // Store the note
    setNote(noteText);

    // Extract product image - images are in perProductData.images array
    // The images are displayed using item.url in the FlatList (line 205)
    // So we need to extract from perProductData.images[0].url
    const productImage =
      perProductData.images?.[0]?.url || // This is the primary source - matches what's displayed
      perProductData.images?.[0]?.uri ||
      (perProductData.images?.length > 0 &&
      typeof perProductData.images[0] === "string"
        ? perProductData.images[0]
        : null) ||
      perProductData.product?.images?.[0]?.url ||
      perProductData.product?.images?.[0]?.uri ||
      perProductData.product?.image_url ||
      perProductData.product?.image ||
      perProductData.product?.product_image_url ||
      perProductData.product?.product_image_id ||
      "";

    const productWithStore = {
      ...(perProductData?.product || perProductData),
      store_name:
        storeName ||
        perProductData?.product?.store_name ||
        perProductData?.product?.storeName ||
        perProductData?.product?.store?.name ||
        perProductData?.store?.name ||
        "",
      store_id:
        perProductData?.product?.store_id ||
        perProductData?.product?.store?.id ||
        perProductData?.store?.id ||
        "",
      store_image:
        (storeImage as string) ||
        perProductData?.product?.store?.logo_image_url ||
        perProductData?.store?.logo_image_url ||
        perProductData?.product?.store?.banner_image_url ||
        perProductData?.store?.banner_image_url ||
        perProductData?.product?.store?.image ||
        perProductData?.store?.image ||
        perProductData?.product?.store_image ||
        perProductData?.storeImage ||
        perProductData?.product?.logo_image_url ||
        perProductData?.product?.banner_image_url ||
        "",
      // Include product image fields - use the extracted image
      product_image_id: productImage,
      product_image_url: productImage,
      image_url: productImage,
      image: productImage,
      // Preserve the images array
      images: perProductData?.images || perProductData?.product?.images || [],
    };

    // Generate unique item_id based on product ID and variations
    // This ensures same product with different variations are separate cart items
    const complementaryIds = (selectedComplementary || [])
      .map((item: any) => item.id || item)
      .sort()
      .join(",");
    const extraIds = (selectedExtraItems || [])
      .map((item: any) => item.id)
      .sort()
      .join(",");
    const itemId = `${productId}_${complementaryIds}_${extraIds}`;

    try {
      await addToCart({
        item_id: itemId,
        product: productWithStore,
        quantity: quantity,
        complementaryItems: selectedComplementary, // Complementary items (don't affect price)
        extraItems: selectedExtraItems, // Extra items with quantities (affect price)
        note: noteText || undefined, // Add note to cart item
      });

      // Show success message and navigate to store profile (UsersProfile)
      showToast("success", "Product added to cart successfully");
      setShowModal(false);
      setIsPending(false);

      const priceVal = Number(perProductData?.product?.price) || 0;
      const senderDisplayName = userInfo?.first_name
        ? `${userInfo.first_name} ${userInfo.last_name ?? ""}`.trim()
        : "You";

      const convId = Array.isArray(chatConversationId) ? chatConversationId[0] : chatConversationId;
      const recId = Array.isArray(chatRecipientId) ? chatRecipientId[0] : chatRecipientId;
      const stId = Array.isArray(chatStoreId) ? chatStoreId[0] : chatStoreId;
      const storeIdParam = Array.isArray(id) ? id[0] : id;

      const resolvedStoreId =
        stId ||
        productWithStore.store_id ||
        storeIdParam ||
        "";

      const doSendCartMessage = async (resolvedConvId?: string, resolvedRecId?: string) => {
        const result = await sendCartProductMessage({
          conversationId: resolvedConvId || undefined,
          recipientId: resolvedRecId || undefined,
          storeId: resolvedStoreId,
          product: {
            id: productId,
            name:
              perProductData?.product?.product_name ||
              perProductData?.product?.name ||
              perProductData?.product?.service_name ||
              "Product",
            price: priceVal,
            image_url: productImage || undefined,
          },
          quantity,
          senderId: userInfo?.id || "",
          senderName: senderDisplayName,
        });

        const messageId = (result as any)?.id || (result as any)?.message_id;
        if (messageId && userInfo?.id) {
          cartDB.updateChatMessageId(userInfo.id, itemId, messageId).catch((err) =>
            console.error("Failed to store chat_message_id in cart:", err)
          );
        }
      };

      if (convId || recId || stId) {
        doSendCartMessage(convId || undefined, recId || undefined).catch((err) => {
          console.error("Failed to send cart message to chat:", err);
        });
      } else if (storeIdParam && userInfo?.id) {
        (async () => {
          try {
            await chatDB.initialize();
            const conversations = await chatDB.getConversations(userInfo.id);
            const existingConv = conversations.find(
              (c) => c.store_id === storeIdParam || c.other_participant_id === storeIdParam
            );
            if (existingConv) {
              await doSendCartMessage(existingConv.id, undefined);
            } else {
              await doSendCartMessage(undefined, undefined);
            }
          } catch (err) {
            console.error("Failed to send cart message to chat:", err);
          }
        })();
      }

      // Navigate to cart page
      setTimeout(() => {
        router.back();
      }, 400);
    } catch (error) {
      console.error("Error adding to cart:", error);
      showToast("error", "Failed to add product to cart");
      setIsPending(false);
    }
  };

  return (
    <Wrapper
      useBottomSafeArea={false}
      useTopSafeArea={!source}
      paddingH={16}
    >
      <View
        className="h-full w-full flex-1 bg-primary"
        style={{
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
        }}
      >
        <View className="flex-row justify-between gap-x-6 items-center py-2 ">
          <View
            className="flex-row items-center flex-1"
            style={{ flexShrink: 1, marginRight: 8 }}
          >
            <BackButton handlePress={goToUsersProfile} otherStyles="width: 10%" />
            <Typography
              size={20}
              weight="700"
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                marginLeft: 10,
                textTransform: "capitalize",
                color: Colors.white.dark,
                flexShrink: 1,
              }}
            >
              {storeName}
            </Typography>
          </View>
          <AmountCard
            colors={
              Wallet === null || Number(Wallet?.balance) === 0
                ? ["#F97066", "#B42318"]
                : null
            }
            amount={
              Wallet === null || Number(Wallet?.balance) === 0
                ? "0"
                : formatWalletBalance
            }
            onPress={() => router.push("/Wallet")}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 200 }}
          stickyHeaderIndices={[0]}
        >
          <View
            className="flex-row justify-between items-center mt-4 mb-6"
            style={{ backgroundColor: Colors.primary.main }}
          >
            <Typography size={18} weight="400" style={{ color: "#DADADA" }}>
              Total
            </Typography>
            <Typography size={24} weight="800" style={{ color: "#ECECEC" }}>
              <Naira height={16} width={16} /> {formatNaira(total)}
            </Typography>
          </View>

          <View className="flex-row mb-6">
            <View className="h-[110px] mr-3 relative" style={{ width: 89 }}>
              <FlatList
                data={perProductData?.images}
                horizontal
                keyExtractor={(item, index) => item?.url || index.toString()}
                renderItem={({ item, index }) => (
                  <TouchableOpacity
                    style={{ width: 89, height: 96, marginRight: 8 }}
                    onPress={() => handleProductImagePress(index)}
                  >
                    <Image
                      source={{ uri: item?.url }}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: 12,
                      }}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}
                showsHorizontalScrollIndicator={false}
              />
              {productImages.length > 1 && (
                <View className="rounded-sm px-1 blur-sm py-0.5 flex-row justify-center items-center bg-[#0E0E0E33] absolute bottom-4 left-2">
                  <Typography
                    size={8}
                    weight="400"
                    style={{ color: "#ECECEC" }}
                  >
                    {productImages.length}
                  </Typography>
                  <Image source={Icons.picAvail} className="w-2 h-2 ml-0.5" />
                </View>
              )}
              {productImages.length > 1 && (
                <View className="flex-row items-center justify-center mt-2">
                  {productImages.map((_: any, index: number) => (
                    <View
                      key={index}
                      className={`h-1.5 rounded-full mr-1 ${index === 0 ? "w-4 bg-[#DADADA]" : "w-1.5 bg-[#454545]"}`}
                    />
                  ))}
                </View>
              )}
            </View>
            <View className="flex-1">
              <Typography size={24} weight="800" style={{ color: "#ECECEC" }}>
                {perProductData?.product?.product_name}
              </Typography>
              <Typography
                size={14}
                weight="400"
                style={{
                  color: Colors.white.dark,
                  marginTop: 8,
                  marginBottom: 6,
                }}
              >
                {perProductData?.product?.description}
              </Typography>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-0.5">
                  <Naira width={11} height={11} />
                  {isService &&
                  (perProductData?.product?.min_price !== undefined ||
                    perProductData?.product?.max_price !== undefined) ? (
                    <Typography
                      size={16}
                      weight="600"
                      style={{ color: "#DADADA" }}
                    >
                      {perProductData?.product?.min_price !== undefined &&
                      perProductData?.product?.max_price !== undefined
                        ? `${formatNaira(perProductData.product.min_price)} - ${formatNaira(perProductData.product.max_price)}`
                        : perProductData?.product?.min_price !== undefined
                          ? formatNaira(perProductData.product.min_price)
                          : formatNaira(perProductData.product.max_price)}
                    </Typography>
                  ) : (
                    <Typography
                      size={16}
                      weight="600"
                      style={{ color: "#DADADA" }}
                    >
                      {formatNaira(
                        perProductData?.product?.price ||
                          perProductData?.price ||
                          0
                      )}
                    </Typography>
                  )}
                </View>
                <View className="flex-row items-center h-[38px] flex-1 justify-end">
              
                  {!isService && (
                    <>
                      <CallIcon
                        fillColor="#fff"
                        style={{ marginHorizontal: 19 }}
                      />
                      <TouchableOpacity onPress={handleShare}>
                        <ShareIcon strokeColor={Colors.white.main} />
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>
            </View>
          </View>

          <CartNote
            isLoading={isPending}
            visible={showModal}
            onClose={() => setShowModal(false)}
            onAddToCart={handleAddtoCart}
            initialNote={note}
          />

          {/* Complementary Items Section */}
          {shouldShowComplementaryExtrasLoading ? (
            <>
              <ComplementaryCardSkeletonLoader
                count={4}
                hasPrice={true}
                showCart={true}
                showSectionHeader={true}
                isExtraItems={false}
              />
            </>
          ) : (
            <>
              {complementaryProducts.length > 0 && (
                <>
                  <Typography
                    size={20}
                    weight="700"
                    style={{ marginTop: 28, marginBottom: 4, color: "#ECECEC" }}
                  >
                    Complementary items{" "}
                    <Text className="text-[#B42318]">*</Text>
                  </Typography>
                  <Typography
                    size={16}
                    weight="400"
                    style={{ marginTop: 8, color: Colors.white.dark }}
                  >
                    These items are part of the product price
                  </Typography>
                </>
              )}

              {complementaryGroups.length > 0 &&
                complementaryGroups.map((group: any, index: number) => {
                  let groupProducts: any[] = [];
                  if (Array.isArray(group?.products)) {
                    groupProducts = group.products;
                  } else if (group?.products) {
                    groupProducts = [group.products];
                  } else if (Array.isArray(group?.items)) {
                    // Backend instant product format uses "items" not "products"
                    groupProducts = group.items.map((i: any, idx: number) => ({
                      id: i.id || `comp_${idx}`,
                      name: i.name,
                      product_name: i.name,
                      price: i.price ?? 0,
                    }));
                  }

                  if (groupProducts.length === 0) {
                    return null;
                  }

                  const transformedProducts = groupProducts?.map(
                    (product: any) => {
                      const transformed = {
                        id: product.id || product.product_id,
                        name:
                          product.product_name || product.name || product.title,
                        price: product.price || 0,
                        image_url:
                          product.images?.[0]?.url ||
                          product.image_url ||
                          product.images?.[0]?.uri ||
                          product.image ||
                          "",
                        subTitle: product.description || product.subTitle,
                        ...product,
                      };

                      return transformed;
                    }
                  );

              

                  return (
                    <ComplementaryCard
                      key={
                        group?.group?.id ||
                        group?.group_id ||
                        group?.id ||
                        index
                      }
                      complementaries={transformedProducts}
                      hasprice={false}
                      showTick={true}
                      marginB={0}
                      singleSelection={true}
                      expandTitle={
                        group?.group?.name ||
                        group?.group_name ||
                        group?.name ||
                        "Complementary Items"
                      }
                      expandSubTitle={
                        group?.group?.description ||
                        "Choose your preferred items"
                      }
                      expandOptions={`Select ${group?.min_selections || 0} - ${group?.max_selections || 1} items`}
                      onTickSelectionChange={handleComplementarySelect}
                      onImagePress={handleComplementaryImagePress}
                    />
                  );
                })}
            </>
          )}

          {/* Extra Items Section */}
          {shouldShowComplementaryExtrasLoading ? (
            <>
              <ComplementaryCardSkeletonLoader
                count={4}
                hasPrice={true}
                showCart={true}
                showTick={false}
                showSectionHeader={true}
                isExtraItems={true}
                marginB={0}
                dividerHeight={3}
              />
            </>
          ) : (
            <>
              {extrasGroups?.length > 0 && (
                <>
                  <Typography
                    size={18}
                    weight="500"
                    style={{ marginTop: 28, marginBottom: 4, color: "#ECECEC" }}
                  >
                    Extra items
                  </Typography>
                  <Typography
                    size={16}
                    weight="400"
                    style={{
                      marginTop: 8,
                      color: Colors.white.dark,
                      marginBottom: 8,
                    }}
                  >
                    These items are not part of the product price
                  </Typography>
                </>
              )}

              {extrasGroups?.length > 0 &&
                extrasGroups.map(
                  (item: any, index: number) => {
                    // Support both products (catalog) and items (instant product) format
                    let groupProducts: any[] = item?.products || [];
                    if (groupProducts.length === 0 && Array.isArray(item?.items)) {
                      groupProducts = item.items.map((i: any, idx: number) => ({
                        id: i.id || `extra_${idx}`,
                        name: i.name,
                        product_name: i.name,
                        price: i.price ?? 0,
                      }));
                    }
                    if (groupProducts.length === 0) return null;

                    // Transform products to match ComplementaryCard expected structure
                    const transformedProducts = groupProducts.map(
                      (product: any) => {
                        const transformed = {
                          id: product.id || product.product_id,
                          name:
                            product.product_name ||
                            product.name ||
                            product.title,
                          price: product.price || 0,
                          image_url:
                            product.images?.[0]?.url ||
                            product.image_url ||
                            product.images?.[0]?.uri ||
                            product.image ||
                            "",
                          subTitle: product.description || product.subTitle,
                          ...product, // Keep all other properties
                        };
                        return transformed;
                      }
                    );

               

                    const isFirstGroup =
                      index === 0 || !extrasGroups?.length;

                    return (
                      <View key={item?.group_id || item?.id || index}>
                        {/* Add a clean divider between extra groups (not before the first) */}
                        {!isFirstGroup && (
                          <View
                            style={{
                              marginTop: 12,
                              marginBottom: 12,
                              height: 0.3,
                              backgroundColor: "#292929",
                            }}
                          />
                        )}
                        <ComplementaryCard
                          complementaries={transformedProducts}
                          hasprice={true}
                          showTick={false}
                          showCart={true}
                          expandTitle={
                            item?.group?.name ||
                            item?.group_name ||
                            item?.name ||
                            "Extra Items"
                          }
                          expandSubTitle={
                            item?.group?.description ||
                            "Choose your preferred items"
                          }
                          marginB={0}
                          dividerHeight={3}
                          onSelectionChange={handleExtraItemsChange}
                          onImagePress={handleComplementaryImagePress}
                        />
                      </View>
                    );
                  }
                )}
            </>
          )}
        </ScrollView>
      </View>

      <>
        {!isService && (
          <View
            className="px-4"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: insets.bottom,
            }}
          >
            <View className="flex-row items-center justify-between">
              {/* Quantity selector */}
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={handleDecreaseQuantity}
                  className="w-10 h-10 rounded-full items-center justify-center bg-[#1F1F1F]"
                >
                  <Typography
                    size={20}
                    weight="600"
                    style={{ color: Colors.white.main }}
                  >
                    -
                  </Typography>
                </TouchableOpacity>
                <Typography
                  size={18}
                  weight="600"
                  style={{ marginHorizontal: 16, color: "#ECECEC" }}
                >
                  {quantity}
                </Typography>
                <TouchableOpacity
                  onPress={handleIncreaseQuantity}
                  className="w-10 h-10 rounded-full items-center justify-center bg-[#1F1F1F]"
                >
                  <Typography
                    size={20}
                    weight="600"
                    style={{ color: Colors.white.main }}
                  >
                    +
                  </Typography>
                </TouchableOpacity>
              </View>

              {/* Add to cart button */}
              <View style={{ flex: 1, marginLeft: 16 }}>
                <GradientBtn
                  disabled={false}
                  title="Add to cart"
                  handlePress={() => setShowModal(true)}
                  size={16}
                  weight="600"
                  color="#fff"
                />
              </View>
            </View>
          </View>
        )}
      </>
      {/* Image Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImageModal(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.95)",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => setShowImageModal(false)}
        >
          <Pressable
            style={{
              position: "absolute",
              top: insets.top + 10,
              right: 20,
              zIndex: 10,
            }}
            onPress={() => setShowImageModal(false)}
          >
            <Feather name="x" size={30} color={Colors.white.main} />
          </Pressable>

          <View
            pointerEvents="box-none"
            style={{
              flex: 1,
              width: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <FlatList
              ref={imageListRef}
              data={modalImages.length > 0 ? modalImages : productImages}
              initialScrollIndex={selectedImageIndex}
              horizontal
              pagingEnabled
              keyExtractor={(item, index) => item?.url || index.toString()}
              showsHorizontalScrollIndicator={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              style={{ flex: 1 }}
              contentContainerStyle={{
                alignItems: "center",
                justifyContent: "center",
              }}
              getItemLayout={(data, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              renderItem={({ item, index }) => {
                // console.log("🟡 Modal rendering image:", {
                //   index: index,
                //   url: item?.url,
                //   modalImagesLength: modalImages.length,
                //   productImagesLength: productImages.length,
                //   selectedImageIndex: selectedImageIndex,
                // });
                return (
                  <View
                    style={{
                      width,
                      flex: 1,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Image
                      source={{ uri: item?.url }}
                      style={{ width: width * 0.9, height: width * 0.9 }}
                      resizeMode="contain"
                    />
                  </View>
                );
              }}
            />
          </View>

          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: insets.bottom + 20,
              alignSelf: "center",
            }}
          >
            <Typography
              size={16}
              weight="500"
              style={{ color: Colors.white.main }}
            >
              {selectedImageIndex + 1} /{" "}
              {(modalImages.length > 0
                ? modalImages.length
                : productImages.length) || 0}
            </Typography>
          </View>
        </Pressable>
      </Modal>
    </Wrapper>
  );
};

export default VendorProfileProductView;
