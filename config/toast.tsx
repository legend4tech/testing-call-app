import Typography from "@/components/formatting/Typography";
import { Colors } from "@/constants/Colors";
import { AntDesign } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";
import { ToastProps } from "react-native-toast-message";

export const toastConfig = {
	success: (props: ToastProps) => {
		return (
			<View
				style={styles.toastContainer}
			>
				<View style={styles.toastContent}>
					<Typography size={16} weight="400" color={Colors.white.mediumLight} style={styles.toastText}>
						{(props as any).text1 || "Address saved successfully."}
					</Typography>
					<Pressable onPress={props.onHide} style={styles.closeButton}>
						<AntDesign name="close" size={16} color="#000" />
					</Pressable>
				</View>
			</View>
		);
	},

	error: (props: ToastProps) => {
		return (
			<View
				style={[styles.toastContainer, styles.errorContainer]}
			>
				<View style={styles.toastContent}>
					<Typography size={16} weight="400" color={Colors.white.mediumLight} style={styles.toastText}>
						{(props as any).text1 || "Error occurred"}
					</Typography>
					<Pressable onPress={props.onHide} style={styles.closeButton}>
						<AntDesign name="close" size={16} color="#000" />
					</Pressable>
				</View>
			</View>
		);
	},
};

const styles = StyleSheet.create({
	toastContainer: {
		backgroundColor: "#141414", // Dark black/charcoal background
		borderRadius: 9999, // rounded-full
		width: "90%",
		height: 56,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
		zIndex: 1000,
	},
	toastContent: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 16,
		flex: 1,
	},
	toastText: {
		flex: 1,
		marginRight: 12,
	},
	closeButton: {
		width: 24,
		height: 24,
		borderRadius: 12,
		backgroundColor: "#8F8F8F", // Grey button background
		justifyContent: "center",
		alignItems: "center",
	},
	errorContainer: {
		backgroundColor: "#7A271A", // Red background for error toasts
	},
});
