import Typography from "@/components/formatting/Typography";
import { Naira } from "@/components/icons/Naira";
import TopHeader from "@/components/ui/TopHeader";
import TransferDetails from "@/components/ui/TransferDetails";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import Icons from "@/constants/Icons";
import images from "@/constants/images";
import { formatNaira } from "@/helpers/utils/utils";
import { useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import { Image, View } from "react-native";

const TransactionDetails = () => {
	const { id } = useLocalSearchParams();

	const data = JSON.parse(Array.isArray(id) ? id[0] : id ?? "{}");
	const original = useMemo(() => data?.original || {}, [data?.original]);

	// Format dates from the original transaction
	const formatDate = (dateString: string | undefined) => {
		if (!dateString) return "";
		const date = new Date(dateString);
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
		return `${formattedDate} • ${formattedTime}`;
	};

	// Determine transaction status
	const getStatus = () => {
		if (original.status) {
			// Capitalize first letter
			return original.status.charAt(0).toUpperCase() + original.status.slice(1).toLowerCase();
		}
		// Default to successful if no status provided
		return "Successful";
	};

	// Get transaction ID
	const transactionId = original.id ? `#${String(original.id).padStart(6, '0')}` : undefined;

	// Determine from/to based on transaction type
	const getFromTo = useMemo(() => {
		const txType = original.transaction_type || "";
		
		if (txType.includes("transfer_in") || txType.includes("wallet_funding")) {
			// Money coming in
			return {
				from: original.sender_name || original.counterpart_name || "External",
				to: "Me"
			};
		} else if (txType.includes("transfer_out")) {
			// Money going out
			return {
				from: "Me",
				to: original.recipient_name || original.counterpart_name || "External"
			};
		} else if (txType.includes("withdraw") || txType.includes("withdrawal")) {
			// Withdrawal
			return {
				from: "Me",
				to: original.recipient_name || original.counterpart_name || "Bank Account"
			};
		} else if (txType.includes("sale")) {
			// Sale - money coming in
			return {
				from: original.counterpart_name || original.customer_name || "Customer",
				to: "Me"
			};
		} else if (txType.includes("purchase")) {
			// Purchase - money going out
			return {
				from: "Me",
				to: original.counterpart_name || original.merchant_name || "Merchant"
			};
		}
		
		// Default
		return {
			from: original.sender_name || original.counterpart_name || "Unknown",
			to: original.recipient_name || "Me"
		};
	}, [original]);

	// Get payment method if available
	const getMethod = () => {
		if (original.payment_method) {
			return original.payment_method;
		}
		if (original.transaction_type?.includes("wallet_funding")) {
			return "Wallet Funding";
		}
		if (original.transaction_type?.includes("wallet_withdrawal")) {
			return "Bank Transfer";
		}
		if (original.transaction_type?.includes("transfer")) {
			return "Wallet Transfer";
		}
		return undefined;
	};

	return (
		<Wrapper>
			<TopHeader />
			<View className="flex-1 mt-5">
				<View className="items-center bg-black-800 py-5 rounded-xl mb-10">
					<View className="flex-row mb-5">
						<Image source={Icons.receivedIcon} style={{ width: 20, height: 20 }} />
						<Typography size={16} weight="500" color={Colors.white.dark}>{data.title || original.description || "Transaction"}</Typography>
					</View>
					<View style={{ flexDirection: "row", alignItems: "center" }}>
						<Typography style={{ fontSize: 20, fontWeight: "700", color: Colors.white.light }}>
							<Naira /> {formatNaira(data.price || original.amount || 0)}
						</Typography>
					</View>
				</View>
				<Typography size={20} weight="600" color={Colors.white.dark} style={{ marginVertical: 16 }}>Transaction details</Typography>
				<TransferDetails
					transactionID={transactionId}
					from={getFromTo.from}
					to={getFromTo.to}
					fromImg={images.avatar1}
					toImg={images.avatar5}
					status={getStatus()}
					orderCreatedAt={formatDate(original.created_at)}
					orderCompletedAt={formatDate(original.completed_at || original.updated_at)}
					transactionTime={formatDate(original.created_at)}
					method={getMethod()}
					desc={original.description || data.title}
				/>
			</View>
		</Wrapper>
	);
};

export default TransactionDetails;