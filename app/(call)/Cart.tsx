import CartEmpty from "@/assets/svgs/cartBox.svg";
import Delete from "@/assets/svgs/delete.svg";
import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import AppButton from "@/components/buttons/AppButton";
import GradientBtn from "@/components/buttons/GradientBtn";
import RadioBtn from "@/components/buttons/RadioBtn";
import Typography from "@/components/formatting/Typography";
import DeleteGradientIcon from "@/components/icons/DeleteGradientIcon";
import { Naira } from "@/components/icons/Naira";
import { PlusIcon } from "@/components/icons/PlusIcon";
import BlockUserModal from "@/components/modals/BlockUserModal";
import CheckoutModal from "@/components/modals/CheckoutModal";
import AppTabs from "@/components/ui/AppTabs";
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet";
import GradientText from "@/components/ui/GradientText";
import ActiveCallCard from "@/components/ui/homeModules/ActiveCallCard";
import CartCard from "@/components/ui/homeModules/CartCard";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import images from "@/constants/images";
import showToast from "@/helpers/utils/showToast";
import { formatNaira } from "@/helpers/utils/utils";
import { Address, useGetAddresses } from "@/hooks/useAddresses";
import { useCart } from "@/hooks/useCart";
import Feather from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ImageBackground,
  Pressable,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Cart = () => {
  // Get cart from SQLite database
  const {
    cartItems: dbCartItems,
    isLoading: isPending,
    updateQuantity,
    removeFromCart,
    updateNote,
    clearCart,
    updateExtraItems,
  } = useCart();

  // Convert database cart items to the format expected by the component
  const cartItems = useMemo(() => {
    return dbCartItems.map((dbItem) => ({
      id: dbItem.item_id,
      product: dbItem.product,
      quantity: dbItem.quantity,
      complementaryItems: dbItem.complementaryItems || [],
      extraItems: dbItem.extraItems || [],
      note: dbItem.note || "",
    }));
  }, [dbCartItems]);
  // Group cart items by vendor/store
  const vendorsMap = useMemo(() => {
    const map = new Map<string, any>();

    cartItems.forEach((cartItem: any) => {

      // Extract store ID - try multiple possible fields
      const storeId =
        cartItem.product?.store_id?.toString() ||
        cartItem.product?.store?.id?.toString() ||
        `store_${cartItem.id}`;

      // Extract store name - try multiple possible fields in priority order
      const storeName =
        cartItem.product?.store_name ||
        cartItem.product?.storeName ||
        cartItem.product?.store?.name ||
        cartItem.product?.name || // Sometimes store name might be in name field
        "Store";

      // Extract store image - try multiple possible fields (exclude product image fields)
      const storeImage =
        cartItem.product?.store_image ||
        cartItem.product?.store?.logo_image_url ||
        cartItem.product?.store?.banner_image_url ||
        cartItem.product?.store?.image ||
        cartItem.product?.storeImage ||
        "";

      if (!map.has(storeId)) {
        map.set(storeId, {
          id: storeId,
          name: storeName,
          image: storeImage,
          items: [],
        });
      }

      const basePrice = parseFloat(cartItem.product?.price) || parseFloat(cartItem.product?.product_price) || 0;

      // Calculate extra items total (fixed amount, not multiplied by product quantity)
      const extraItemsTotal = (cartItem.extraItems || []).reduce(
        (sum: number, extraItem: any) => {
          return sum + ((parseFloat(extraItem.price) || 0) * (extraItem.quantity || 0));
        },
        0,
      );

      // Total price = (base price * quantity) + extra items total
      // Only base product price is multiplied by quantity, extra items are added once
      const totalPrice = (basePrice * (cartItem.quantity || 1)) + extraItemsTotal;

      // Get product image - try multiple fields in priority order
      // Images array is the primary source (matches VendorProfileProductView structure)
      const productImage =
        cartItem.product?.images?.[0]?.url ||
        cartItem.product?.images?.[0]?.uri ||
        cartItem.product?.product_image_url ||
        cartItem.product?.product_image_id ||
        cartItem.product?.image_url ||
        cartItem.product?.image ||
        "";

      const item = {
        ...cartItem.product, // Spread product FIRST
        id: cartItem.id, // Set id AFTER spreading to ensure item_id is preserved (not overwritten by product.id)
        item_id: cartItem.id, // Also store as item_id for reference
        quantity: cartItem.quantity,
        total_price: totalPrice.toString(),
        complementaryItems: cartItem.complementaryItems || [],
        extraItems: cartItem.extraItems || [], // Include extra items
        store_id: storeId,
        // Ensure product image fields are included
        product_image_id: productImage,
        product_image_url: productImage,
        images: cartItem.product?.images || [],
        note: cartItem.note || "", // Include note in item data
      };

      map.get(storeId).items.push(item);
    });

    return map;
  }, [cartItems]);

  // Create dynamic tabs and tabList from vendors
  const vendors = useMemo(() => {
    return Array.from(vendorsMap.values());
  }, [vendorsMap]);

  // Group items by vendor for "All" tab
  const groupedVendors = useMemo(() => {
    return vendors.map((vendor) => ({
      id: vendor.id,
      name: vendor.name,
      image: vendor.image,
      items: vendor.items,
    }));
  }, [vendors]);

  // State for expanded vendor sections in "All" tab
  const [expandedVendors, setExpandedVendors] = useState<Set<string>>(
    new Set(),
  );

  // Initialize all vendors as expanded
  useEffect(() => {
    if (groupedVendors.length > 0) {
      const allVendorIds = new Set(groupedVendors.map((v) => v.id));
      setExpandedVendors(allVendorIds);
    }
  }, [groupedVendors]);

  // Toggle vendor expansion
  const toggleVendor = useCallback((vendorId: string) => {
    setExpandedVendors((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(vendorId)) {
        newSet.delete(vendorId);
      } else {
        newSet.add(vendorId);
      }
      return newSet;
    });
  }, []);

  const tabs = useMemo(() => {
    // Generate vendor tabs with unique IDs starting from 1
    // Use index + 1 to ensure sequential IDs that don't conflict with "All" tab (0)
    const vendorTabs = vendors.map((vendor, index) => ({
      id: index + 1,
      label: vendor.name,
      key: vendor.id,
    }));

    // If cart is empty, don't include "All" tab
    if (cartItems.length === 0) {
      return vendorTabs;
    }

    // Add "All" tab as first tab when cart has items
    const allTab = { id: 0, label: "All", key: "all" };
    return [allTab, ...vendorTabs];
  }, [vendors, cartItems.length]);

  const tabList = useMemo(() => {
    // Generate vendor tabs with matching values (must match tabs array IDs)
    const vendorTabs = vendors.map((vendor, index) => ({
      label: vendor.name || "Store",
      value: index + 1, // Must match the id in tabs array
      image: vendor.image || "", // Use actual store image, empty string if not found
    }));

    // If cart is empty, don't include "All" tab
    if (cartItems.length === 0) {
      return vendorTabs;
    }

    // Add "All" tab as first tab when cart has items
    const allTab = { label: "All", value: 0, image: "" };
    return [allTab, ...vendorTabs];
  }, [vendors, cartItems.length]);

  // Set active tab to "All" (0) by default, or first vendor tab if cart is empty
  const [active, setActive] = useState(0);

  // Update active tab when tabs change
  React.useEffect(() => {
    if (tabs.length > 0 && !tabs.find((t) => t.id === active)) {
      // If cart is empty, set to first vendor tab, otherwise default to "All" tab
      if (cartItems.length === 0) {
        setActive(tabs[0]?.id || 0);
      } else {
        setActive(0); // Default to "All" tab
      }
    }
  }, [tabs, active, cartItems.length]);

  // Get items for the active vendor or all items if "All" tab is selected
  const activeVendorItems = useMemo(() => {
    if (active === 0) {
      // "All" tab - return all items from all vendors (flattened for subtotal calculation)
      return groupedVendors.flatMap((v) => v.items);
    }
    // Specific vendor tab - active is 1-indexed, so active - 1 gives us the vendor array index
    const activeVendor = vendors[active - 1];
    return activeVendor?.items || [];
  }, [vendors, active, groupedVendors]);

  const [cartSent, setCartSent] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const { source } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get("window");
  const [selectedAddress, setSelectedAddress] = useState<string>(
    "Select delivery address",
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showDeleteCartModal, setShowDeleteCartModal] = useState(false);
  const [isDeletingCart, setIsDeletingCart] = useState(false);

  // Fetch addresses
  const {
    data: addressesData,
    isLoading: isLoadingAddresses,
    refetch: refetchAddresses,
  } = useGetAddresses();
  const addresses = addressesData?.addresses || [];

  // Refetch addresses when modal opens
  useEffect(() => {
    if (showAddressModal) {
      refetchAddresses();
    }
  }, [showAddressModal, refetchAddresses]);

  const handleAddressSelect = (address: Address) => {
    // Format address for display: Use full address string, or fallback to formatted string
    const addressDisplay =
      address?.address?.trim() ||
      `${address?.full_name || ""}, ${address?.city || ""}, ${address?.state || ""}`
        .replace(/^,\s*|,\s*$/g, "")
        .trim() ||
      "Select delivery address";
    setSelectedAddress(addressDisplay);
    setSelectedAddressId(address.id);
    // Use setTimeout to ensure state updates before closing modal
    setTimeout(() => {
      setShowAddressModal(false);
    }, 100);
  };

  const handleIncrement = useCallback(
    async (id: number | string) => {
      const itemId = id.toString();
      // Find the cart item by matching the item_id (which is stored in the database)
      const cartItem = cartItems.find(
        (item: any) => item.id.toString() === itemId,
      );

      if (cartItem) {
        // Get available quantity from product - check multiple possible fields
        const availableQuantity = parseFloat(cartItem.product?.available_quantity)
          || parseFloat(cartItem.product?.availableQuantity)
          || parseFloat(cartItem.product?.quantity)
          || parseFloat(cartItem.product?.stock)
          || parseFloat(cartItem.product?.stock_quantity)
          || Infinity; // If no stock info, assume infinite

        const currentQuantity = cartItem.quantity || 0;
        const newQuantity = currentQuantity + 1;

        // If available quantity is specified, check if we can increment
        if (availableQuantity !== Infinity && newQuantity > availableQuantity) {
          showToast("error", `Only ${availableQuantity} item(s) available. Cannot add more.`);
          return;
        }

        // Use the item_id (which is the database identifier) for the update
        // cartItem.id is the item_id from the database
        await updateQuantity(itemId, newQuantity);
      }
    },
    [cartItems, updateQuantity],
  );

  const handleDecrement = useCallback(
    async (id: number | string) => {
      const itemId = id.toString();
      // Find the cart item by matching the item_id (which is stored in the database)
      const cartItem = cartItems.find(
        (item: any) => item.id.toString() === itemId,
      );

      if (cartItem) {
        const currentQuantity = cartItem.quantity || 0;
        // Don't allow quantity to go below 1
        if (currentQuantity > 1) {
          const newQuantity = currentQuantity - 1;
          // Use the item_id (which is the database identifier) for the update
          // cartItem.id is the item_id from the database
          await updateQuantity(itemId, newQuantity);
        }
      }
    },
    [cartItems, updateQuantity],
  );

  const handleRemove = useCallback(
    async (id: number | string) => {
      const itemId = id.toString();
      await removeFromCart(itemId);
    },
    [removeFromCart],
  );

  const handleNoteUpdate = useCallback(
    async (itemId: number | string, note: string) => {
      const id = itemId.toString();
      await updateNote(id, note);
    },
    [updateNote],
  );

  // Handle extra item quantity change
  const handleExtraItemQuantityChange = useCallback(
    async (
      cartItemId: string | number,
      extraItemId: string,
      newQuantity: number,
    ) => {
      const itemId = cartItemId.toString();
      const cartItem = cartItems.find(
        (item: any) => item.id.toString() === itemId,
      );

      if (!cartItem || !cartItem.extraItems) return;

      // Update the extra item quantity in the array
      const updatedExtraItems = cartItem.extraItems.map((extraItem: any) => {
        if (String(extraItem.id) === String(extraItemId)) {
          return { ...extraItem, quantity: newQuantity };
        }
        return extraItem;
      });

      // Remove extra items with quantity 0
      const filteredExtraItems = updatedExtraItems.filter(
        (item: any) => item.quantity > 0,
      );

      // Update the cart item with new extra items directly (replaces instead of merging)
      try {
        await updateExtraItems(itemId, filteredExtraItems);
      } catch (error) {
        console.error("Error updating extra item quantity:", error);
        showToast("error", "Failed to update item quantity");
      }
    },
    [cartItems, updateExtraItems, showToast],
  );

  // Calculate subtotal for active vendor based on Redux quantities
  const subtotal = useMemo(() => {
    return activeVendorItems.reduce((total: number, item: any) => {
      const itemId = item.id.toString();
      const cartItem = cartItems.find(
        (cartItem: any) => cartItem.id.toString() === itemId,
      );
      const qty = cartItem?.quantity || item.quantity || 0;

      // Calculate price based on base price and quantity - prefer cartItem.product.price if available
      const basePrice = parseFloat(cartItem?.product?.price)
        || parseFloat(cartItem?.product?.product_price)
        || parseFloat(item.price)
        || parseFloat(item.product_price)
        || 0;

      // Calculate extra items total (fixed amount, not multiplied by product quantity)
      const extraItems = cartItem?.extraItems || item.extraItems || [];
      const extraItemsTotal = extraItems.reduce(
        (sum: number, extraItem: any) => {
          return sum + ((parseFloat(extraItem.price) || 0) * (extraItem.quantity || 0));
        },
        0,
      );

      // Total = (base price * quantity) + extra items total
      const itemTotal = (basePrice * qty) + extraItemsTotal;

      return total + itemTotal;
    }, 0);
  }, [activeVendorItems, cartItems]);

  const handleCheckOut = () => {
    // Validate that an address is selected
    if (!selectedAddressId || selectedAddress === "Select delivery address") {
      showToast("error", "Please select a delivery address");
      setShowAddressModal(true);
      return;
    }

    // Get the full address object
    const selectedAddressObj = addresses.find(
      (addr) => addr.id === selectedAddressId,
    );
    if (!selectedAddressObj) {
      showToast("error", "Please select a valid delivery address");
      setShowAddressModal(true);
      return;
    }

    // Format delivery address string
    const deliveryAddressString =
      selectedAddressObj.address?.trim() ||
      `${selectedAddressObj.full_name || ""}, ${selectedAddressObj.city || ""}, ${selectedAddressObj.state || ""}`
        .replace(/^,\s*|,\s*$/g, "")
        .trim();

    // Prepare cart data grouped by stores for the payment API
    // If a specific vendor tab is selected (active !== 0), only include that vendor
    // If "All" tab is selected (active === 0), include all vendors
    const vendorsToProcess =
      active === 0
        ? vendors // All vendors - multi-store payment
        : vendors[active - 1]
          ? [vendors[active - 1]] // Single vendor - active is 1-indexed
          : [];

    const storesData = vendorsToProcess.map((vendor) => {
      const storeItems = vendor.items;

      // Calculate store total
      const storeTotal = storeItems.reduce((total: number, item: any) => {
        const cartItem = cartItems.find(
          (ci: any) => ci.id.toString() === item.id.toString(),
        );
        // Prefer cartItem.product.price if available, otherwise use item.price
        const basePrice = parseFloat(cartItem?.product?.price)
          || parseFloat(cartItem?.product?.product_price)
          || parseFloat(item.price)
          || parseFloat(item.product_price)
          || 0;
        const qty = cartItem?.quantity || 1;

        // Calculate extra items total
        const extraItems = cartItem?.extraItems || [];
        const extraItemsTotal = extraItems.reduce(
          (sum: number, extraItem: any) => {
            return sum + ((parseFloat(extraItem.price) || 0) * (extraItem.quantity || 0));
          },
          0,
        );

        return total + (basePrice * qty) + extraItemsTotal;
      }, 0);

      return {
        store_id: vendor.id,
        store_name: vendor.name,
        store_image: vendor.image,
        items: storeItems.map((item: any) => {
          const cartItem = cartItems.find(
            (ci: any) => ci.id.toString() === item.id.toString(),
          );
          return {
            product_id: item.id,
            quantity: cartItem?.quantity || 0,
            price: parseFloat(item.price) || 0,
            complementaryItems: cartItem?.complementaryItems || [],
            extraItems: cartItem?.extraItems || [],
            note: cartItem?.note || "",
          };
        }),
        total_amount: storeTotal,
      };
    });

    // Calculate total amount across all stores
    const amountToPay = subtotal;

    router.push({
      pathname: "/(call)/ConfirmPayment",
      params: {
        source: source,
        totalPrice: amountToPay.toFixed(2),
        // Pass cart data as JSON string (route params must be strings)
        cartData: JSON.stringify(storesData),
        deliveryAddress: deliveryAddressString,
        selectedAddressId: selectedAddressId,
      },
    });
  };

  const handleDeleteAllCart = async () => {
    setIsDeletingCart(true);
    try {
      await clearCart();
      setShowDeleteCartModal(false);
    } catch (error) {
      console.error("Error clearing cart:", error);
    } finally {
      setIsDeletingCart(false);
    }
  };

  const renderTabScene = useCallback(
    (tabId: number) => {
      // For "All" tab, render grouped vendors with collapsible sections
      if (tabId === 0) {
        return (
          <FlatList
            data={groupedVendors}
            keyExtractor={(vendor) => vendor.id}
            ListHeaderComponent={
              cartItems.length > 0 ? (
                <View
                  key={`address-header-${selectedAddress}`}
                  style={{
                    paddingBottom: 16,
                    marginTop: 0,
                    paddingHorizontal: 16,
                  }}
                >
                  <ClickDropdownSheet
                    onClick={() => setShowAddressModal((prev) => !prev)}
                    placeholder="Select delivery address"
                    selectedVal={selectedAddress}
                    bgColor={Colors.background.modal}
                    title="Select delivery address"
                  />
                </View>
              ) : null
            }
            renderItem={({ item: vendor, index: vendorIndex }) => {
              const isExpanded = expandedVendors.has(vendor.id);
              const vendorItems = vendor.items || [];

              return (
                <View className="mb-6">
                  {/* Vendor Header with Collapse/Expand */}
                  <TouchableOpacity
                    onPress={() => toggleVendor(vendor.id)}
                    className="flex-row justify-between items-center mb-4 px-4"
                  >
                    <Typography
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={{ textTransform: "capitalize", flexShrink: 1 }}
                      color={Colors.white.main}
                      size={16}
                      weight="700"
                    >
                      {vendor?.name}
                    </Typography>
                    <Feather
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={24}
                      color="#B5B5B5"
                    />
                  </TouchableOpacity>

                  {/* Vendor Items - Only show if expanded */}
                  {isExpanded && (
                    <>
                      {vendorItems.map((item: any, itemIndex: number) => {
                        // Get quantity and note from cart items
                        const itemId = item.id.toString();
                        const cartItem = cartItems.find(
                          (cartItem: any) => cartItem.id.toString() === itemId,
                        );
                        const currentQuantity =
                          cartItem?.quantity || item.quantity || 0;
                        const itemNote = cartItem?.note || "";

                        // Get extra items - ensure it's an array
                        const extraItems = Array.isArray(cartItem?.extraItems)
                          ? cartItem.extraItems
                          : Array.isArray(item.extraItems)
                            ? item.extraItems
                            : [];

                        // Handle complementary items - normalize to array format
                        const complementaryItemsRaw =
                          cartItem?.complementaryItems ||
                          item.complementaryItems ||
                          [];
                        const complementaryItems =
                          Array.isArray(complementaryItemsRaw) &&
                          complementaryItemsRaw.length > 0
                            ? complementaryItemsRaw.map((compItem: any) => {
                                if (typeof compItem === "string") {
                                  return { id: compItem };
                                }
                                return compItem.id
                                  ? compItem
                                  : { id: compItem };
                              })
                            : [];

                        // Update item data with current quantity and recalculated total price
                        // Prefer cartItem.product.price if available, otherwise use item.price
                        const basePrice = parseFloat(cartItem?.product?.price)
                          || parseFloat(cartItem?.product?.product_price)
                          || parseFloat(item.price)
                          || parseFloat(item.product_price)
                          || 0;

                        // Calculate extra items total for this item (fixed amount, not multiplied by product quantity)
                        const extraItemsTotal = (extraItems || []).reduce(
                          (sum: number, extraItem: any) => {
                            return sum + ((parseFloat(extraItem.price) || 0) * (extraItem.quantity || 0));
                          },
                          0,
                        );

                        // Total price = (base price * quantity) + extra items total
                        // Only base product price is multiplied by quantity, extra items are added once
                        const updatedItem = {
                          ...item,
                          quantity: currentQuantity,
                          total_price: ((basePrice * (currentQuantity || 1)) + extraItemsTotal).toFixed(2),
                        };

                        const extrasGroups = item.extras_groups || [];
                        const complementaryGroups = item.complimentary_groups || [];
                        const isLastItem = itemIndex === vendorItems.length - 1;

                        // Get available quantity from product - check multiple possible fields
                        const availableQuantity = parseFloat(cartItem?.product?.available_quantity)
                          || parseFloat(cartItem?.product?.availableQuantity)
                          || parseFloat(cartItem?.product?.quantity)
                          || parseFloat(cartItem?.product?.stock)
                          || parseFloat(cartItem?.product?.stock_quantity)
                          || parseFloat(item?.available_quantity)
                          || parseFloat(item?.availableQuantity)
                          || parseFloat(item?.quantity)
                          || parseFloat(item?.stock)
                          || parseFloat(item?.stock_quantity)
                          || Infinity;

                        return (
                          <View className="px-4" key={item.id}>
                            <CartCard
                              quantity={currentQuantity}
                              onIncrement={() => handleIncrement(item.id)}
                              data={updatedItem}
                              onDecrement={() => handleDecrement(item.id)}
                              onRemove={() => handleRemove(item.id)}
                              onNoteUpdate={(note: string) =>
                                handleNoteUpdate(item.id, note)
                              }
                              note={itemNote}
                              lastItem={isLastItem}
                              extraItems={extraItems}
                              complementaryItems={complementaryItems}
                              extrasGroups={extrasGroups}
                              complementaryGroups={complementaryGroups}
                              onExtraItemQuantityChange={
                                handleExtraItemQuantityChange
                              }
                              availableQuantity={availableQuantity}
                            />
                          </View>
                        );
                      })}

                      {/* Vendor Subtotal - Show after all items */}
                      {vendorItems.length > 0 && (
                        <View className="px-4 mt-4 mb-2">
                          <View className="flex-row justify-between items-center">
                            <Typography
                              size={16}
                              weight="400"
                              style={{ color: "#ECECEC" }}
                            >
                              Subtotal
                            </Typography>
                            <View className="flex-row items-center gap-0.5">
                              <Naira width={14} height={14} />
                              <Typography
                                style={{ color: "#ECECEC" }}
                                size={18}
                                weight="700"
                              >
                                {formatNaira(
                                  vendorItems
                                    .reduce((total: number, item: any) => {
                                      const itemId = item.id.toString();
                                      const cartItem = cartItems.find(
                                        (cartItem: any) =>
                                          cartItem.id.toString() === itemId,
                                      );
                                      const qty =
                                        cartItem?.quantity ||
                                        item.quantity ||
                                        0;
                                      const basePrice =
                                        parseFloat(item.price) || 0;
                                      const extraItems =
                                        cartItem?.extraItems ||
                                        item.extraItems ||
                                        [];
                                      const extraItemsTotal = extraItems.reduce(
                                        (sum: number, extraItem: any) => {
                                          return (
                                            sum +
                                            (extraItem.price || 0) *
                                              (extraItem.quantity || 0)
                                          );
                                        },
                                        0,
                                      );
                                      return (
                                        total +
                                        basePrice * qty +
                                        extraItemsTotal
                                      );
                                    }, 0)
                                    .toFixed(2),
                                )}
                              </Typography>
                            </View>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </View>
              );
            }}
            contentContainerStyle={{
              paddingHorizontal: 0,
              paddingTop: 16,
              paddingBottom: 200,
              flexGrow: 1,
            }}
            ListEmptyComponent={
              isPending ? (
                <ActivityIndicator />
              ) : (
                <View
                  className="items-center justify-center"
                  style={{
                    gap: 12,
                    flex: 1,
                    minHeight: height * 0.5,
                    paddingVertical: 20,
                    marginTop: -80,
                  }}
                >
                  <CartEmpty />
                  <Typography
                    style={{
                      textAlign: "center",
                      paddingHorizontal: 20,
                      marginBottom: 8,
                    }}
                    size={16}
                  >
                    Your cart is empty, browse through stores and add item to
                    cart to see them here
                  </Typography>
                  <TouchableOpacity
                    onPress={() => router.push("/")}
                    className="bg-[#141414] p-4 rounded-full"
                    style={{ marginTop: 8 }}
                  >
                    <GradientText
                      text="Browse stores"
                      colors={["#1288FC", "#0B5297"]}
                    />
                  </TouchableOpacity>
                </View>
              )
            }
            ListFooterComponent={
              groupedVendors.length > 0 ? (
                <View style={{ paddingHorizontal: 16 }}>
                  <View
                    className="flex-row justify-between items-center mb-9 pt-4 pb-4"
                    style={{
                      paddingHorizontal: 0,
                      borderTopWidth: 1,
                      borderTopColor: "#333",
                    }}
                  >
                    <Typography
                      size={18}
                      weight="400"
                      style={{ color: "#ECECEC" }}
                    >
                      Grand Total
                    </Typography>
                    <View className="flex-row items-center gap-0.5">
                      <Naira width={17} height={17} />
                      <Typography
                        style={{ color: "#ECECEC" }}
                        size={24}
                        weight="800"
                      >
                        {formatNaira(subtotal.toFixed(2))}
                      </Typography>
                    </View>
                  </View>
                  {/* <Typography size={16} weight='400' style={{ color: '#DC6803', paddingHorizontal: 0}}>Subtotal amount is not final until reviewed by store owner. For quicker responses try calling store owner.</Typography> */}
                </View>
              ) : null
            }
          />
        );
      }

      // For individual vendor tabs, show items normally
      // tabId is 1-indexed, so tabId - 1 gives us the vendor array index
      const itemsForTab = vendors[tabId - 1]?.items || [];

      return (
        <FlatList
          data={itemsForTab}
          ListHeaderComponent={
            cartItems.length > 0 ? (
              <View
                key={`address-header-vendor-${selectedAddress}`}
                style={{ paddingBottom: 16, marginTop: 0 }}
              >
                <ClickDropdownSheet
                  placeholder="Select delivery address"
                  onClick={() => setShowAddressModal((prev) => !prev)}
                  selectedVal={selectedAddress}
                  bgColor={Colors.background.modal}
                  title="Select delivery address"
                />
              </View>
            ) : null
          }
          renderItem={({ item, index }: { item: any; index: number }) => {
            // Get quantity and note from cart items
            const itemId = item.id.toString();
            const cartItem = cartItems.find(
              (cartItem: any) => cartItem.id.toString() === itemId,
            );
            const currentQuantity = cartItem?.quantity || item.quantity || 0;
            const itemNote = cartItem?.note || "";

            // Get extra items - ensure it's an array
            const extraItems = Array.isArray(cartItem?.extraItems)
              ? cartItem.extraItems
              : Array.isArray(item.extraItems)
                ? item.extraItems
                : [];

            // Handle complementary items - normalize to array format
            // Can be string[] or object[] with id property
            const complementaryItemsRaw =
              cartItem?.complementaryItems || item.complementaryItems || [];
            const complementaryItems =
              Array.isArray(complementaryItemsRaw) &&
              complementaryItemsRaw.length > 0
                ? complementaryItemsRaw.map((compItem: any) => {
                    // If it's a string, convert to object with id
                    if (typeof compItem === "string") {
                      return { id: compItem };
                    }
                    // If it's an object, ensure it has an id
                    return compItem.id ? compItem : { id: compItem };
                  })
                : [];

            // Update item data with current quantity and recalculated total price
            // Prefer cartItem.product.price if available, otherwise use item.price
            const basePrice = parseFloat(cartItem?.product?.price)
              || parseFloat(cartItem?.product?.product_price)
              || parseFloat(item.price)
              || parseFloat(item.product_price)
              || 0;

            // Calculate extra items total for this item (fixed amount, not multiplied by product quantity)
            const extraItemsTotal = (extraItems || []).reduce(
              (sum: number, extraItem: any) => {
                return sum + ((parseFloat(extraItem.price) || 0) * (extraItem.quantity || 0));
              },
              0,
            );

            // Total price = (base price * quantity) + extra items total
            // Only base product price is multiplied by quantity, extra items are added once
            const updatedItem = {
              ...item,
              quantity: currentQuantity,
              total_price: ((basePrice * (currentQuantity || 1)) + extraItemsTotal).toFixed(2),
            };

            // Get extras_groups and complimentary_groups from item
            const extrasGroups = item.extras_groups || [];
            const complementaryGroups = item.complimentary_groups || [];

            // Get available quantity from product - check multiple possible fields
            const availableQuantity = parseFloat(cartItem?.product?.available_quantity)
              || parseFloat(cartItem?.product?.availableQuantity)
              || parseFloat(cartItem?.product?.quantity)
              || parseFloat(cartItem?.product?.stock)
              || parseFloat(cartItem?.product?.stock_quantity)
              || parseFloat(item?.available_quantity)
              || parseFloat(item?.availableQuantity)
              || parseFloat(item?.quantity)
              || parseFloat(item?.stock)
              || parseFloat(item?.stock_quantity)
              || Infinity;

            return (
              <CartCard
                quantity={currentQuantity}
                onIncrement={() => handleIncrement(item.id)}
                data={updatedItem}
                onDecrement={() => handleDecrement(item.id)}
                onRemove={() => handleRemove(item.id)}
                onNoteUpdate={(note: string) => handleNoteUpdate(item.id, note)}
                note={itemNote}
                lastItem={index === itemsForTab.length - 1}
                extraItems={extraItems}
                complementaryItems={complementaryItems}
                extrasGroups={extrasGroups}
                complementaryGroups={complementaryGroups}
                onExtraItemQuantityChange={handleExtraItemQuantityChange}
                availableQuantity={availableQuantity}
                key={item.id}
              />
            );
          }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: itemsForTab.length === 0 ? 0 : 16,
            paddingBottom: itemsForTab.length === 0 ? 0 : 80,
            flexGrow: 1,
            justifyContent: itemsForTab.length === 0 ? "center" : "flex-start",
            minHeight: height * 0.6,
          }}
          ListEmptyComponent={
            isPending ? (
              <ActivityIndicator />
            ) : (
              <View
                className="items-center justify-center"
                style={{
                  gap: 12,
                  flex: 1,
                  minHeight: height * 0.5,
                  paddingVertical: 20,
                  marginTop: -80,
                }}
              >
                <CartEmpty />
                <Typography
                  style={{
                    textAlign: "center",
                    paddingHorizontal: 20,
                    marginBottom: 8,
                  }}
                  size={16}
                >
                  Your cart is empty, browse through stores and add item to cart
                  to see them here
                </Typography>
                <TouchableOpacity
                  onPress={() => router.push("/")}
                  className="bg-[#141414] p-4 rounded-full"
                  style={{ marginTop: 8 }}
                >
                  <GradientText
                    text="Browse stores"
                    colors={["#1288FC", "#0B5297"]}
                  />
                </TouchableOpacity>
              </View>
            )
          }
          ListFooterComponent={
            itemsForTab.length > 0 ? (
              <View>
                <View
                  className="flex-row justify-between items-center mb-9"
                  style={{ paddingHorizontal: 0 }}
                >
                  <Typography
                    size={18}
                    weight="400"
                    style={{ color: "#ECECEC" }}
                  >
                    Subtotal
                  </Typography>
                  <View className="flex-row items-center gap-0.5">
                    <Naira width={17} height={17} />
                    <Typography
                      style={{ color: "#ECECEC" }}
                      size={24}
                      weight="800"
                    >
                      {formatNaira(subtotal.toFixed(2))}
                    </Typography>
                  </View>
                </View>
                {/* <Typography size={16} weight='400' style={{ color: '#DC6803', paddingHorizontal: 0}}>Subtotal amount is not final until reviewed by store owner. For quicker responses try calling store owner.</Typography> */}
              </View>
            ) : null
          }
        />
      );
    },
    [
      vendors,
      cartItems,
      subtotal,
      isPending,
      handleIncrement,
      handleDecrement,
      handleRemove,
      handleNoteUpdate,
      groupedVendors,
      expandedVendors,
      toggleVendor,
      selectedAddress,
    ],
  );
  return (
    <Wrapper
      paddingH={0}
      useBottomSafeArea={false}
      useTopSafeArea={!source || source === "chat"}
    >
      <ImageBackground
        source={
          source === "onCall" ? require("../../assets/images/call bg.png") : ""
        }
        className="h-full w-full"
        style={{ flex: 1 }}
      >
        {source === "onCall" && (
          <View className="mt-16">
            <ActiveCallCard shopName={"Omar`s Kitchen"} timer={"00:01"} />
          </View>
        )}

        <View
          className="h-full w-full py-[10px] flex-1 bg-primary"
          style={{
            borderTopRightRadius: source === "onCall" ? 20 : 0,
            borderTopLeftRadius: source === "onCall" ? 20 : 0,
          }}
        >
          <View
            className="flex-row justify-between items-center "
            style={{
              paddingHorizontal: 16,
              paddingBottom: source === "onCall" ? 12 : 0,
            }}
          >
            <TopHeader title="Cart" otherStyle={{ paddingHorizontal: 0 }} />
            {/* <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: '#B5B5B5' }}>{title??"Oma’s kitchen"}</Typography>
                </View> */}
            {dbCartItems.length > 0 && (
              <Pressable
                onPress={() => setShowDeleteCartModal(true)}
                className="flex-row justify-center items-center h-10 w-10 "
              >
                <DeleteGradientIcon />
              </Pressable>
            )}
          </View>

          <View className="px-0" style={{ flexGrow: 1 }}>
            {tabs.length > 0 && (
              <>
                {/* <Typography style={{ color: '#B5B5B5', marginTop: 26, marginBottom: 16, paddingHorizontal: 16 }} size={18} weight='700'>New orders</Typography> */}

                <SwipeableTabs
                  tabs={tabs}
                  activeTab={active} // 🔥 control TabView
                  onTabChange={(tabId) => setActive(tabId)} // 🔥 sync state
                  customTab={
                    <View className="pb-2" style={{ width: "100%" }}>
                      <AppTabs
                        tabList={tabList}
                        selectedTab={active}
                        contentContainerStyle={{ paddingHorizontal: 16 }}
                        setSelectedTab={(val) => setActive(val)}
                        showCartIconForAll={true}
                      />
                    </View>
                  }
                  tabStyle={true}
                  renderScene={renderTabScene}
                  tabBarStyle="0"
                  sceneContainerStyle={{
                    paddingHorizontal: 0,
                    paddingBottom: 0,
                    marginBottom: 0,
                  }}
                  activeColor={Colors.white.mediumLight}
                  inactiveColor="#8F8F8F"
                  indicatorColor="#ECECEC"
                  getTabHeight={(tabId: number) => {
                    switch (tabId) {
                      case 1:
                      case 2:
                        return height;
                      default:
                        return 280;
                    }
                  }}
                  defaultHeight={height}
                />
              </>
            )}
            {tabs?.length === 0 && (
              <View
                className="items-center justify-center"
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 20,
                  marginTop: -80,
                  gap: 12,
                }}
              >
                <CartEmpty />
                <Typography
                  style={{ textAlign: "center", marginTop: 12 }}
                  size={16}
                >
                  Your cart is empty, browse through stores and add item to cart
                  to see them here
                </Typography>
                <AppButton
                  title="Browse stores"
                  handlePress={() => router.push("/DefaultCall")}
                  style={{ width: 199, marginTop: 8 }}
                />
              </View>
            )}
          </View>
        </View>
        <BottomSheetModal
          snapPoints={["70%"]}
          scrollable={true}
          header={
            <Typography
              size={20}
              weight="600"
              style={{ color: Colors.white.main }}
            >
              Select delivery address
            </Typography>
          }
          visible={showAddressModal}
          onClose={() => setShowAddressModal(false)}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          {isLoadingAddresses ? (
            <View
              className="items-center justify-center"
              style={{ minHeight: 200, paddingVertical: 40 }}
            >
              <ActivityIndicator size="large" color={Colors.white.main} />
              <Typography
                size={16}
                color={Colors.gray.medium}
                style={{ marginTop: 12 }}
              >
                Loading addresses...
              </Typography>
            </View>
          ) : addresses.length === 0 ? (
            <View className="" style={{ minHeight: 200, paddingVertical: 40 }}>
              <TouchableOpacity
                className="flex-row items-center gap-x-2 justify-between mb-4 pb-4"
                onPress={() => {
                  setShowAddressModal(false);
                  router.push("/SetNewAdress");
                }}
              >
                <Typography size={16} weight="400" style={{ color: "#ECECEC" }}>
                  Add new address
                </Typography>
                <PlusIcon width={20} height={20} />
              </TouchableOpacity>
              <Typography
                align="center"
                size={16}
                style={{ marginTop: 8 }}
                color={Colors.gray.medium}
              >
                No saved addresses yet
              </Typography>
            </View>
          ) : (
            <View style={{ paddingBottom: 20 }}>
              {/* Add new address button at top */}
              <TouchableOpacity
                className="flex-row items-center gap-x-2 justify-between mb-4 pb-4 ]"
                onPress={() => {
                  setShowAddressModal(false);
                  router.push("/SetNewAdress");
                }}
              >
                <Typography size={16} weight="400" style={{ color: "#ECECEC" }}>
                  Add new address
                </Typography>
                <PlusIcon width={20} height={20} color={"#1288FC"} />
              </TouchableOpacity>

              {/* Address list */}
              {addresses?.map((address) => {
                const isSelected = selectedAddressId === address.id;
                return (
                  <TouchableOpacity
                    key={address.id}
                    onPress={() => handleAddressSelect(address)}
                    className="bg-[#141414] p-4 rounded-xl mb-4"
                  >
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1 mr-4">
                        <View className="flex-row  items-center gap-x-2 mb-2">
                          <Typography color="white" size={18} weight="600">
                            {address.full_name}
                          </Typography>
                          <Typography size={16} color={Colors.white.dark}>
                            {address?.phone_number}
                          </Typography>
                        </View>
                        <Typography
                          size={16}
                          color="white"
                          style={{ flexWrap: "wrap" }}
                        >
                          {address.address}
                        </Typography>
                      </View>
                      <RadioBtn
                        active={isSelected}
                        handlePress={() => handleAddressSelect(address)}
                      />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </BottomSheetModal>
        <BlockUserModal
          svg={<Delete width={24} height={24} />}
          visible={showDeleteCartModal}
          onClose={() => setShowDeleteCartModal(false)}
          onCancel={() => setShowDeleteCartModal(false)}
          onBlock={handleDeleteAllCart}
          title="Clear cart"
          subTitle1="Are you sure you want to delete all items from your cart? This action cannot be undone."
          leftBtnText="Cancel"
          rightBtnText="Delete"
          variant="danger"
          loading={isDeletingCart}
        />
        <CheckoutModal
          checkOutBtn={handleCheckOut}
          cartSent={cartSent}
          visible={showCheckout}
          onClose={() => setShowCheckout(false)}
          leftBtnText={"Remind me later"}
          rightBtnText={"Check out"}
          img={images.livecart}
          title={"Checkout now!"}
          descr={
            "Vendor has reviewed your cart, you can proceed to check out now."
          }
        />
        {tabs.length > 0 && cartItems.length > 0 && (
          <View
            style={{
              paddingHorizontal: 16,
              bottom: insets.bottom,
              position: "absolute",
              right: 5,
              left: 5,
            }}
          >
            <GradientBtn
              disabled={false}
              title={"Proceed to pay"}
              handlePress={handleCheckOut}
              size={16}
              weight="600"
              color="#fff"
            />
          </View>
        )}
      </ImageBackground>
    </Wrapper>
  );
};

export default Cart;

// `Send cart to ${getActiveVendorName()}`
