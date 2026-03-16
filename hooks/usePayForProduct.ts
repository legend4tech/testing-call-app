import { apiCall, handleError } from '@/helpers/utils/request';
import showToast from '@/helpers/utils/showToast';
import { useMutation } from '@tanstack/react-query';

interface WalletProductPaymentRequest {
    /** Catalog product id (integer). Use 0 when paying for an instant product (use instant_product_message_id instead). */
    product_id: number;
    /** Instant product message id (UUID). Set when paying for a product sent during call, not from catalog. */
    instant_product_message_id?: string | null;
    price: number;
    quantity: number;
    complimentary?: Array<{
        product_id: number;
        price: number;
        quantity: number;
    }>;
    extras?: Array<{
        product_id: number;
        price: number;
        quantity: number;
    }>;
    address: string;
    additional_note?: string;
    total_amount: number;
    payment_method: string;
    transaction_pin: string;
    escrow_release_type?: 'instant' | 'on_delivery' | 'custom_date';
    escrow_release_date?: string | null;
}

interface WalletProductPaymentResponse {
    success: boolean;
    message: string;
    data: {
        message: string;
        reference: string;
        amount: number;
        product_id: number;
    };
}

const usePayForProduct = () => {
    const { mutate, mutateAsync, isPending } = useMutation({
        mutationFn: async (data: WalletProductPaymentRequest) => {
            try {
                const response = await apiCall<WalletProductPaymentResponse>("/wallets/products/pay", "POST", data);
                console.log('📥 usePayForProduct: Response received:', JSON.stringify(response, null, 2));
                
                // apiCall returns response.data directly, so response is the data object
                // Backend returns: { success: true, message: "...", data: {...} }
                // So check response.success (not response.data.success)
                if (response?.success === true) {
                    console.log('✅ usePayForProduct: Success response received');
                    return response;
                } else {
                    console.log('❌ usePayForProduct: Response format issue:', response);
                    throw new Error(response?.message || 'Payment failed');
                }
            } catch (error: any) {
                console.log('⚠️ usePayForProduct: Error caught:', error);
                console.log('🔍 Error details:', {
                    message: error?.message,
                    response: error?.response?.data,
                    success: error?.response?.data?.success
                });
                
                // Check if error is actually a success response with wrong format
                // apiCall throws error if response.data.success is not true
                // But the backend might return success: true, so check error.response.data
                if (error?.response?.data?.success === true) {
                    // This is actually a success - return the data
                    console.log('✅ Payment successful (handled format mismatch)');
                    console.log('📦 Returning data:', error.response.data);
                    return error.response.data;
                }
                
                // If it's a real error, re-throw it
                console.log('❌ usePayForProduct: Real error, re-throwing');
                throw error;
            }
        },
        onSuccess: (data) => {
            if (data?.success) {
                showToast("success", data.message || "Product paid successfully");
            }
        },
        onError: (error: any) => {
            console.log('🚨 usePayForProduct: onError called:', error);
            // Only handle real errors here (not success responses)
            if (error?.response?.data?.success !== true) {
                handleError(error);
            }
        }
    });
    
    return { mutate, mutateAsync, isPending };
};

export default usePayForProduct