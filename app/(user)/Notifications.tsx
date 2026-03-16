import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import NotificationCard from "@/components/users/NotificationCard";
import images from "@/constants/images";
import React from "react";
import { ScrollView, StyleSheet } from "react-native";

const notifications = [
	{
		id: 123456,
		title: "Extra charge",
		message: "An extra charge was added to your order",
		price: 300,
		image: images.image,
	},
	{
		id: 133456,
		title: "New order",
		message: "You have a new order from a customer",
		price: 300,
		image: images.image,
	},
];

const NotificationScreen = () => {
	return (
		<Wrapper>
			<TopHeader title="Notifications" otherStyle={{paddingHorizontal:0}}/>

			{/* Notification list */}
			<ScrollView contentContainerStyle={styles.scrollView}>
				{notifications.map((notification) => (
					<NotificationCard key={notification.id} notification={notification} />
				))}
			</ScrollView>
		</Wrapper>
	);
};

const styles = StyleSheet.create({
	scrollView: {
		paddingBottom: 50,
		marginTop: 20,
	},
});

export default NotificationScreen;
