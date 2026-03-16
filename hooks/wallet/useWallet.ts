import { Colors } from '@/constants/Colors'
import { apiCall, handleError } from '@/helpers/utils/request'
import showToast from '@/helpers/utils/showToast'
import { setState } from '@/redux/reducers/userSlice'
import { useInfiniteQuery, useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { Platform } from 'react-native'
import { useDispatch } from 'react-redux'
interface walletType{
  id_number: string, id_type:string
}
const useWallet = () => {
  const dispatch = useDispatch()
 const {mutate:createWallet,isPending:isCreatingWallet}=useMutation({
    mutationFn:(data:walletType)=>apiCall("/wallets","POST",data),
    onSuccess:(data)=>{
if(data?.success){

  showToast("success","wallet created succesfully")
  router.replace('/(wallet)/CreatedSuccessfully')
  dispatch(setState({key: 'Wallet', value: data?.data}))
}
    },
    onError:(error)=>{
      handleError(error)
    }
 })


 const {mutate:ReceiveMoney,isPending:isReceivingMoney} = useMutation({
  mutationFn: (data:any)=>apiCall("/wallets/receive-money","POST",data),
  onSuccess:(data)=>{
    if(data?.success){
      showToast("success","money received successfully")
    }
  },
  onError:(error)=>{
    handleError(error)
  }
 })
 const {mutate:fundViaCard,isPending:isFundingViaCard} = useMutation({
  mutationFn: (data:any)=>apiCall("/wallets/fund","POST",data),
  onSuccess:async (data)=>{
    if(data?.success){
      const authorizationUrl = data?.data?.authorization_url;
      const reference = data?.data?.reference; // Store reference if provided

      if (authorizationUrl) {
        try {
          // Open the payment URL in an in-app browser
          // Configure browser options based on platform
          const browserOptions: WebBrowser.WebBrowserOpenOptions = {
            toolbarColor: Colors.primary.main, // Android toolbar color
            controlsColor: Colors.white.light, // iOS controls color
            dismissButtonStyle: "close",
            enableBarCollapsing: true,
          };

          // iOS-specific options
          if (Platform.OS === 'ios') {
            browserOptions.presentationStyle = WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN;
          }

          // Android-specific options
          if (Platform.OS === 'android') {
            browserOptions.secondaryToolbarColor = Colors.primary.main;
          }

          await WebBrowser.openBrowserAsync(authorizationUrl, browserOptions);
          
          // EXPLANATION: How redirecting works:
          // 1. When Paystack redirects to kudicall://payment-callback?reference=...
          // 2. The browser closes automatically (can't handle deep links)
          // 3. Expo Router's deep linking system catches the kudicall:// URL
          // 4. Expo Router automatically navigates to the matching route (PaymentCallback)
          // 
          // The 'result' object only tells you HOW the browser closed:
          // - result.type === 'dismiss' = user closed it manually
          // - result.type === 'cancel' = user canceled
          // - result.type === 'opened' = browser opened (shouldn't happen after await)
          //
          // The redirect URL (kudicall://...) is NOT in the result object.
          // It's handled separately by Expo Router's deep linking system.
          
         
          
          // After browser closes, if we have a reference, we can verify payment
          // But the redirect (if it happened) is already handled by deep linking
          // So we just wait a bit and check transaction status
          if (reference) {
            try {
              // Wait a bit for payment to process and deep link to be handled
              await new Promise(resolve => setTimeout(resolve, 2000));
              
              // Check transaction history to verify payment status
              const transactionsResponse = await apiCall(`/wallets/transactions?transaction_type=wallet_funding&limit=10`, 'GET');
              
              // Find transaction with matching reference
              const transactions = transactionsResponse?.data?.transactions || [];
              const paymentTransaction = transactions.find((tx: any) => 
                tx.reference === reference || tx.transaction_reference === reference
              );
              
              if (paymentTransaction && paymentTransaction.status === 'success') {
                // Payment successful - navigate to success page
                router.replace({
                  pathname: "/(wallet)/PaymentSuccess",
                  params: { 
                    label: "You have successfully funded your wallet.", 
                    nextRoute: "/(wallet)/Wallet" 
                  }
                });
              } else if (paymentTransaction && paymentTransaction.status === 'failed') {
                // Payment failed
                showToast("error", "Payment failed. Please try again.");
              } else {
                // Payment still pending or not found - navigate to callback page
                // (Deep link may have already navigated there, but this ensures it)
                router.push({
                  pathname: "/(wallet)/PaymentCallback",
                  params: { reference, status: 'pending' }
                });
              }
            } catch (verifyError: any) {
              console.error("Error verifying payment:", verifyError);
              // Still navigate to callback page to let user check status
              router.push({
                pathname: "/(wallet)/PaymentCallback",
                params: { reference, status: 'pending' }
              });
            }
          } else {
            // No reference - navigate to callback page to handle redirect
            router.push({
              pathname: "/(wallet)/PaymentCallback",
              params: { status: 'pending' }
            });
          }
        } catch (error: any) {
          console.error("Error opening payment URL:", error);
          handleError(error);
        }
      } else {
        showToast("success", "Payment initiated successfully");
      }
    }
  },
  onError:(error)=>{
    handleError(error)
  }
 })

  return {
    isCreatingWallet,
    createWallet,
    ReceiveMoney,
    isReceivingMoney,
    isFundingViaCard,
    fundViaCard,
  }
}

// Get wallet funding transactions with infinite scrolling
export const useGetWalletFunding = (limit: number = 20) => {
  const {
    data,
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['walletFunding', limit],
    queryFn: ({ pageParam = 1 }) => {
      const params = new URLSearchParams({
        transaction_type: 'wallet_funding',
        page: String(pageParam),
        limit: String(limit),
      });
      return apiCall(`/wallets/transactions?${params.toString()}`, 'GET');
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.data?.pagination;
      if (pagination && pagination.page < pagination.total_pages) {
        return pagination.page + 1;
      }
      return undefined;
    },
  });

  // Flatten all transactions from all pages
  const transactions = data?.pages?.flatMap((page) => page?.data?.transactions || []) || [];

  return {
    data: {
      ...data?.pages?.[0]?.data,
      transactions,
    },
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useWallet

