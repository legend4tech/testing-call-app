import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";

const AuthLayout = () => {
	return (
		<>
			<Stack>
				<Stack.Screen name="Onboarding" options={{ headerShown: false}} />
				<Stack.Screen name="phoneNumber/[action]" options={{ headerShown: false }} />
				<Stack.Screen name="verifyEmail/[action]" options={{ headerShown: false }} />
				<Stack.Screen name="EmailSucessful" options={{ headerShown: false }} />
				<Stack.Screen name="Language" options={{ headerShown: false }} />
				<Stack.Screen name="CountryList" options={{ headerShown: false }} />
				<Stack.Screen name="ConfirmPhone" options={{ headerShown: false }} />
				<Stack.Screen name="FullName" options={{ headerShown: false }} />
				<Stack.Screen name="Location" options={{ headerShown: false }} />
				<Stack.Screen name="Currency" options={{ headerShown: false }} />
				<Stack.Screen name="RecoverAccount" options={{ headerShown: false }} />
				<Stack.Screen name="PrivacyPolicy" options={{ headerShown: false }} />
				<Stack.Screen name="TermsOfSerice" options={{ headerShown: false }} />
				<Stack.Screen name="SetProfilePicture" options={{ headerShown: false }} />
				<Stack.Screen name="ProfileSuccessful" options={{ headerShown: false }} />
				<Stack.Screen name="VeryfyEmail" options={{ headerShown: false }} />
				<Stack.Screen name="CountryStateCity" options={{ headerShown: false }} />
			</Stack>
			<StatusBar style="light" />
		</>
	);
};

export default AuthLayout;
