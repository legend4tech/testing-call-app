import AppButton from '@/components/buttons/AppButton';
import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import AppTabs from '@/components/ui/AppTabs';
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard';
import ReviewCartCard from '@/components/ui/homeModules/ReviewCartCard';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import { Option } from '@/helpers/types/types';
import { useCart } from '@/hooks/useCart';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Dimensions, FlatList, ImageBackground, Keyboard, Pressable, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const address = [
    { value: 'uiii', label: '32 Crescent Avenue, Wuse II Abuja' }
]

const ReviewCart = () => {
    const { control } = useForm();
    // Get cart from SQLite database
    const { cartItems: dbCartItems, isLoading: isPending, updateQuantity } = useCart();
    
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

    // Group cart items by vendor/store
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
                || cartItem.product?.name // Sometimes store name might be in name field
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
            const totalPrice = basePrice * cartItem.quantity;

            // Get product image - try multiple fields in priority order
            // Images array is the primary source (matches VendorProfileProductView structure)
            const productImage = cartItem.product?.images?.[0]?.url
                || cartItem.product?.images?.[0]?.uri
                || cartItem.product?.product_image_url
                || cartItem.product?.product_image_id
                || cartItem.product?.image_url
                || cartItem.product?.image
                || '';

            const item = {
                id: parseInt(cartItem.id) || cartItem.id,
                ...cartItem.product,
                quantity: cartItem.quantity,
                total_price: totalPrice.toString(),
                complementaryItems: cartItem.complementaryItems || [],
                store_id: storeId,
                // Ensure product image fields are included
                product_image_id: productImage,
                product_image_url: productImage,
                images: cartItem.product?.images || []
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
            image: vendor.image || '' // Use actual store image, empty string if not found
        }));
    }, [vendors]);

    // Set active tab to first vendor if available
    const [active, setActive] = useState(tabs.length > 0 ? tabs[0].id : 1);

    // Update active tab when tabs change
    React.useEffect(() => {
        if (tabs.length > 0 && !tabs.find(t => t.id === active)) {
            setActive(tabs[0].id);
        }
    }, [tabs, active]);

    // Get items for the active vendor
    const activeVendorItems = useMemo(() => {
        const activeVendor = vendors.find(v => (parseInt(v.id) || vendors.indexOf(v) + 1) === active);
        return activeVendor?.items || [];
    }, [vendors, active]);

    const { source } = useLocalSearchParams()
    const insets = useSafeAreaInsets();
    const { height } = Dimensions.get("window")
    const [selectedAddress, setSelectedAddress] = useState<Option | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const closeDropdown = () => {
        if (isDropdownOpen) setIsDropdownOpen(false);
    };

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

    // Calculate total price across ALL cart items (all vendors)
    const totalCartAmount = useMemo(() => {
        return cartItems.reduce((total: number, cartItem: any) => {
            const basePrice = cartItem.product?.price || 0;
            const qty = cartItem.quantity || 0;
            
            // Calculate extra items total
            const extraItems = cartItem.extraItems || [];
            const extraItemsTotal = extraItems.reduce((sum: number, extraItem: any) => {
                return sum + ((extraItem.price || 0) * (extraItem.quantity || 0));
            }, 0);
            
            // Total = (base price * quantity) + extra items total
            const itemTotal = (basePrice * qty) + extraItemsTotal;
            
            return total + itemTotal;
        }, 0);
    }, [cartItems]);

    useEffect(() => {
        setSelectedAddress(address[0])
    }, [])

    const handleSelect = (value: string) => {
        const selected = address.find(address => address.value === value) || null;
        setSelectedAddress(selected);
    };

    const proceedToPay = () => {
        router.push({
            pathname: "/(call)/ConfirmPayment",
            params: { 
                source: source,
                totalPrice: totalCartAmount.toString()
            }
        });
    }

    // Render tab scene for SwipeableTabs
    const renderTabScene = useCallback((tabId: number) => {
        // Find vendor items for this tab
        const vendorForTab = vendors.find(v => (parseInt(v.id) || vendors.indexOf(v) + 1) === tabId);
        const itemsForTab = vendorForTab?.items || [];

        return (
            <FlatList
                data={itemsForTab}
                renderItem={({ item, index }: { item: any; index: number }) => {
                    // Get quantity from Redux
                    const itemId = item.id.toString();
                    const cartItem = cartItems.find((cartItem: any) => cartItem.id.toString() === itemId);
                    const currentQuantity = cartItem?.quantity || item.quantity || 0;

                    // Prepare item data for ReviewCartCard
                    const itemData = {
                        id: item.id,
                        name: item.product_name || item.name || 'Product',
                        price: parseFloat(item.price) || 0,
                        desc: item.description || item.desc || '',
                        addNote: false,
                        // Include image fields for ReviewCartCard
                        product_image_url: item.product_image_url,
                        product_image_id: item.product_image_id,
                        images: item.images || [],
                        image_url: item.image_url,
                        image: item.image
                    };

                    return (
                        <ReviewCartCard
                            quantity={currentQuantity}
                            onIncrement={() => handleIncrement(item.id)}
                            onDecrement={() => handleDecrement(item.id)}
                            lastItem={index === itemsForTab.length - 1}
                            key={item.id}
                            data={itemData}
                        />
                    );
                }}
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingTop: itemsForTab.length === 0 ? 0 : 16,
                    paddingBottom: itemsForTab.length === 0 ? 0 : 80,
                    flexGrow: 1,
                    justifyContent: itemsForTab.length === 0 ? 'center' : 'flex-start',
                    minHeight: height * 0.6
                }}
                ListEmptyComponent={isPending ? <ActivityIndicator /> : (
                    <View className='items-center justify-center' style={{
                        gap: 12,
                        flex: 1,
                        minHeight: height * 0.5,
                        paddingVertical: 50
                    }}>
                        <Typography style={{ textAlign: 'center', paddingHorizontal: 20 }} size={16}>No items in cart for this store</Typography>
                    </View>
                )}
                ListHeaderComponent={itemsForTab.length > 0 ? (
                    <View>
                        <Typography size={16} weight='400' style={{ color: '#DC6803', paddingHorizontal: 0, marginTop: 16 }}>Your cart will be cleared after 24 hours of viewing a reviewed cart without checking out</Typography>
                        {/* <Typography size={16} weight='500' style={{ color: Colors.gray.medium, paddingHorizontal: 0, marginTop: 8 }}>Enter or select delivery address</Typography> */}
                        {/* <View className='z-50  mb-2' style={{ paddingHorizontal: 0 }}>
                            <Dropdown bgStyle={Colors.background.modal} isOpen={isDropdownOpen} setIsOpen={setIsDropdownOpen} btnHeight={55} handleSelect={handleSelect} options={address} placeholder={`${selectedAddress?.label}`} />
                        </View> */}
                        <View className='mt-2'>

                            <FormField name='delivery_address' label="Delivery address"
                                placeholder="Enter your preferred delivery address"
                                control={control}
                                onChangeText={handleSelect} />

                        </View>

                        <View className='flex-row justify-between items-center mt-6' style={{ paddingHorizontal: 0 }}>
                            <Typography size={18} weight='400' style={{ color: Colors.white.light }}>Total</Typography>
                            <View className='flex-row items-center gap-0.5 '>
                                <Naira width={16} height={16} />
                                <Typography style={{ color: Colors.white.light }} size={24} weight='800'>{subtotal.toFixed(2)}</Typography>
                            </View>
                        </View>
                    </View>
                ) : null}
            />
        );
    }, [vendors, cartItems, isPending, handleIncrement, handleDecrement, height, isDropdownOpen, selectedAddress, subtotal]);

    return (
        <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); closeDropdown(); }}>
            <Wrapper paddingH={0} useBottomSafeArea={false} useTopSafeArea={!source || source === "chat"} >
                <ImageBackground source={source === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} >
                    {source === 'onCall' && (
                        <View className='mt-16'>
                            <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
                        </View>
                    )}

                    <View className="h-full w-full py-[10px] flex-1 bg-primary" style={{ borderTopRightRadius: source === 'onCall' ? 20 : 0, borderTopLeftRadius: source === 'onCall' ? 20 : 0 }}>
                        <View className="flex-row justify-between items-center " style={{ paddingHorizontal: 16, paddingBottom: source === "onCall" ? 12 : 0 }}>
                            <TopHeader title='Cart' otherStyle={{ paddingHorizontal: 0 }} />
                            <Pressable onPress={() => { }} className='flex-row justify-center items-center h-10 w-10 bg-[#1C1C1C] rounded-full'>
                                <MaterialIcons name="more-vert" size={24} color="#ECECEC" />
                            </Pressable>
                        </View>

                        <View className="px-0" style={{ flexGrow: 1 }}>
                            {tabs?.length > 0 && (
                                <>
                                    <Typography style={{ color: Colors.white.dark, marginTop: 26, marginBottom: 16, paddingHorizontal: 16 }} size={16} weight='400'>Payment pending</Typography>

                                    <SwipeableTabs
                                        tabs={tabs}
                                        activeTab={active}  // 🔥 control TabView
                                        onTabChange={(tabId) => setActive(tabId)} // 🔥 sync state
                                        customTab={
                                            <View className='pb-8' style={{ width: '100%' }}>
                                                <AppTabs tabList={tabList} selectedTab={active} contentContainerStyle={{ paddingHorizontal: 6 }} setSelectedTab={(val) => setActive(val)} />
                                            </View>
                                        }
                                        tabStyle={true}
                                        renderScene={renderTabScene}
                                        tabBarStyle="0"
                                        sceneContainerStyle={{
                                            paddingHorizontal: 0, paddingBottom: 0,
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
                                                    return 280;
                                            }
                                        }}
                                        defaultHeight={height}
                                    />
                                </>
                            )}
                            {tabs.length === 0 && (
                                <View className='items-center justify-center' style={{
                                    flex: 1,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    paddingHorizontal: 20
                                }}>
                                    <Typography style={{ textAlign: 'center', marginTop: 12 }} size={16}>Your cart is empty</Typography>
                                </View>
                            )}
                        </View>
                    </View>
                    {tabs?.length > 0 && (
                        <View style={{ paddingHorizontal: 16, bottom: insets.bottom, position: "absolute", right: 5, left: 5, }}>
                            <AppButton disabled={false} variant='secondary' handlePress={proceedToPay} title="Proceed to pay" />
                        </View>
                    )}
                </ImageBackground>
            </Wrapper>
        </TouchableWithoutFeedback>
    )
}

export default ReviewCart

const styles = StyleSheet.create({
    activeCat: {
        backgroundColor: 'rgba(0, 108, 96, 0.5)',
        borderWidth: 1,
        borderColor: '#00B4A0'
    },
    inActiveCat: {
        backgroundColor: '#292929'
    },
})
