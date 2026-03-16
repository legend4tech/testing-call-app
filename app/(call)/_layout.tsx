import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import { Stack } from "expo-router";
import React from "react";
import { View } from "react-native";

const CallLayout = () => {
	return (
		<Stack>
			{/* <Stack.Screen name="DefaultCall" options={{ headerShown: false,presentation:"modal"}} /> */}
			<Stack.Screen name="CallSettings" options={{ headerShown: false }} />
			<Stack.Screen name="KeywordDetails" options={{ headerShown: false }} />
			<Stack.Screen name="CreditOrBankConfirmPayment" options={{ headerShown: false }} />
			<Stack.Screen name="AvailableSettings" options={{ headerShown: false }} />
			<Stack.Screen name="KeywordFilter" options={{ headerShown: false }} />
			<Stack.Screen name="ProductFilter" options={{ headerShown: false }} />
			<Stack.Screen name="SearchResult" options={{ headerShown: false }} />
			<Stack.Screen name="PopularKeywords" options={{ headerShown: false }} />
			<Stack.Screen name="FilterPopularKeywords" options={{ headerShown: false, presentation: "modal" }} />
			<Stack.Screen name="TopVendors" options={{ headerShown: false }} />
			<Stack.Screen name="Favourite" options={{ headerShown: false }} />
			<Stack.Screen name="CallLogScreen" options={{ headerShown: false }} />
			<Stack.Screen name="UsersProfile" options={{ headerShown: false }} />
			<Stack.Screen name="KeywordMessage" options={{ headerShown: false }} />
			<Stack.Screen name="VendorProfileProductView" options={{ headerShown: false }} />
			<Stack.Screen name="Cart" options={{ headerShown: false }} />
			<Stack.Screen name="ReviewCart" options={{ headerShown: false }} />
			<Stack.Screen name="ConfirmPayment" options={{ headerShown: false }} />
			<Stack.Screen name="PaymentSuccess" options={{ headerShown: false }} />
			<Stack.Screen name="AboutCall" options={{ headerShown: false }} />
			<Stack.Screen name="SendMoneyOnCall" options={{ headerShown: false }} />
			<Stack.Screen name="ActiveCall" options={{ headerShown: false }} />
			<Stack.Screen name="SendMoneyConfirm" options={{ headerShown: false }} />
			<Stack.Screen name="ControlConfirm" options={{ headerShown: false }} />
			<Stack.Screen name="CallRatings" options={{ headerShown: false }} />
			<Stack.Screen name="IncomingCall" options={{ headerShown: false }} />
			<Stack.Screen name="ViewIncomingAttachFile" options={{ headerShown: false }} />
			<Stack.Screen
				name="CancelRequest"
				options={{
					headerShown: true,
					headerStyle: { backgroundColor: "#111" },
					headerTintColor: "#fff",
					headerBackVisible: false,
					headerTitleAlign: "left",
					headerTitle: "",
					headerLeft: () => (
						<View className="flex-row items-center">
							{/* <Pressable onPress={() => router.back()} className="mr-2">
                <Ionicons name="arrow-back" size={24} color="white" />
              </Pressable> */}
							<Typography size={20} weight="700" color={Colors.white.dark}>
								Why did you cancel this request?
							</Typography>
						</View>
					),
				}}
			/>
			<Stack.Screen name="FilterCustomerByProduct" options={{ headerShown: false }} />
			<Stack.Screen name="SuggestKeyword" options={{ headerShown: false }} />
			<Stack.Screen name="AddCustomer" options={{ headerShown: false }} />
			<Stack.Screen name="AddContact" options={{ headerShown: false }} />
			<Stack.Screen name="UserContactQRCode" options={{ headerShown: false }} />
			<Stack.Screen name="UserUploadQRCode" options={{ headerShown: false }} />
			<Stack.Screen name="CallSummary" options={{ headerShown: false }} />
			<Stack.Screen name="BusinessHours" options={{ headerShown: false }} />
			<Stack.Screen name="CallRouting" options={{ headerShown: false }} />
		</Stack>
	);
};

export default CallLayout;
