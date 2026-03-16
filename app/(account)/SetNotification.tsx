import Typography from "@/components/formatting/Typography";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";




const SetNotification = () => {
	// State to track the toggle switch states for each permission
	const [notifications, setNotifications] = useState({
		order: false,
		promotion: false,
		newProduct: false,
		account: false,
		post: false,
	});

	const handleToggleChange = (notifications: any) => (value: any) => {
		setNotifications((prev) => ({
			...prev,
			[notifications]: value,
		}));
	};

	return (
		<Wrapper>
			<TopHeader title="Notification settings" otherStyle={{paddingHorizontal:0}}/>
			<View style={{ flex: 1, marginTop: 18 }} className=" gap-y-4">
				<View style={styles.row}>
					<View style={styles.rowText}>
						<Typography weight="700" size={18} color={Colors.white.light}>
							Order status update
						</Typography>
						<Typography weight="400" size={16} color={Colors.white.dark}>
							Get notified about the status of your order
						</Typography>
					</View>
					<ToggleSwitch value={notifications.order} onValueChange={handleToggleChange("order")} />
				</View>

				<View style={styles.row}>
					<View style={styles.rowText}>
						<Typography weight="700" size={18} color={Colors.white.light}>
							Promotional offers
						</Typography>
						<Typography weight="400" size={16} color={Colors.white.dark}>
							Learn about special promotions and discounts
						</Typography>
					</View>
					<ToggleSwitch value={notifications.promotion} onValueChange={handleToggleChange("promotion")} />
				</View>

				<View style={styles.row}>
					<View style={styles.rowText}>
						<Typography weight="700" size={18} color={Colors.white.light}>
							New product alerts
						</Typography>
						<Typography weight="400" size={16} color={Colors.white.dark}>
							Get notified about products that match your interests
						</Typography>
					</View>
					<ToggleSwitch value={notifications.newProduct} onValueChange={handleToggleChange("newProduct")} />
				</View>

			

				<View style={styles.row}>
					<View style={styles.rowText}>
						<Typography weight="700" size={18} color={Colors.white.light}>
							Post activities
						</Typography>
						<Typography weight="400" size={16} color={Colors.white.dark}>
							Get notified about activities to your post
						</Typography>
					</View>
					<ToggleSwitch value={notifications.post} onValueChange={handleToggleChange("post")} />
				</View>
			</View>
		</Wrapper>
	);
};

export default SetNotification;

const styles = StyleSheet.create({
	row: {
		marginTop: 16,
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
		overflow: "hidden",
	},

	rowText: {
		width: "83%",
	},
});
