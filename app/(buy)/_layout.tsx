import { Stack } from "expo-router";
import React from "react";

const BuyLayout = () => {
	return (
		<Stack>
			<Stack.Screen name="BeforeYouCall" options={{ headerShown: false }} />
			<Stack.Screen name="AudioImagePreview" options={{ headerShown: false}} />
			<Stack.Screen 
				name="CallRequest" 
				options={{ 
					headerShown: false,
					animation: 'fade',
					animationDuration: 300,
				}} 
			/>
			<Stack.Screen name="CallInProgress" options={{ headerShown: false, animation: 'fade',}} />
			<Stack.Screen name="SendFromStore" options={{ headerShown: false }} />
		</Stack>
	);
};

export default BuyLayout;
