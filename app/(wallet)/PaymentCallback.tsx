import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { apiCall } from '@/helpers/utils/request'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'

const PaymentCallback = () => {
  const params = useLocalSearchParams<{ reference?: string; status?: string; trxref?: string }>();
  const [isVerifying, setIsVerifying] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<'success' | 'failed' | 'pending'>('pending');

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // Extract reference from params
        const reference = params.reference || params.trxref;
        
        if (reference) {
          // Verify payment status with your backend
          // You'll need to create an API endpoint to verify payment
          const response = await apiCall(`/wallets/verify-payment?reference=${reference}`, 'GET');
          
          if (response?.success && response?.data?.status === 'success') {
            setPaymentStatus('success');
            // Navigate to success page after a short delay
            setTimeout(() => {
              router.replace({
                pathname: "/(wallet)/PaymentSuccess",
                params: { 
                  label: "You have successfully funded your wallet.", 
                  nextRoute: "/(wallet)/Wallet" 
                }
              });
            }, 1000);
          } else {
            setPaymentStatus('failed');
            setTimeout(() => {
              router.replace("/(wallet)/Fund");
            }, 2000);
          }
        } else {
          // No reference found, check status param
          if (params.status === 'success') {
            setPaymentStatus('success');
            setTimeout(() => {
              router.replace({
                pathname: "/(wallet)/PaymentSuccess",
                params: { 
                  label: "You have successfully funded your wallet.", 
                  nextRoute: "/(wallet)/Wallet" 
                }
              });
            }, 1000);
          } else {
            setPaymentStatus('failed');
            setTimeout(() => {
              router.replace("/(wallet)/Fund");
            }, 2000);
          }
        }
      } catch (error) {
        console.error("Error verifying payment:", error);
        setPaymentStatus('failed');
        setTimeout(() => {
          router.replace("/(wallet)/Fund");
        }, 2000);
      } finally {
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [params]);

  return (
    <Wrapper>
      <View className="h-full w-full justify-center items-center flex-col py-[10px] flex-1 bg-primary">
        {isVerifying ? (
          <>
            <ActivityIndicator size="large" color={Colors.primary.blue} />
            <Typography size={16} weight='500' color={Colors.white.dark} style={{ marginTop: 20 }}>
              Verifying payment...
            </Typography>
          </>
        ) : paymentStatus === 'success' ? (
          <Typography size={16} weight='500' color={Colors.white.dark}>
            Payment successful! Redirecting...
          </Typography>
        ) : (
          <Typography size={16} weight='500' color={Colors.error}>
            Payment verification failed. Redirecting...
          </Typography>
        )}
      </View>
    </Wrapper>
  )
}

export default PaymentCallback

