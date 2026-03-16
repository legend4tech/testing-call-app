import eventBus from "@/helpers/utils/eventBus";
import { apiCall } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/userSlice";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

const useGetWallet = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => apiCall("/wallets", "GET"),
    staleTime: 1000 * 60 * 60,
  });

  useEffect(() => {
    if (data?.success) {
      dispatch(setState({ key: "Wallet", value: data?.data }));
    }
  }, [data?.data, dispatch, data?.success]);
  useEffect(() => {
    const handleWalletUpdate = (walletData: any) => {
      console.log("Wallet updated via WebSocket:", walletData);
      
      // The walletData might be the full wallet object or just balance update
      // If it's just a balance update, we should refetch the full wallet
      // If it's the full wallet object, we can use it directly
      if (walletData && typeof walletData === 'object') {
        // Check if it has wallet structure (id, balance, etc.) or just new_balance
        if (walletData.id || walletData.account_number) {
          // It's a full wallet object
          dispatch(setState({ key: "Wallet", value: walletData }));
          showToast("success", "Wallet updated");
        } else if (walletData.new_balance !== undefined) {
          // It's just a balance update - refetch the full wallet
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          showToast("success", "Wallet balance updated");
        } else {
          // Unknown structure - refetch to be safe
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          showToast("success", "Wallet updated");
        }
      } else {
        // Invalid data - just refetch
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
      }
    };

    const handleTransactionNotification = (transactionData: any) => {
      console.log("Wallet transaction notification via WebSocket:", transactionData);
      // Invalidate wallet query to refetch updated balance and transactions
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["walletFunding"] });
      showToast("success", "New transaction received");
    };

    eventBus.on("wallet_balance_updated", handleWalletUpdate);
    eventBus.on("wallet_transaction_notification", handleTransactionNotification);

    return () => {
      eventBus.off("wallet_balance_updated", handleWalletUpdate);
      eventBus.off("wallet_transaction_notification", handleTransactionNotification);
    };
  }, [queryClient, dispatch]);

  return { data, isPending };
};

export default useGetWallet;


