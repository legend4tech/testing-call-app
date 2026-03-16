import { Stack } from "expo-router";
import React from "react";

const AccountLayout = () => {
	return (
		<>
			<Stack>
				<Stack.Screen name="SetNewAdress" options={{ headerShown: true }} />
				<Stack.Screen name="AddMemberToStore" options={{ headerShown: false }} />
				<Stack.Screen name="BlockedContacts" options={{ headerShown: false }} />
				<Stack.Screen name="SavedForCheckout" options={{ headerShown: false }} />
				<Stack.Screen name="ConnectKudiLine" options={{ headerShown: false }} />
				<Stack.Screen name="OrderTracking" options={{ headerShown: false }} />
				<Stack.Screen name="ReportOrderIssue" options={{ headerShown: false }} />
				<Stack.Screen name="ActivityHistory" options={{ headerShown: false }} />
				<Stack.Screen name="ActivityAndRewards" options={{ headerShown: false }} />
				<Stack.Screen name="MyOrders" options={{ headerShown: false }} />
				<Stack.Screen name="SelectContact" options={{ headerShown: false }} />
				<Stack.Screen name="ProductSuspensionIssue" options={{ headerShown: false }} />
				<Stack.Screen name="Analytics" options={{ headerShown: false }} />
				<Stack.Screen name="Escrow" options={{ headerShown: false }} />
				<Stack.Screen name="OrderIssues" options={{ headerShown: false }} />
				<Stack.Screen name="ManageStoreTeam" options={{ headerShown: false }} />
				<Stack.Screen name="LikedItems" options={{ headerShown: false }} />
				<Stack.Screen name="StateCity" options={{ headerShown: false }} />
				<Stack.Screen name="SetCurrency" options={{ headerShown: false }} />
				<Stack.Screen name="SetLanguage" options={{ headerShown: false }} />
				<Stack.Screen name="DeleteAccount" options={{ headerShown: false }} />
				<Stack.Screen name="ConfirmDeleteAccount" options={{ headerShown: false }} />
				<Stack.Screen name="DeliveryAddress" options={{ headerShown: false }} />
				<Stack.Screen name="SetNotification" options={{ headerShown: false }} />
				<Stack.Screen name="Kyc" options={{ headerShown: false }} />
				<Stack.Screen name="CreateStore" options={{ headerShown: false }} />
				<Stack.Screen name="SetLocation/[action]" options={{ headerShown: false }} />
				<Stack.Screen name="SetStoreAddress/[action]" options={{ headerShown: false }} />
				<Stack.Screen name="VendorsProfile" options={{ headerShown: false }} />
				<Stack.Screen name="TeamActivity" options={{ headerShown: false }} />
				<Stack.Screen name="ActivityFilter" options={{ headerShown: false }} />
				<Stack.Screen name="SearchTeamMembers" options={{ headerShown: false }} />
				<Stack.Screen name="EditMemberPermissions" options={{ headerShown: false }} />
				<Stack.Screen name="MemberProfile" options={{ headerShown: false }} />
				<Stack.Screen name="SelectStoreLocations" options={{ headerShown: false }} />
				<Stack.Screen name="VendorOrderTracking" options={{ headerShown: false }} />
			</Stack>
		</>
	);
};

export default AccountLayout;

