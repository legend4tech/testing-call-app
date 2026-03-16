import Transaction from "@/assets/svgs/transaction.svg";
import WalletSheet from "@/components/bottomsheet/WalletSheet";
import Typography from "@/components/formatting/Typography";
import { Naira } from "@/components/icons/Naira";
import AnimatedLogoRefreshIndicator from "@/components/ui/AnimatedLogoRefreshIndicator";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import TransactionHistoryCard from "@/components/wallets/TransactionHistoryCard";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import showToast from "@/helpers/utils/showToast";
import { formatNaira } from "@/helpers/utils/utils";
import useGetTransactionHistory from "@/hooks/wallet/useGetTransactionHistory";
import { RootState } from "@/redux/store";
import { Ionicons } from "@expo/vector-icons";
import Feather from '@expo/vector-icons/Feather';
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { Image, Platform, Pressable, RefreshControl, ScrollView, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import DepositeMoney from '../../assets/svgs/account/wallets/bank.svg';
import SaveMoney from '../../assets/svgs/account/wallets/card-tick.svg';
import ReciveMoney from '../../assets/svgs/account/wallets/in.svg';
import TransferMoney from '../../assets/svgs/account/wallets/money-forbidden.svg';
import SendMoney from '../../assets/svgs/account/wallets/send.svg';
const countryAc = [
	{ id: 1, country: 'Nigerian Naira (NGN)', flag: Icons.ngnflag },
	{ id: 2, country: 'United States Dollar (USD)', flag: Icons.ngnflag },
]

const sendMoneyOption = [
	{ id: 1, country: 'Send to a bank account' },
	{ id: 2, country: 'Send to Kudi user' },
]

const actionBtns = [
	{ id: 1, label: 'Send money', icon: SendMoney, },
	{ id: 2, label: 'Receive money', icon: ReciveMoney, },
	{ id: 3, label: 'Saved cards', icon: SaveMoney, },
	{ id: 4, label: 'Deposit bank', icon: DepositeMoney, },
	{ id: 5, label: 'Transaction Limit', icon: TransferMoney, },
]



const Wallet = () => {
	const queryClient = useQueryClient();
	const [countryShow, setCountryShow] = useState(false)
	const [sendMoney, setSendMoney] = useState(false)
	const [refreshing, setRefreshing] = useState(false);
	const userWallet = useSelector((state: RootState) => state.user.Wallet);

	const { data } = useGetTransactionHistory(5); // Get only 5 for Wallet page

	// Pull to refresh handler
	const onRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			// Refetch wallet and transaction history
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: ['wallet'] }),
				queryClient.invalidateQueries({ queryKey: ['transactionHistory'] }),
				queryClient.refetchQueries({ queryKey: ['wallet'] }),
				queryClient.refetchQueries({ queryKey: ['transactionHistory'] }),
			]);
		} catch {
			// Error refreshing wallet data
		} finally {
			setRefreshing(false);
		}
	}, [queryClient]);
	
	// Transform API transactions to match TransactionHistoryCard format
	const transformedTransactions = (data?.transactions?.slice(0, 5) || []).map((tx: any) => {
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

	const performAction = (btn: any) => {
		if (!userWallet) {
			showToast("error", "please kindly create wallet")
			return
		}
		switch (btn.id) {
			case 1:
				setSendMoney(true);
				break;
			case 2:
				router.push("/(wallet)/Fund");
				break;
			case 3:
				router.push("/(wallet)/SavedAccount")
				break;
			case 4:
				router.push("/(wallet)/DepositeBank");
				break;
			case 5:
				router.push("/(wallet)/TransactionLimit");
				break;
			default:
				// No action defined
		}
	};

	const [hidden, setHidden] = useState(false);
	const fakeBalance = "0 ";
	const handleSendMoneySelect = (option: any) => {
		setSendMoney(false);

		if (option.id === 1) {
			router.push("/(wallet)/WithDraw");
		} else if (option.id === 2) {
			router.push("/(wallet)/Transfer");
		}
	};


	return (
		<Wrapper>
			<TopHeader title="Wallet" otherStyle={{ paddingHorizontal: 0 }} />

			<ScrollView 
				style={{ flex: 1, marginTop: 24 }}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						tintColor={Platform.OS === 'ios' ? 'transparent' : undefined}
						colors={Platform.OS === 'android' ? ['transparent'] : ['transparent']}
						progressViewOffset={0}
						progressBackgroundColor="transparent"
						style={Platform.OS === 'android' ? { opacity: 0 } : undefined}
					/>
				}
			>
				<AnimatedLogoRefreshIndicator refreshing={refreshing} />
				<View className="mb-5">
					<View className="flex-row justify-between items-start">
						<View className="flex-row mb-3">
							<Typography size={16} weight="600" color={Colors.white.medium}>Total bal.</Typography>
							<Pressable onPress={() => setHidden(!hidden)}>

								<Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={24} color={Colors.white.main} style={{ marginLeft: 12 }} />
							</Pressable>
						</View>
						<TouchableOpacity onPress={() => setCountryShow(true)} className="flex-row justify-between items-center px-2 w-[90px] h-[32px] border-[0.3px] rounded-full border-[#DADADA]">
							<Image source={Icons.ngnflag} className="h-5 w-5 rounded-full mr-0.5" />
							<Typography size={12} weight="600" color={Colors.white.medium}>NGN</Typography>
							<Feather name="chevron-down" size={24} color={Colors.white.medium} />
						</TouchableOpacity>
					</View>

					<Typography size={24} weight="800" color={"#DADADA"}> {!hidden && <Naira width={16} color="#DADADA" height={16} />}{hidden ? "•••••••" : `${formatNaira(Number(userWallet?.balance)) ?? fakeBalance.toLocaleString()}`}</Typography>
				</View>

				<View className="flex-row justify-between items-center mb-8">
					{actionBtns.map(btn => (
						<TouchableOpacity onPress={() => performAction(btn)} key={btn.id} className="w-[4.6rem] flex-col items-center">
							<View className="mb-1.5 bg-[#141414] w-10 h-10 rounded-full justify-center items-center flex-row">
								<btn.icon />
							</View>
							<Typography size={12} weight="600" color={Colors.gray.medium} lineHeight={14} style={{ textAlign: 'center' }}>{btn.label}</Typography>
						</TouchableOpacity>
					))}
				</View>
				<View>
					<View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 23 }}>
						<Typography size={20} weight="700" color={Colors.white.light2}>Transaction history</Typography>
						<Pressable onPress={() => router.push("/(wallet)/TransactionHistory")}>
							<Typography size={16} weight="600" color={Colors.white.dark}>See all</Typography>
						</Pressable>
					</View>

				{transformedTransactions && transformedTransactions.length > 0 ? (
					transformedTransactions.map((item: any, index: number) => {
						const isLast = index === transformedTransactions.length - 1;
						return (
							<Pressable
								key={item.id ?? index}
								onPress={() =>
									router.push({
										pathname: "/(wallet)/TransactionDetails",
										params: { id: JSON.stringify(item) },
									})
								}
							>
								<TransactionHistoryCard
									islast={isLast}
									item={item}
								/>
							</Pressable>
						);
					})
				) : (
						<View className="justify-center mt-20 gap-y-5 items-center">
							<Transaction />
							<Typography size={16} weight="600" color={Colors.white.dark}>
								No transaction history
							</Typography>
						</View>
					)}

				</View>
			</ScrollView>

			<WalletSheet snapPoints={["25%"]} data={countryAc} visible={countryShow} onClose={() => setCountryShow(false)} title="Choose your preferred currency" />
			<WalletSheet snapPoints={["27%"]} onSelect={handleSendMoneySelect} data={sendMoneyOption} visible={sendMoney} onClose={() => setSendMoney(false)} title="Send money" />
		</Wrapper>
	);
};

export default Wallet;
