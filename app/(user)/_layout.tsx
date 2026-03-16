import { Stack } from "expo-router";
import React from "react";

const UserLayout = () => {
	return (
		<Stack>
			<Stack.Screen name="UserProfile" options={{ headerShown: false }} />
			<Stack.Screen name="MyQrCode" options={{ headerShown: false }} />
			<Stack.Screen name="BiometricSetup" options={{ headerShown: false }} />
			<Stack.Screen name="PinSetSuccusfull" options={{ headerShown: false }} />
			<Stack.Screen name="FingerPrintSetup" options={{ headerShown: false }} />
			<Stack.Screen name="PinSetup" options={{ headerShown: false }} />
			<Stack.Screen name="AddAccount" options={{ headerShown: false }} />
			<Stack.Screen name="UpdateEmail" options={{ headerShown: false}} />
			<Stack.Screen name="Security" options={{ headerShown: false }} />
			<Stack.Screen name="Notifications" options={{ headerShown: false}} />
			<Stack.Screen name="RequestMoney" options={{ headerShown: false}} />
			<Stack.Screen name="RequestMoneyConfirm" options={{ headerShown: false}} />
		</Stack>
	);
};

export default UserLayout;
