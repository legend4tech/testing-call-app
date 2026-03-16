import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Typography from '@/components/formatting/Typography';

const NotificationCard = ({ notification }: any) => {
	return (
		<View style={styles.container}>
			<View style={styles.notifyCard}>
				<View style={styles.header}>
					<View style={styles.titleContainer}>
						<Typography style={styles.title}># {notification.id}</Typography>
						<View style={styles.dot}></View>
						<Typography style={styles.title}>{notification.title}</Typography>
					</View>
					{notification.price && <Typography style={styles.price}>$ {notification.price}</Typography>}
				</View>

				<Typography style={styles.message}>{notification.message}</Typography>

				<View style={styles.customerInfo}>
					<Image source={notification.image} style={styles.avatar} />
					<Typography style={styles.customerName}>Belinda Bikes</Typography>
				</View>

				<View style={styles.footer}>
					<Typography style={styles.date}>June 10, 2024</Typography>
					<View style={styles.dotSmall}></View>
					<Typography style={styles.time}>01:15 AM</Typography>
				</View>
			</View>

			<View style={styles.divider} />
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flexDirection: "column",
	},
	notifyCard: {
		backgroundColor: "transparent",
		marginVertical: 16,
		flexDirection: "column",
		justifyContent: "center",
		gap: 4,
		color: "#fff",
	},
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
	},
	titleContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	title: {
		fontWeight: "700",
		fontSize: 18,
		lineHeight: 25.2,
		color: "#fff",
	},
	dot: {
		width: 6,
		height: 6,
		borderRadius: 50,
		backgroundColor: "#fff",
		marginHorizontal: 8,
	},
	price: {
		fontWeight: "700",
		fontSize: 18,
		lineHeight: 25.2,
		color: "#fff",
	},
	message: {
		fontSize: 16,
		lineHeight: 22.4,
		marginVertical: 8,
	},
	customerInfo: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		marginTop: 8,
	},
	avatar: {
		width: 24,
		height: 24,
		borderRadius: 12,
	},
	customerName: {
		fontWeight: "600",
		fontSize: 14,
		lineHeight: 19.6,
		color: "#b5b5b5",
	},
	footer: {
		flexDirection: "row",
		alignItems: "center",
		marginTop: 8,
	},
	date: {
		fontWeight: "400",
		fontSize: 14,
		lineHeight: 22.4,
		color: "#828282",
	},
	dotSmall: {
		width: 6,
		height: 6,
		borderRadius: 50,
		backgroundColor: "#828282",
		marginHorizontal: 8,
	},
	time: {
		fontWeight: "400",
		fontSize: 14,
		lineHeight: 22.4,
		color: "#828282",
	},
	divider: {
		height: 0.3,
		backgroundColor: "#454545",
		marginTop: 16,
	},
});

export default NotificationCard;
