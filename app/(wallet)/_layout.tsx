import { Stack } from "expo-router";
import React from "react";

const Walletlayout = () => {
	return (
		<Stack>
			<Stack.Screen name="Wallet" options={{ headerShown: false }} />
			<Stack.Screen name="Fund" options={{ headerShown: false }} />
			<Stack.Screen name="SavedAccount" options={{ headerShown: false }} />
			<Stack.Screen name="TransactionLimit" options={{ headerShown: false }} />
			{/* <Stack.Screen name="SavedAccounts" options={{ headerShown: false }} /> */}
			<Stack.Screen name="Transfer" options={{ headerShown: false }} />
			<Stack.Screen name="TransactionHistory" options={{ headerShown: false }} />
			<Stack.Screen name="TransferConfirm" options={{ headerShown: false }} />
			<Stack.Screen name="TransactionDetails" options={{ headerShown: false }} />
			<Stack.Screen name="CreateWallet" options={{ headerShown: false }} />
			<Stack.Screen name="CreatedSuccessfully" options={{ headerShown: false }} />
			<Stack.Screen name="WithDraw" options={{ headerShown: false }}/>
			<Stack.Screen name="SelectBank" options={{ headerShown: false }}/>
			<Stack.Screen name="SendMoney" options={{ headerShown: false }}/>
			<Stack.Screen name="PaymentSuccess" options={{ headerShown: false }}/>
			<Stack.Screen name="DepositeBank" options={{ headerShown: false }}/>
		</Stack>
	);
};

export default Walletlayout;
