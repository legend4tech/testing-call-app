import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import RadioBtn from '@/components/buttons/RadioBtn'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import Calendar from '@/components/icons/Calendar'
import PaymentConfirmModal, { PaymentConfirmModalRef } from '@/components/modals/PaymentConfirmModal'
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet'
import ActiveCallCard from '@/components/ui/homeModules/ActiveCallCard'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { handleError } from '@/helpers/utils/request'
import showToast from '@/helpers/utils/showToast'
import { formatTime } from '@/helpers/utils/utils'
import useAuth from '@/hooks/useAuth'
import { useCart } from '@/hooks/useCart'
import useInitializePayment from '@/hooks/useInitializePayment'
import usePayForProduct from '@/hooks/usePayForProduct'
import { RootState } from '@/redux/store'
import Feather from '@expo/vector-icons/Feather'
import DateTimePicker from '@react-native-community/datetimepicker'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Animated, ImageBackground, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSelector } from 'react-redux'

const options = [
    { id: 1, value: 'Instantly' },
    { id: 2, value: 'After my order is delivered' },
    { id: 3, value: 'Custom date' },
]

/** Returns true if id looks like an instant product id (UUID string), not a catalog product integer. */
const isInstantProductId = (id: unknown): boolean =>
  typeof id === 'string' && (id.includes('-') || /^[0-9a-f-]+$/i.test(id)) && !/^\d+$/.test(id)

/** Extract clean instant product message id (UUID) from cart item_id, e.g. "uuid__" -> "uuid". */
const getInstantProductMessageId = (productId: unknown): string | null => {
  if (typeof productId !== 'string') return null
  const base = productId.replace(/__$/, '').trim()
  return base.length > 0 && base.includes('-') ? base : null
}

// Helper function to transform cart data to payment payload
const transformCartToPaymentPayload = (
    cartDataString: string, 
    deliveryAddress: string,
    email: string,
    buyerAccountNumber: string,
    transactionPin: string,
    paymentReleaseOption?: number,
    customDate?: string,
    customTime?: string
) => {
    try {
        const storesData = JSON.parse(cartDataString);
        
        // Use flatMap to create separate store entries for each product
        const stores = storesData.flatMap((store: any) => {
            // If no items, skip this store
            if (!store.items || store.items.length === 0) {
                return [];
            }
            
            // Process each product in the store as a separate store entry
            return store.items.map((product: any) => {
                // Transform complimentary items (free items)
                const complimentary = product.complementaryItems?.map((item: any) => ({
                    product_id: typeof item === 'object' ? (parseInt(item.id) || item.id) : parseInt(item),
                    price: typeof item === 'object' ? (item.price || 0) : 0,
                    quantity: typeof item === 'object' ? (item.quantity || 1) : 1
                })) || [];
                
                // Transform extras (paid additional items)
                const extras = product.extraItems?.map((item: any) => ({
                    product_id: parseInt(item.id) || item.id,
                    price: parseFloat(item.price) || 0,
                    quantity: parseInt(item.quantity) || 1
                })) || [];
                
                // Calculate total for this product
                let calculatedTotal = (parseFloat(product.price) * parseInt(product.quantity));
                
                // Add complimentary items (they may have prices)
                complimentary.forEach((item: any) => {
                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                });
                
                // Add extra items
                extras.forEach((item: any) => {
                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                });
                
                // Build additional note
                let additionalNote = product.note || '';
                if (paymentReleaseOption === 3 && customDate && customTime) {
                    additionalNote = `${additionalNote ? additionalNote + '. ' : ''}Release payment on ${customDate} at ${customTime}`.trim();
                }
                
                return {
                    store_id: store.store_id,
                    store_name: store.store_name,
                    store_image: store.store_image || '',
                    product_id: parseInt(product.product_id) || parseInt(product.id),
                    price: parseFloat(product.price),
                    quantity: parseInt(product.quantity),
                    complimentary: complimentary,
                    extras: extras,
                    address: deliveryAddress,
                    additional_note: additionalNote,
                    total_amount: parseFloat(calculatedTotal.toFixed(2))
                };
            });
        });
        
        // Calculate total amount across all stores
        const totalAmount = stores.reduce((sum: number, store: any) => sum + store.total_amount, 0);
        
        return {
            amount: parseFloat(totalAmount.toFixed(2)),
            email: email,
            buyer_account_number: buyerAccountNumber,
            transaction_pin: transactionPin,
            stores: stores
        };
    } catch (error) {
        console.error('Error transforming cart data:', error);
        throw new Error('Failed to process cart data');
    }
};

