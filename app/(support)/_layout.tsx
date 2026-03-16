import React from "react";
import { Stack } from "expo-router";

type Props = {};

const SupportLayout = (props: Props) => {
	return (
		<Stack>
			<Stack.Screen name="index" options={{ headerShown: false }} />
			<Stack.Screen name="TermsOfService" options={{ headerShown: false }} />
		</Stack>
	);
};

export default SupportLayout;
