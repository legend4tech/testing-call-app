import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Modal from "react-native-modal";
import AppButton from "../buttons/AppButton";
import Typography from "@/components/formatting/Typography";

interface CustomModalProps {
	visible: boolean;
	type?: string;
	onClose: () => void;
	title?: string | React.ReactNode;
	children: React.ReactNode;
	animationType?: "slide" | "fade" | "none";
	rightTitle?: string;
	leftButtonVariant?: "primary" | "secondary" | "danger" | undefined;
	showButtons?: boolean;
	padding?: string;
	onAction?: () => void;
	titleIcon?: any;
	rightButtonVariant?: "primary" | "secondary" | "danger";
	style?: any;
	isLoading?: boolean;
	disabled?: boolean;
	leftTitle?: string;
	leftButtonHeight?: number;
	rightButtonHeight?: number;
}

const AppModal: React.FC<CustomModalProps> = ({
	visible,
	type,
	onClose,
	title,
	children,
	leftButtonVariant = "secondary",
	leftTitle = "Cancel",
	animationType = "slide",
	onAction,
	padding,
	rightTitle = "Save",
	showButtons = true,
	titleIcon,
	leftButtonHeight,
	rightButtonHeight,
	rightButtonVariant,
	style,
	isLoading,
	disabled,
}) => {
	const prevLoadingRef = React.useRef(isLoading);

	React.useEffect(() => {
		if (prevLoadingRef.current === true && isLoading === false) {
			onClose();
		}
		prevLoadingRef.current = isLoading;
	}, [isLoading, onClose]);
	return (
		<Modal
			useNativeDriver
			isVisible={visible}
			onBackdropPress={onClose}
			onBackButtonPress={onClose}
			animationIn={"slideInUp"}
			animationOut={"slideOutDown"}
			backdropOpacity={0.6}
			animationOutTiming={800}>
			<View className="flex-1 justify-center items-center">
				<View style={[styles.modalContainer, style, { padding: padding ? padding : 20 }]}>
					{/* Modal Title */}
					{title && (
						<View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
							{/* {titleIcon && <Image source={titleIcon} style={{ width: 24, height: 24 }} />} */}
							<Typography style={styles.modalTitle}>{title}</Typography>
							{titleIcon && titleIcon}
						</View>
					)}
					{type === "addEmail" && (
						<View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
							<Image source={require("../../assets/icons/sms.png")} />
							<Typography size={16} weight="600">
								Add Email
							</Typography>
						</View>
					)}

					{/* Modal Content */}
					<View style={styles.modalContent}>{children}</View>

					{showButtons && (
						<View style={{ flexDirection: "row", gap: 16 }}>
							<AppButton height={leftButtonHeight} title={leftTitle} handlePress={onClose} variant={leftButtonVariant} style={{ flex: 1 }} />
							<AppButton
								isLoading={isLoading}
								disabled={disabled}
								title={rightTitle}
								height={rightButtonHeight}
								handlePress={onAction}
								variant={rightButtonVariant}
								style={{ flex: 1 }}
							/>
						</View>
					)}
				</View>
			</View>
		</Modal>
	);
};

export default AppModal;

const styles = StyleSheet.create({
	modalOverlay: {
		flex: 1,
		width: "100%",
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		paddingHorizontal: 0,
	},
	modalContainer: {
		width: "100%",

		backgroundColor: "#141414", //"#1C1C1C",
		borderRadius: 30,
	},
	modalTitle: {
		fontSize: 20,
		fontWeight: "500",
		// marginBottom: 10,
	},
	modalContent: {
		marginVertical: 10,
	},
});