const ControlConfirm = () => {
    const { source, cartData, deliveryAddress } = useLocalSearchParams<{ 
        source?: string,
        cartData?: string,
        deliveryAddress?: string 
    }>()
    const insets = useSafeAreaInsets()
    const goBack = () => router.back()
    // Get user email and wallet from Redux
    const userInfo = useSelector((state: RootState) => state.user.userInfo)
    const Wallet = useSelector((state: RootState) => state.user.Wallet)
    const [selected, setSelected] = useState<number | null>(null)
    const [showPicker, setShowPicker] = useState(false);
    const [date, setDate] = useState(new Date());
    const { mutate: initializePayment, isPending: isInitializingPayment } = useInitializePayment()
    const { mutate: payWithWallet, mutateAsync: payWithWalletAsync, isPending: isPayingWithWallet } = usePayForProduct()
    const { verifyTransPin, isVerifyingPin } = useAuth()
    const { clearCart, removeFromCart, cartItems } = useCart()
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [time, setTime] = useState(new Date());

    const [code, setCode] = useState<string>('');
    const [isOtpValid, setIsOtpValid] = useState<boolean>(false);
    const [showPinModal, setShowpinModal] = useState(false)
    const [isDateSelected, setIsDateSelected] = useState(false);
    const [openDropDown, setOpenDropDown] = useState(false);
    const animation = useRef(new Animated.Value(0)).current;
    const hasVerifiedPin = useRef(false); // Track if we've already verified this pin
    const paymentModalRef = useRef<PaymentConfirmModalRef>(null);
    const { control, setValue, getValues } = useForm();
    // Format date as mm/dd/yy
    const formatDateMMDDYY = (date: Date): string => {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = String(date.getFullYear()).slice(-2);
        return `${month}/${day}/${year}`;
    };

    const onChange = (event: any, selectedDate?: Date) => {
        if (event.type === 'set' && selectedDate) {
            setDate(selectedDate);
            setIsDateSelected(true);
            const formatted = formatDateMMDDYY(selectedDate);
            setValue('date', formatted);
            // Only close on Android when user confirms, on iOS keep it open
            if (Platform.OS === 'android') {
                setOpenDropDown(false);
            }
        } else if (event.type === 'dismissed') {
            // User cancelled - close on Android
            if (Platform.OS === 'android') {
                setOpenDropDown(false);
            }
        }
    };
    // Call payment initialization when code is complete (6 digits)
    useEffect(() => {
        // console.log('🔍 Payment effect check:', {
        //     codeLength: code.length,
        //     isInitializingPayment,
        //     isPayingWithWallet,
        //     isVerifyingPin,
        //     hasVerifiedPin: hasVerifiedPin.current,
        //     hasCartData: !!cartData,
        //     hasDeliveryAddress: !!deliveryAddress,
        //     selected,
        //     hasEmail: !!userInfo?.email,
        //     hasAccountNumber: !!Wallet?.account_number
        // });
        
        // Only proceed if code is 6 digits and we haven't already verified this PIN
        if (
            code.length === 6 && 
            !hasVerifiedPin.current
        ) {
            // console.log('🔍 Code is 6 digits, checking other conditions...');
            // console.log('📊 State check:', {
            //     isInitializingPayment,
            //     isPayingWithWallet,
            //     isVerifyingPin,
            //     hasCartData: !!cartData,
            //     hasDeliveryAddress: !!deliveryAddress,
            //     selected,
            //     hasEmail: !!userInfo?.email,
            //     hasAccountNumber: !!Wallet?.account_number
            // });
            
            // Check if we're currently processing (don't start if already processing)
            if (isInitializingPayment || isPayingWithWallet || isVerifyingPin) {
                console.log('⏳ Already processing, waiting...');
                return;
            }
            
            // Check required data
            if (!cartData || !deliveryAddress || selected === null || !userInfo?.email || !Wallet?.account_number) {
                console.log('❌ Missing required data, cannot proceed');
                return;
            }
            
            // console.log('✅ All conditions met, starting payment process...');
            hasVerifiedPin.current = true;
            
            // Validate email exists
            if (!userInfo?.email) {
                showToast("error", "Email is required for payment. Please update your profile.");
                hasVerifiedPin.current = false;
                setCode('');
                setIsOtpValid(false);
                paymentModalRef.current?.clearOtp();
                return;
            }
            
            // Validate account number exists
            if (!Wallet?.account_number) {
                showToast("error", "Account number is required for payment. Please set up your wallet.");
                hasVerifiedPin.current = false;
                setCode('');
                setIsOtpValid(false);
                paymentModalRef.current?.clearOtp();
                return;
            }
            
            // First verify the PIN with the backend
            // console.log('🔐 Verifying PIN before payment...');
            // console.log('📋 PIN verification starting, isVerifyingPin:', isVerifyingPin);
            verifyTransPin({ pin: code }, {
                onSuccess: async (data) => {
                    // console.log('✅ PIN verified successfully');
                    // console.log('📋 PIN verification complete, isVerifyingPin should be false now');
                    
                    try {
                        // console.log('📦 Parsing cart data...');
                        const storesData = JSON.parse(cartData);
                        // console.log('📦 Cart data parsed, stores count:', storesData.length);
                        // console.log('📦 Store details:', storesData.map((s: any) => ({ 
                        //     store_id: s.store_id, 
                        //     store_name: s.store_name, 
                        //     items_count: s.items?.length || 0 
                        // })));
                        
                        // Check if it's a single store
                        const isSingleStore = storesData.length === 1;
                        // console.log('🏪 Is single store?', isSingleStore);
                        // console.log('🏪 Payment method will be:', isSingleStore ? 'wallet (/wallets/products/pay)' : 'Paystack (/payments/multi-store/initialize)');
                        
                        if (isSingleStore) {
                            // Single store - use /wallets/products/pay endpoint
                            const store = storesData[0];
                            if (!store.items || store.items.length === 0) {
                                throw new Error('No items in cart');
                            }
                            
                            // Process each product in the single store
                            const paymentPromises: Promise<any>[] = [];
                            const paidProductIds: string[] = []; // Track products that were successfully paid for
                            
                            for (const product of store.items) {
                                // Transform complimentary items
                                const complimentary = product.complementaryItems?.map((item: any) => ({
                                    product_id: typeof item === 'object' ? (parseInt(item.id) || item.id) : parseInt(item),
                                    price: typeof item === 'object' ? (item.price || 0) : 0,
                                    quantity: typeof item === 'object' ? (item.quantity || 1) : 1
                                })) || [];
                                
                                // Transform extras
                                const extras = product.extraItems?.map((item: any) => ({
                                    product_id: parseInt(item.id) || item.id,
                                    price: parseFloat(item.price) || 0,
                                    quantity: parseInt(item.quantity) || 1
                                })) || [];
                                
                                // Calculate total for this product
                                let calculatedTotal = (parseFloat(product.price) * parseInt(product.quantity));
                                complimentary.forEach((item: any) => {
                                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                                });
                                extras.forEach((item: any) => {
                                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                                });
                                
                                // Build additional note
                                let additionalNote = product.note || '';
                                if (selected === 3 && getValues('date') && getValues('time')) {
                                    additionalNote = `${additionalNote ? additionalNote + '. ' : ''}Release payment on ${getValues('date')} at ${getValues('time')}`.trim();
                                }
                                
                                // Determine escrow release type
                                let escrowReleaseType: 'instant' | 'on_delivery' | 'custom_date' = 'instant';
                                let escrowReleaseDate: string | null = null;
                                
                                if (selected === 1) {
                                    escrowReleaseType = 'instant';
                                } else if (selected === 2) {
                                    escrowReleaseType = 'on_delivery';
                                } else if (selected === 3) {
                                    escrowReleaseType = 'custom_date';
                                    // Use the actual Date objects from state instead of formatted strings
                                    if (date && time && isDateSelected) {
                                        // Combine date and time from the actual Date objects
                                        const combinedDate = new Date(date);
                                        combinedDate.setHours(time.getHours());
                                        combinedDate.setMinutes(time.getMinutes());
                                        combinedDate.setSeconds(0);
                                        combinedDate.setMilliseconds(0);
                                        escrowReleaseDate = combinedDate.toISOString();
                                    }
                                }
                                
                                // Use /wallets/products/pay for single store
                                const rawProductId = product.product_id ?? product.id
                                const instantMessageId = getInstantProductMessageId(rawProductId)
                                const isInstant = isInstantProductId(rawProductId) && instantMessageId
                                const walletPaymentPayload = {
                                    product_id: isInstant ? 0 : (parseInt(product.product_id) || parseInt(product.id) || 0),
                                    ...(isInstant && instantMessageId ? { instant_product_message_id: instantMessageId } : {}),
                                    price: parseFloat(product.price),
                                    quantity: parseInt(product.quantity),
                                    complimentary: complimentary,
                                    extras: extras,
                                    address: deliveryAddress,
                                    additional_note: additionalNote,
                                    total_amount: parseFloat(calculatedTotal.toFixed(2)),
                                    payment_method: 'wallet',
                                    transaction_pin: code,
                                    escrow_release_type: escrowReleaseType,
                                    escrow_release_date: escrowReleaseDate
                                };
                                
                                // console.log(`Wallet payment payload for product ${product.product_id}:`, JSON.stringify(walletPaymentPayload, null, 2));
                                
                                // Store the item_id for this product (used to remove from cart)
                                const productItemId = (product.item_id || product.id || product.product_id)?.toString();
                                
                                // Make API call for this product using mutateAsync for proper promise handling
                                const productPaymentPromise = payWithWalletAsync(walletPaymentPayload)
                                    .then((response: any) => {
                                        console.log(`✅ Wallet payment successful for product ${product.product_id}`);
                                        // Track this product as paid
                                        if (productItemId) {
                                            paidProductIds.push(productItemId);
                                        }
                                        return response;
                                    })
                                    .catch((error: any) => {
                                        console.error(`❌ Wallet payment failed for product ${product.product_id}:`, error);
                                        throw error;
                                    });
                                
                                paymentPromises.push(productPaymentPromise);
                            }
                            
                            // Wait for all product payments to complete
                            const results = await Promise.allSettled(paymentPromises);
                            
                            // Check if all payments succeeded
                            const failedPayments = results.filter(r => r.status === 'rejected');
                            if (failedPayments.length > 0) {
                                // Extract the actual error message from the first failed payment
                                const firstFailure = failedPayments[0];
                                let errorMessage = `${failedPayments.length} product payment(s) failed. Please try again.`;
                                
                                if (firstFailure.status === 'rejected' && firstFailure.reason) {
                                    const error = firstFailure.reason;
                                    // Try to get the backend error message
                                    const backendMessage = error?.response?.data?.message || error?.message;
                                    if (backendMessage && backendMessage !== errorMessage) {
                                        errorMessage = backendMessage;
                                    }
                                }
                                
                                throw new Error(errorMessage);
                            }
                            
                            // All payments successful - remove paid products from cart
                            setShowpinModal(false);
                            
                            // Remove only the products that were paid for
                            try {
                                if (paidProductIds.length > 0) {
                                    // console.log(`🗑️ Removing ${paidProductIds.length} paid product(s) from cart:`, paidProductIds);
                                    
                                    // Remove each paid product from cart
                                    for (const itemId of paidProductIds) {
                                        try {
                                            await removeFromCart(itemId);
                                            console.log(`✅ Removed product ${itemId} from cart`);
                                        } catch (removeError) {
                                            console.error(`⚠️ Error removing product ${itemId} from cart:`, removeError);
                                        }
                                    }
                                    
                                    // Check if all products in cart were paid for
                                    const totalCartItems = cartItems.length;
                                    const remainingCartItems = totalCartItems - paidProductIds.length;
                                    
                                    if (remainingCartItems === 0 && totalCartItems > 0) {
                                        // All products were paid for, clear entire cart as safety measure
                                        console.log('✅ All products paid for, clearing entire cart');
                                        await clearCart();
                                    } else {
                                        console.log(`📦 Cart updated: ${remainingCartItems} item(s) remaining in cart`);
                                    }
                                } else {
                                    console.warn('⚠️ No product IDs tracked for removal');
                                }
                            } catch (cartError) {
                                console.error('⚠️ Error updating cart:', cartError);
                                // Continue even if cart update fails
                            }
                            
                            // Always navigate to PaymentSuccess page
                            if (source === 'chat') {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        label: "Payment successful! Your order is being processed.",
                                        nextRoute: "/(tabs)/Chat", 
                                        btnLabel: "Go back to chat" 
                                    },
                                });
                            } else if (source === 'onCall') {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        source: "onCall",
                                        label: "Payment successful! Your order is being processed.",
                                        nextRoute: "/(buy)/CallInProgress", 
                                        btnLabel: "Return to call" 
                                    },
                                });
                            } else {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        label: "Payment successful! Your order is being processed."
                                    },
                                });
                            }
                        } else {
                            // Multiple stores - use /payments/multi-store/initialize separately for each store
                            const paymentPromises: Promise<any>[] = [];
                            const authUrls: string[] = [];
                            const checkoutIds: string[] = [];
                            
                            for (const store of storesData) {
                                if (!store.items || store.items.length === 0) continue;
                                
                                // Transform products for this store
                                const storeProducts = store.items.map((product: any) => {
                                // Transform complimentary items
                                const complimentary = product.complementaryItems?.map((item: any) => ({
                                    product_id: typeof item === 'object' ? (parseInt(item.id) || item.id) : parseInt(item),
                                    price: typeof item === 'object' ? (item.price || 0) : 0,
                                    quantity: typeof item === 'object' ? (item.quantity || 1) : 1
                                })) || [];
                                
                                // Transform extras
                                const extras = product.extraItems?.map((item: any) => ({
                                    product_id: parseInt(item.id) || item.id,
                                    price: parseFloat(item.price) || 0,
                                    quantity: parseInt(item.quantity) || 1
                                })) || [];
                                
                                // Calculate total for this product
                                let calculatedTotal = (parseFloat(product.price) * parseInt(product.quantity));
                                complimentary.forEach((item: any) => {
                                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                                });
                                extras.forEach((item: any) => {
                                    calculatedTotal += (parseFloat(item.price) * parseInt(item.quantity));
                                });
                                
                                // Build additional note
                                let additionalNote = product.note || '';
                                if (selected === 3 && getValues('date') && getValues('time')) {
                                    additionalNote = `${additionalNote ? additionalNote + '. ' : ''}Release payment on ${getValues('date')} at ${getValues('time')}`.trim();
                                }
                                
                                    return {
                                        store_id: store.store_id,
                                        store_name: store.store_name,
                                        store_image: store.store_image || '',
                                        product_id: parseInt(product.product_id) || parseInt(product.id),
                                        price: parseFloat(product.price),
                                        quantity: parseInt(product.quantity),
                                        complimentary: complimentary,
                                        extras: extras,
                                        address: deliveryAddress,
                                        additional_note: additionalNote,
                                        total_amount: parseFloat(calculatedTotal.toFixed(2))
                                    };
                                });
                                
                                // Calculate total amount for THIS store only
                                const storeTotalAmount = storeProducts.reduce((sum: number, product: any) => sum + product.total_amount, 0);
                                
                                // Create separate payment payload for THIS store
                                const singleStorePayload = {
                                    amount: parseFloat(storeTotalAmount.toFixed(2)), // Amount for this store only
                                    email: userInfo?.email || '',
                                    buyer_account_number: Wallet.account_number,
                                    transaction_pin: code,
                                    stores: storeProducts // Only products from this store
                                };
                                
                                // console.log(`Payment payload for store ${store.store_name}:`, JSON.stringify(singleStorePayload, null, 2));
                                
                                // Make separate API call for this store
                                const storePaymentPromise = new Promise((resolve, reject) => {
                                    initializePayment(singleStorePayload, {
                                        onSuccess: (response) => {
                                            console.log(`✅ Payment initialized for store: ${store.store_name}`);
                                            authUrls.push(response.data.paystack_init.data.authorization_url);
                                            checkoutIds.push(response.data.checkout_id);
                                            resolve(response);
                                        },
                                        onError: (error: any) => {
                                            console.error(`❌ Payment failed for store: ${store.store_name}`, error);
                                            reject(error);
                                        }
                                    });
                                });
                                
                                paymentPromises.push(storePaymentPromise);
                            }
                        
                            // Wait for all store payments to complete
                            const results = await Promise.allSettled(paymentPromises);
                            
                            // Check if all payments succeeded
                            const failedPayments = results.filter(r => r.status === 'rejected');
                            if (failedPayments.length > 0) {
                                throw new Error(`${failedPayments.length} store payment(s) failed. Please try again.`);
                            }
                            
                            // All payments successful - remove paid products from cart
                            setShowpinModal(false);
                            
                            // For multi-store payments, remove all products from the paid stores
                            try {
                                // Get all product item_ids from the stores that were paid for
                                const paidProductIds: string[] = [];
                                for (const store of storesData) {
                                    if (store.items && store.items.length > 0) {
                                        for (const product of store.items) {
                                            const productItemId = (product.item_id || product.id || product.product_id)?.toString();
                                            if (productItemId) {
                                                paidProductIds.push(productItemId);
                                            }
                                        }
                                    }
                                }
                                
                                if (paidProductIds.length > 0) {
                                    console.log(`🗑️ Removing ${paidProductIds.length} paid product(s) from cart:`, paidProductIds);
                                    
                                    // Remove each paid product from cart
                                    for (const itemId of paidProductIds) {
                                        try {
                                            await removeFromCart(itemId);
                                            console.log(`✅ Removed product ${itemId} from cart`);
                                        } catch (removeError) {
                                            console.error(`⚠️ Error removing product ${itemId} from cart:`, removeError);
                                        }
                                    }
                                    
                                    // Check if all products in cart were paid for
                                    const totalCartItems = cartItems.length;
                                    const remainingCartItems = totalCartItems - paidProductIds.length;
                                    
                                    if (remainingCartItems === 0 && totalCartItems > 0) {
                                        // All products were paid for, clear entire cart as safety measure
                                        console.log('✅ All products paid for, clearing entire cart');
                                        await clearCart();
                                    } else {
                                        console.log(`📦 Cart updated: ${remainingCartItems} item(s) remaining in cart`);
                                    }
                                } else {
                                    console.warn('⚠️ No product IDs found for removal');
                                }
                            } catch (cartError) {
                                console.error('⚠️ Error updating cart:', cartError);
                                // Continue even if cart update fails
                            }
                            
                            // Always navigate to PaymentSuccess page (no external Paystack redirect)
                            if (source === 'chat') {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        label: "Payment initialized successfully! Your order is being processed.",
                                        checkout_id: checkoutIds[0],
                                        nextRoute: "/(tabs)/Chat", 
                                        btnLabel: "Go back to chat" 
                                    },
                                });
                            } else if (source === 'onCall') {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        source: "onCall",
                                        label: "Payment initialized successfully! Your order is being processed.",
                                        checkout_id: checkoutIds[0],
                                        nextRoute: "/(buy)/CallInProgress", 
                                        btnLabel: "Return to call" 
                                    },
                                });
                            } else {
                                router.replace({
                                    pathname: "/(call)/PaymentSuccess",
                                    params: { 
                                        label: "Payment initialized successfully! Your order is being processed.",
                                        checkout_id: checkoutIds[0]
                                    },
                                });
                            }
                        }
                    } catch (error: any) {
                        hasVerifiedPin.current = false;
                        setCode('');
                        setIsOtpValid(false);
                        paymentModalRef.current?.clearOtp();
                        
                        // Extract the actual error message from the error
                        let errorMessage = "Failed to process payment. Please try again.";
                        
                        // Check if error has a response with a message
                        if (error?.response?.data?.message) {
                            errorMessage = error.response.data.message;
                        } else if (error?.message) {
                            errorMessage = error.message;
                        }
                        
                        showToast("error", errorMessage);
                        console.error('Payment processing error:', error);
                    }
                },
                onError: (error) => {
                    // PIN verification failed
                    hasVerifiedPin.current = false;
                    setCode('');
                    setIsOtpValid(false);
                    paymentModalRef.current?.clearOtp();
                    handleError(error);
                }
            });
        }
    }, [code, isInitializingPayment, isPayingWithWallet, isVerifyingPin, source, cartData, deliveryAddress, selected, getValues, initializePayment, payWithWallet, userInfo, Wallet, verifyTransPin, clearCart]);

    // Reset verification flag when code changes (user is entering new pin)
    useEffect(() => {
        if (code.length < 6) {
            // console.log('🔄 Resetting hasVerifiedPin because code length < 6');
            hasVerifiedPin.current = false;
        }
    }, [code]);

    const handleSelect = (id: number) => {
        setSelected(id)
        options.find(opt => opt.id === id)
    }

    const setSelectedDate = () => {
        setShowTimePicker(false);
        const formattedTime = formatTime(time);
        setValue('time', formattedTime);
    }
    useEffect(() => {
        Animated.timing(animation, {
            toValue: openDropDown ? 1 : 0,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [openDropDown]);

    
    return (


        <Wrapper useTopSafeArea={!source || source === "chat"} paddingH={source === "onCall" ? 0 : source === "chat" ? 0 : 0}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); if (!openDropDown) setOpenDropDown(false) }}>
                    <ImageBackground source={source === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} >
                        {/* Show bouncing loader when verifying pin */}
                      

                        {source === 'onCall' ? (
                            <View className='mt-16'>

                                <ActiveCallCard shopName={'Omar`s Kitchen'} timer={'00:01'} />
                            </View>
                        ) : (
                            <></>
                        )}
                        <View className="h-full w-full py-[10px] px-4 flex-1 bg-primary" style={{ borderTopLeftRadius: source === 'onCall' ? 20 : 0, borderTopRightRadius: source === 'onCall' ? 20 : 0, paddingHorizontal: source === 'onCall' ? 10 : 0 }}>

                            <View className="flex-row justify-between items-center px-0.5 mb-5">
                                <View className="flex-row gap-x-4 items-center">
                                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                                    <Typography size={20} weight="700" style={{ color: Colors.white.dark }}>You are in control!</Typography>
                                </View>
                            </View>
                            <ScrollView >

                                <Typography size={16} color={Colors.white.light} weight='400'>When should the vendor receive their payment?</Typography>

                                <View>
                                    {options?.map(item => {
                                        const isActive = selected === item.id
                                        return (
                                            <TouchableOpacity onPress={() => handleSelect(item.id)} key={item.id} className='flex-row gap-x-3 items-center mt-6'>
                                                {/* <View className={`h-6 w-6 rounded-full border mr-3 items-center justify-center ${isActive ? 'border-[#0B5297]' : 'border-[#6A6A6A]'}`} >
                                                {isActive && <View className="h-4 w-4 rounded-full bg-[#0B5297]" />}
                                            </View> */}
                                                <RadioBtn
                                                    active={isActive}
                                                    handlePress={() => handleSelect(item.id)}
                                                />
                                                <Typography size={16} color={Colors.white.light} weight='400'>{item.value}</Typography>
                                            </TouchableOpacity>
                                        )
                                    })}

                                    {selected === 3 && <View>
                                        <View>

                                            <FormField 
                                                control={control} 
                                                name={'date'} 
                                                placeholderTextColor='#6A6A6A' 
                                                placeholder={'mm/dd/yy'} 
                                                label='Select date' 
                                                viewStyle={{ marginTop: 16 }}
                                                disable={true}
                                                maxLength={8}
                                                surfixText={<TouchableOpacity onPress={() => setOpenDropDown((prev) => (!prev))}>
                                                    <Calendar />
                                                </TouchableOpacity>} />
                                            {openDropDown && (
                                                <Pressable 
                                                    onPress={() => setOpenDropDown(false)} 
                                                    style={[
                                                        StyleSheet.absoluteFill,
                                                        { zIndex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }
                                                    ]}
                                                >
                                                    <View style={{ flex: 1 }} />
                                                </Pressable>
                                            )}
                                            <Animated.View 
                                                style={{
                                                    backgroundColor: '#141414', 
                                                    borderColor: '#333', 
                                                    paddingHorizontal: 12, 
                                                    borderWidth: 0.3, 
                                                    borderRadius: 12, 
                                                    width: '100%', 
                                                    flexDirection: 'row', 
                                                    marginTop: 8, 
                                                    opacity: animation,
                                                    transform: [{
                                                        translateY: animation.interpolate({
                                                            inputRange: [0, 1],
                                                            outputRange: [-20, 0],
                                                        })
                                                    }],
                                                    display: openDropDown ? 'flex' : 'none',
                                                    zIndex: 10, // Higher z-index than overlay
                                                    position: 'relative',
                                                }}
                                                pointerEvents={openDropDown ? 'box-none' : 'none'}
                                            >
                                                <Pressable 
                                                    onPress={(e) => {
                                                        e.stopPropagation();
                                                    }}
                                                    onStartShouldSetResponder={() => true}
                                                    onMoveShouldSetResponder={() => true}
                                                    style={{ flex: 1, zIndex: 11 }}
                                                >
                                                    <DateTimePicker 
                                                        textColor="green" 
                                                        value={date} 
                                                        style={{ flex: 1 }} 
                                                        mode="date" 
                                                        display={Platform.OS === 'ios' ? 'inline' : 'calendar'} 
                                                        onChange={onChange} 
                                                        themeVariant="dark" 
                                                    />
                                                </Pressable>
                                            </Animated.View>
                                        </View>

                                        <FormField control={control} name={'time'} placeholderTextColor='#6A6A6A' placeholder={'00:00 AM'} label='Select time' viewStyle={{ marginTop: 16 }}
                                            surfixText={<TouchableOpacity onPress={() => setShowTimePicker(true)}>
                                                <Feather name="clock" size={20} color="#8F8F8F" />
                                            </TouchableOpacity>}
                                        />
                                    </View>}
                                </View>

                            </ScrollView>
                        </View>


                        <BottomSheetModal visible={showTimePicker} footer={<AppButton title="Save time" style={{ width: '100%', paddingBottom: 17 }} handlePress={setSelectedDate} />
                        } onClose={() => setShowTimePicker(false)} backdropOpacity={0.5} snapPoints={["40%"]}>
                            <Typography size={20} weight='700' color={Colors.white.dark}>Select time</Typography>
                            <View className='items-center '>

                                <DateTimePicker value={time} mode="time"
                                    is24Hour={false}

                                    display={Platform.OS === 'ios' ? 'spinner' : 'clock'}
                                    onChange={(event, selectedTime) => {
                                        if (selectedTime) {
                                            setTime(selectedTime);
                                        }
                                    }}
                                    themeVariant="dark" />
                            </View>
                        </BottomSheetModal>
                        <PaymentConfirmModal ref={paymentModalRef} isloading={isInitializingPayment || isPayingWithWallet || isVerifyingPin} isValid={isOtpValid} setCode={setCode} onValidityChange={setIsOtpValid} visible={showPinModal} onClose={() => setShowpinModal(false)} />
                    </ImageBackground>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
            <View className='absolute right-4 left-4 bottom-6' style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>

                <AppButton disabled={selected === null || selected === undefined} title={'Continue'} handlePress={() => setShowpinModal(true)} />
            </View>
        </Wrapper>
    )
}

export default ControlConfirm