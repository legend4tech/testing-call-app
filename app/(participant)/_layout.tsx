import { Stack } from "expo-router";
import React from "react";

type Props = {};

const ParticipantLayout = (props: Props) => {
	return (
		<Stack>
			<Stack.Screen name="AddParticipant" options={{ headerShown: false}} />
			<Stack.Screen name="AddContactToCustomers" options={{ headerShown: false}} />
			<Stack.Screen name="AddLocation" options={{ headerShown: false}} />
		</Stack>
	);
};

export default ParticipantLayout;
