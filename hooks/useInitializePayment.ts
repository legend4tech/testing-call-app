import { apiCall, handleError } from '@/helpers/utils/request';
import { useMutation } from '@tanstack/react-query';

interface PaymentInitializeRequest {
    amount: number;
    email: string;
    buyer_account_number: string;
    transaction_pin: string;
    stores: Array<{
        store_id: string;
        store_name: string;
        store_image: string;
        product_id: number;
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
    }>;
}

interface PaymentInitializeResponse {
    status: string;
    message: string;
    data: {
        checkout_id: string;
        paystack_init: {
            status: boolean;
            message: string;
            data: {
                authorization_url: string;
                access_code: string;
                reference: string;
            };
        };
    };
}

const useInitializePayment = () => {
    const { mutate, isPending } = useMutation({
        mutationFn: async (data: PaymentInitializeRequest) => {
            console.log('🚀 useInitializePayment: Starting payment initialization...');
            console.log('📦 Payload:', JSON.stringify(data, null, 2));
            
            try {
                const response: any = await apiCall("/payments/multi-store/initialize", "POST", data);
                console.log('📥 useInitializePayment: Response received:', JSON.stringify(response, null, 2));
                
                // Handle actual response format: success: true, data.data contains paystack info
                if (response?.success === true && response?.data) {
                    console.log('✅ useInitializePayment: Success response received');
                    
                    // Transform the response to match expected format
                    // Actual: response.data.data.*
                    // Expected: response.data.paystack_init.data.*
                    const transformedResponse = {
                        status: 'success',
                        message: response.message || 'Payment initialized successfully',
                        data: {
                            checkout_id: response.data?.data?.checkout_id || '',
                            paystack_init: {
                                status: response.data?.status || true,
                                message: response.data?.message || 'Authorization URL created',
                                data: {
                                    authorization_url: response.data?.data?.authorization_url || '',
                                    access_code: response.data?.data?.access_code || '',
                                    reference: response.data?.data?.reference || ''
                                }
                            }
                        }
                    };
                    
                    console.log('✅ useInitializePayment: Transformed response:', JSON.stringify(transformedResponse, null, 2));
                    return transformedResponse;
                } else {
                    console.log('❌ useInitializePayment: Response format issue:', response);
                    throw new Error(response?.message || 'Payment initialization failed');
                }
            } catch (error: any) {
                console.log('⚠️ useInitializePayment: Error caught:', error);
                console.log('🔍 Error details:', {
                    message: error?.message,
                    response: error?.response?.data,
                    success: error?.response?.data?.success,
                    hasData: !!error?.response?.data?.data
                });
                
                // Check if error is actually a success response with wrong format
                // apiCall might pass through the response, or it might be in error.response.data
                const errorResponse: any = error?.response?.data || error;
                
                if (errorResponse?.success === true && errorResponse?.data) {
                    // This is actually a success - transform and return the data
                    console.log('✅ Payment successful (handled format mismatch)');
                    
                    const transformedResponse = {
                        status: 'success',
                        message: errorResponse.message || 'Payment initialized successfully',
                        data: {
                            checkout_id: errorResponse.data?.data?.checkout_id || '',
                            paystack_init: {
                                status: errorResponse.data?.status || true,
                                message: errorResponse.data?.message || 'Authorization URL created',
                                data: {
                                    authorization_url: errorResponse.data?.data?.authorization_url || '',
                                    access_code: errorResponse.data?.data?.access_code || '',
                                    reference: errorResponse.data?.data?.reference || ''
                                }
                            }
                        }
                    };
                    
                    console.log('📦 Returning transformed data:', JSON.stringify(transformedResponse, null, 2));
                    return transformedResponse;
                }
                
                // If it's a real error, re-throw it
                console.log('❌ useInitializePayment: Real error, re-throwing');
                throw error;
            }
        },
        onError: (error: any) => {
            console.log('🚨 useInitializePayment: onError called:', error);
            // Only handle real errors here
            handleError(error);
        }
    });
    
    return { mutate, isPending };
};

export default useInitializePayment;

