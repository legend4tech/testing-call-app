import Transaction from "@/assets/svgs/transaction.svg";
import Typography from "@/components/formatting/Typography";
import AppTabs from "@/components/ui/AppTabs";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import TopHeader from "@/components/ui/TopHeader";
import TransactionHistoryCardSkeleton from "@/components/ui/skeletonLoaders/TransactionHistoryCardSkeleton";
import TransactionHistoryCard from "@/components/wallets/TransactionHistoryCard";
import { Colors } from "@/constants/Colors";
import useGetTransactionHistory from "@/hooks/wallet/useGetTransactionHistory";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Dimensions, FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


const { height } = Dimensions.get("window");

const tabList = [
  { label: "All", value: 1, },
  { label: " Sales", value: 2, },
  { label: " Purchases", value: 3, },
  { label: "Wallet transfer", value: 4, },
  { label: "Withdrawal", value: 5, },
  { label: "Wallet funding", value: 6, },
 
];
const tabs = [
  { id: 1, label: "All", key: "All" },
  { id: 2, label: "Sales", key: "Sales" },
  { id: 3, label: "Purchases", key: "Purchases" },
  { id: 4, label: "Wallet transfer ", key: "Wallet transfer " },
  { id: 5, label: "Withdrawal", key: "Withdrawal" },
  { id: 6, label: "Wallet funding", key: "Wallet funding" },
]




// Map tab values to transaction types
// API expects: wallet_funding, wallet_withdrawal, transfer_out, transfer_in, sale, purchase, or undefined for all
const getTransactionTypeForTab = (tabId: number): string | undefined => {
  switch (tabId) {
    case 1: // All
      return undefined; // No filter - returns all transactions
    case 2: // Sales
      return 'sales'; // TODO: Verify the actual API value for sales transactions
    case 3: // Purchases
      return 'purchase'; // API expects 'purchase' (singular)
    case 4: // Wallet transfer
      // API can only accept one transaction_type at a time
      // Since "Wallet transfer" could mean both transfer_in and transfer_out,
      // we'll use transfer_out (money going out) as the default
      // If you need both, consider splitting into two tabs or using a different approach
      return 'transfer_out'; // API expects 'transfer_out' or 'transfer_in'
    case 5: // Withdrawal
      return 'wallet_withdrawal'; // API expects 'wallet_withdrawal'
    case 6: // Wallet funding
      return 'wallet_funding'; // API expects 'wallet_funding'
    default:
      return undefined;
  }
};

const Fund = () => {
  const [activeTab, setActiveTab] = useState(1);
  
  // Get transaction type for current tab
  const transactionType = getTransactionTypeForTab(activeTab);
  
  // Fetch transactions with filter based on active tab
  const { data, isPending, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetTransactionHistory({
    limit: 20,
    transactionType: transactionType,
  });

  // Transform API transactions to match TransactionHistoryCard format
  const transformedTransactions = useMemo(() => {
    return (data?.transactions || []).map((tx: any) => {
      // Map transaction_type to type
      let type = "Fund";
      if (tx.transaction_type?.includes("transfer")) {
        type = tx.transaction_type.includes("transfer_in") ? "Fund" : "Transfer";
      } else if (tx.transaction_type?.includes("withdraw") || tx.transaction_type?.includes("withdrawal")) {
        type = "Withdraw";
      }

      // Format date
      const date = tx.created_at ? new Date(tx.created_at) : new Date();
      const formattedDate = date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric", 
        year: "numeric" 
      });
      const formattedTime = date.toLocaleTimeString("en-US", { 
        hour: "2-digit", 
        minute: "2-digit",
        hour12: false 
      });

      // Truncate description if longer than 15 words
      const description = tx.description || "Transaction";
      const words = description.split(' ');
      const truncatedTitle = words.length > 15 
        ? words.slice(0, 15).join(' ') + '...' 
        : description;

      return {
        id: tx.id,
        type: type,
        title: truncatedTitle,
        price: tx.amount || 0,
        customerName: tx.counterpart_name || tx.recipient_name || tx.sender_name || null,
        date: `${formattedDate} • ${formattedTime}`,
        original: tx, // Keep original data for reference
      };
    });
  }, [data?.transactions]);

  // No need for client-side filtering since API does it
  // Just use all transactions returned from API
  const filteredTransactions = transformedTransactions;

  // Render item for FlatList
  const renderItem = ({ item, index }:any) => {
    const islast = index === filteredTransactions.length - 1;
    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/(wallet)/TransactionDetails",
            params: { id: JSON.stringify(item) },
          })
        }
      >
        <TransactionHistoryCard key={index} islast={islast} item={item} />
      </Pressable>
    );
  };

  // Handle load more
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Render footer with loading indicator
  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={{ paddingVertical: 20, alignItems: 'center' }}>
        <ActivityIndicator size="small" color={Colors.white.light} />
      </View>
    );
  }, [isFetchingNextPage]);

  // Render scene for each tab
  const renderTabScene = useCallback(
    () => {
      // Show skeleton loader when loading and no data
      if (isPending && filteredTransactions.length === 0) {
        return (
          <View style={{ paddingHorizontal: 16, paddingTop: 5 }}>
            {[...Array(10)].map((_, index) => (
              <TransactionHistoryCardSkeleton
                key={index}
                isLast={index === 4}
                showCustomerName={index % 3 === 1} // Show customer name for some cards to match Transfer type
              />
            ))}
          </View>
        );
      }

      return (
        <FlatList
          data={filteredTransactions}
          renderItem={renderItem}
         
          keyExtractor={(item: any, index: number) => item?.id?.toString() || index.toString()}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            !isPending && filteredTransactions.length === 0 ? (
              <View className="justify-center mt-20 gap-y-5 items-center">
                <Transaction />
                <Typography size={16} weight="600" color={Colors.white.dark}>
                  No transaction history
                </Typography>
              </View>
            ) : null
          }
          contentContainerStyle={{ paddingBottom: 60, paddingHorizontal: 16, paddingTop:5 }}
          showsVerticalScrollIndicator={false}
        />
      );
    },
    [filteredTransactions, handleLoadMore, renderFooter, isPending]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.primary.main }}>
      
      <TopHeader title="Transaction history"/>
      <View style={{ flex: 1 }}>
        <SwipeableTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId)}
          customTab={
            <ScrollView style={{ paddingBottom: 8,  }}>
              <AppTabs
                tabList={tabList}
                selectedTab={activeTab}
                setSelectedTab={setActiveTab}
                contentContainerStyle={{ paddingHorizontal: 6 }}
              />
            </ScrollView>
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
          getTabHeight={(tabId) => height * 0.8}
          defaultHeight={height * 0.8}
        />
      </View>
    </SafeAreaView>
  );
};

export default Fund;

