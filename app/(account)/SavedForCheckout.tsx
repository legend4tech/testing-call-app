import CartEmpty from "@/assets/svgs/cartBox.svg";
import GradientBtn from '@/components/buttons/GradientBtn';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import AppTabs from '@/components/ui/AppTabs';
import CartCard from '@/components/ui/homeModules/CartCard';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import { Colors } from '@/constants/Colors';
import { formatNaira } from "@/helpers/utils/utils";
import { useCart } from '@/hooks/useCart';
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const SavedForCheckout = () => {
    // Get cart from SQLite database
    const { cartItems: dbCartItems, isLoading: isPending, updateQuantity, removeFromCart, updateNote } = useCart();
    
    // Convert database cart items to the format expected by the component
    const cartItems = useMemo(() => {
        return dbCartItems.map((dbItem) => ({
            id: dbItem.item_id,
            product: dbItem.product,
            quantity: dbItem.quantity,
            complementaryItems: dbItem.complementaryItems || [],
            extraItems: dbItem.extraItems || [],
            note: dbItem.note || '',
        }));
    }, [dbCartItems]);
    const handleCheckOut = () => {
        
        router.push({
            pathname: "/(call)/ReviewCart",
            // params: { source: source }
        })
    }
    // Group cart items by vendor/store (same logic as Cart page)
    const vendorsMap = useMemo(() => {
        const map = new Map<string, any>();
        
        cartItems.forEach((cartItem: any) => {
            // Extract store ID - try multiple possible fields
            const storeId = cartItem.product?.store_id?.toString() 
                || cartItem.product?.store?.id?.toString() 
                || `store_${cartItem.id}`;
            
            // Extract store name - try multiple possible fields in priority order
            const storeName = cartItem.product?.store_name 
                || cartItem.product?.storeName
                || cartItem.product?.store?.name
                || cartItem.product?.name
                || 'Store';
            
            // Extract store image - try multiple possible fields (exclude product image fields)
            const storeImage = cartItem.product?.store_image
                || cartItem.product?.store?.logo_image_url
                || cartItem.product?.store?.banner_image_url
                || cartItem.product?.store?.image
                || cartItem.product?.storeImage
                || '';
            
            if (!map.has(storeId)) {
                map.set(storeId, {
                    id: storeId,
                    name: storeName,
                    image: storeImage,
                    items: []
                });
            }
            
            const basePrice = cartItem.product?.price || 0;

            // Calculate extra items total (fixed amount, not multiplied by product quantity)
            const extraItemsTotal = (cartItem.extraItems || []).reduce((sum: number, extraItem: any) => {
                return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
            }, 0);

            // Total price = (base price * quantity) + extra items total
            // Only base product price is multiplied by quantity, extra items are added once
            const totalPrice = (basePrice * cartItem.quantity) + extraItemsTotal;
            
            // Get product image - try multiple fields in priority order
            const productImage = cartItem.product?.images?.[0]?.url
                || cartItem.product?.images?.[0]?.uri
                || cartItem.product?.product_image_url
                || cartItem.product?.product_image_id
                || cartItem.product?.image_url
                || cartItem.product?.image
                || '';
            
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
                note: cartItem.note || '' // Include note in item data
            };
            
            map.get(storeId).items.push(item);
        });
        
        return map;
    }, [cartItems]);

    // Create dynamic tabs and tabList from vendors
    const vendors = useMemo(() => {
        return Array.from(vendorsMap.values());
    }, [vendorsMap]);

    const tabs = useMemo(() => {
        return vendors.map((vendor, index) => ({
            id: parseInt(vendor.id) || index + 1,
            label: vendor.name,
            key: vendor.id
        }));
    }, [vendors]);

    const tabList = useMemo(() => {
        return vendors.map((vendor, index) => ({
            label: vendor.name || 'Store',
            value: parseInt(vendor.id) || index + 1,
            image: vendor.image || ''
        }));
    }, [vendors]);

    // Set active tab to first vendor if available
    const [activeTab, setActiveTab] = useState(tabs.length > 0 ? tabs[0].id : 1);

    // Update active tab when tabs change
    React.useEffect(() => {
        if (tabs.length > 0 && !tabs.find(t => t.id === activeTab)) {
            setActiveTab(tabs[0].id);
        }
    }, [tabs, activeTab]);

    // Get items for the active vendor
    const activeVendorItems = useMemo(() => {
        const activeVendor = vendors.find(v => (parseInt(v.id) || vendors.indexOf(v) + 1) === activeTab);
        return activeVendor?.items || [];
    }, [vendors, activeTab]);

    const inset = useSafeAreaInsets();
    const { height } = Dimensions.get("window");

    // Get current quantities from Redux cart items
    const getQuantityForItem = useCallback((itemId: string | number) => {
        const cartItem = cartItems.find((item: any) => item.id.toString() === itemId.toString());
        return cartItem?.quantity || 0;
    }, [cartItems]);

    const handleIncrement = useCallback(async (id: number | string) => {
        const itemId = id.toString();
        const cartItem = cartItems.find((item: any) => item.id.toString() === itemId);
        
        if (cartItem) {
            const newQuantity = (cartItem.quantity || 0) + 1;
            await updateQuantity(itemId, newQuantity);
        }
    }, [cartItems, updateQuantity]);

    const handleDecrement = useCallback(async (id: number | string) => {
        const itemId = id.toString();
        const cartItem = cartItems.find((item: any) => item.id.toString() === itemId);
        
        if (cartItem) {
            const currentQuantity = cartItem.quantity || 0;
            // Don't allow quantity to go below 1
            if (currentQuantity > 1) {
                const newQuantity = currentQuantity - 1;
                await updateQuantity(itemId, newQuantity);
            }
        }
    }, [cartItems, updateQuantity]);

    const handleRemove = useCallback(async (id: number | string) => {
        const itemId = id.toString();
        await removeFromCart(itemId);
    }, [removeFromCart]);

    const handleNoteUpdate = useCallback(async (itemId: number | string, note: string) => {
        const id = itemId.toString();
        await updateNote(id, note);
    }, [updateNote]);

    // Calculate subtotal for active vendor based on Redux quantities
    const subtotal = useMemo(() => {
        return activeVendorItems.reduce((total: number, item: any) => {
            const itemId = item.id.toString();
            const cartItem = cartItems.find((cartItem: any) => cartItem.id.toString() === itemId);
            const qty = cartItem?.quantity || item.quantity || 0;

            // Calculate price based on base price and quantity
            const basePrice = parseFloat(item.price) || 0;

            // Calculate extra items total (fixed amount, not multiplied by product quantity)
            const extraItems = cartItem?.extraItems || item.extraItems || [];
            const extraItemsTotal = extraItems.reduce((sum: number, extraItem: any) => {
                return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
            }, 0);

            // Total = (base price * quantity) + extra items total
            const itemTotal = (basePrice * qty) + extraItemsTotal;

            return total + itemTotal;
        }, 0);
    }, [activeVendorItems, cartItems]);

    // Get active vendor name
    const getActiveVendorName = () => {
        const activeVendor = vendors.find(v => (parseInt(v.id) || vendors.indexOf(v) + 1) === activeTab);
        return activeVendor?.name || "Store";
    };

    const renderTabScene = useCallback((tabId: number) => {
        // Find vendor items for this tab
        const vendorForTab = vendors.find(v => (parseInt(v.id) || vendors.indexOf(v) + 1) === tabId);
        const itemsForTab = vendorForTab?.items || [];

        return (
            <FlatList
                data={itemsForTab}
                style={{ flex: 1 }}
                renderItem={({ item, index }: { item: any; index: number }) => {
                    // Get quantity and note from cart items
                    const itemId = item.id.toString();
                    const cartItem = cartItems.find((cartItem: any) => cartItem.id.toString() === itemId);
                    const currentQuantity = cartItem?.quantity || item.quantity || 0;
                    const itemNote = cartItem?.note || '';

                    // Get extra items - ensure it's an array
                    const extraItems = Array.isArray(cartItem?.extraItems)
                        ? cartItem.extraItems
                        : Array.isArray(item.extraItems)
                            ? item.extraItems
                            : [];

                    // Handle complementary items - normalize to array format
                    // Can be string[] or object[] with id property
                    const complementaryItemsRaw = cartItem?.complementaryItems || item.complementaryItems || [];
                    const complementaryItems = Array.isArray(complementaryItemsRaw) && complementaryItemsRaw.length > 0
                        ? complementaryItemsRaw.map((compItem: any) => {
                            // If it's a string, convert to object with id
                            if (typeof compItem === 'string') {
                                return { id: compItem };
                            }
                            // If it's an object, ensure it has an id
                            return compItem.id ? compItem : { id: compItem };
                        })
                        : [];

                    // Update item data with current quantity and recalculated total price
                    const basePrice = parseFloat(item.price) || 0;

                    // Calculate extra items total for this item (fixed amount, not multiplied by product quantity)
                    const extraItemsTotal = (extraItems || []).reduce((sum: number, extraItem: any) => {
                        return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
                    }, 0);

                    // Total price = (base price * quantity) + extra items total
                    // Only base product price is multiplied by quantity, extra items are added once
                    const updatedItem = {
                        ...item,
                        quantity: currentQuantity,
                        total_price: ((basePrice * currentQuantity) + extraItemsTotal).toFixed(2)
                    };

                    // Get extras_groups and complimentary_groups from item
                    const extrasGroups = item.extras_groups || [];
                    const complementaryGroups = item.complimentary_groups || [];
                    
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
                            key={item.id}
                        />
                    );
                }}
                contentContainerStyle={{ 
                    paddingHorizontal: 16, 
                    paddingTop: itemsForTab.length === 0 ? 0 : 16, 
                    paddingBottom: itemsForTab.length === 0 ? 0 : 80,
                    flexGrow: 1,
                }}
                ListHeaderComponent={
                    itemsForTab.length > 0 ? (
                        <Typography color="#DC6803" style={{ marginTop: 19, marginBottom: 22 }}>
                            Your cart will be cleared after 24 hours of viewing a reviewed cart without checking out
                        </Typography>
                    ) : null
                }
                ListEmptyComponent={isPending ? <ActivityIndicator /> : (
                    <View className='items-center justify-center' style={{ 
                        gap: 12,
                        flex: 1,
                        minHeight: height * 0.5,
                        paddingVertical: 50
                    }}>
                        <CartEmpty />
                        <Typography style={{ textAlign: 'center', paddingHorizontal: 20 }} size={16}>Your cart is empty, browse through stores and add item to cart to see them here</Typography>
                    </View>
                )}
                ListFooterComponent={itemsForTab.length > 0 ? (
                    <View>
                        <View className='flex-row justify-between items-center mb-9' style={{ paddingHorizontal: 0 }}>
                            <Typography size={18} weight='400' style={{ color: '#ECECEC' }}>Subtotal</Typography>
                            <View className='flex-row items-center gap-0.5'>
                                <Naira width={17} height={17} />
                                <Typography style={{ color: '#ECECEC' }} size={24} weight='800'>{formatNaira(subtotal.toFixed(2))}</Typography>
                            </View>
                        </View>
                        <Typography size={16} weight='400' style={{ color: '#DC6803', paddingHorizontal: 0}}>Subtotal amount is not final until reviewed by store owner. For quicker responses try calling store owner.</Typography>
                    </View>
                ) : null}
            />
        );
    }, [vendors, cartItems, subtotal, isPending, handleIncrement, handleDecrement, handleRemove, handleNoteUpdate, height]);

    return (
        // <Wrapper paddingH={0} useBottomSafeArea={false}>
        <SafeAreaView className='flex-1 bg-primary'>

      
            <View className='px-4'>
                <TopHeader title='Saved for checkout' otherStyle={{paddingHorizontal:0}}/>
            </View>

            <View className="px-0" style={{ flexGrow: 1 }}>
                {tabs.length > 0 ? (
                    <>
                        <Typography style={{ color: '#B5B5B5', marginTop: 26, marginBottom: 16, paddingHorizontal: 16 }} size={18} weight='700'>New orders</Typography>
                        <SwipeableTabs
                            tabs={tabs}
                            activeTab={activeTab}
                            onTabChange={(tabId) => setActiveTab(tabId)}
                            customTab={
                                <View className='pb-8' style={{ width: '100%' }}>
                                    <AppTabs 
                                        tabList={tabList} 
                                        selectedTab={activeTab}
                                        contentContainerStyle={{ paddingHorizontal: 6 }} 
                                        setSelectedTab={(val) => setActiveTab(val)}
                                    />
                                </View>
                            }
                            tabStyle={true}
                            renderScene={renderTabScene}
                            tabBarStyle="0"
                            sceneContainerStyle={{
                                paddingHorizontal: 0, 
                                paddingBottom: 0,
                                marginBottom: 0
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
                                        return "100%";
                                }
                            }}
                            defaultHeight={height}
                        />
                    </>
                ) : (
                    <View className='items-center justify-center' style={{ 
                        flex: 1, 
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 20
                    }}>
                        <CartEmpty />
                        <Typography style={{ textAlign: 'center', marginTop: 12 }} size={16}>Your cart is empty, browse through stores and add item to cart to see them here</Typography>
                    </View>
                )}
            </View>

            {tabs.length > 0 && (
                <View style={[styles.buttonContainer, {bottom: inset.bottom}]}>
                    <GradientBtn disabled={false} title={"Checkout"} handlePress={handleCheckOut} size={16} weight="600" color="#fff" />
                </View>
            )}
            </SafeAreaView>
        // </Wrapper>
    )
}

export default SavedForCheckout

const styles = StyleSheet.create({
    buttonContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        paddingHorizontal: 16,
    }
})

// Send cart to ${getActiveVendorName()}`