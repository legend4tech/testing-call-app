import { Colors } from "@/constants/Colors";
import { AntDesign } from "@expo/vector-icons";
import React from "react";
import { Image, Pressable, View } from "react-native";
import Modal from "react-native-modal";
import AppButton from "../buttons/AppButton";
import Typography from "@/components/formatting/Typography";

interface BlockUserModalProps {
	visible: boolean;
	showClosBtn?: boolean;
	onClose?: () => void;
	onBlock?: () => void;
	onCancel?: () => void;
	leftBtnText?: string;
	rightBtnText?: string | React.ReactNode;
	title?: string;
	loading?: boolean;
	isLodingLeftButton?: boolean;
	subTitle1?: string;
	subTitle2?: string;
	variant?: any;
	svg?: React.ReactNode;
	img?: any;
}
const BlockUserModal: React.FC<BlockUserModalProps> = ({
	visible,
	loading,
	svg,
	onClose,
	isLodingLeftButton,
	onCancel,
	showClosBtn,
	img,
	onBlock,
	variant,
	leftBtnText,
	rightBtnText,
	title,
	subTitle1,
	subTitle2,
}) => {
	const prevLoadingRef = React.useRef(loading);
	const prevLoadingLeftRef = React.useRef(isLodingLeftButton);

	React.useEffect(() => {
		// Close modal when either loading or isLoadingLeftButton transitions from true to false
		if ((prevLoadingRef.current === true && loading === false) || (prevLoadingLeftRef.current === true && isLodingLeftButton === false)) {
			onClose?.();
		}
		prevLoadingRef.current = loading;
		prevLoadingLeftRef.current = isLodingLeftButton;
	}, [loading, isLodingLeftButton, onClose]);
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
				<View className="bg-gray-100 w-[95%] px-5 py-6 rounded-[40px] shadow-2xl">
					<View className="flex-row justify-between items-center">
						<View className="flex-row items-center">
							{img && <Image source={img} className="h-6 w-6" />}
							{svg && svg}
							<Typography size={20} weight="500" style={{ color: Colors.white.mediumLight, marginLeft: 6 }}>
								{title}
							</Typography>
						</View>
						{showClosBtn && (
							<Pressable onPress={onClose}>
								<AntDesign name="close-circle" size={26} color={Colors.gray.medium} />
							</Pressable>
						)}
					</View>
					{subTitle1 && (
						<Typography size={16} weight="600" style={{ color: Colors.white.dark, marginVertical: 24 }}>
							{subTitle1}
						</Typography>
					)}
					{subTitle2 && (
						<Typography size={16} weight="600" style={{ color: Colors.white.dark, marginBottom: 24 }}>
							{subTitle2}
						</Typography>
					)}
					<View className="h-[76px] flex-row justify-between items-center">
						<AppButton
							variant="secondary"
							isLoading={isLodingLeftButton}
							title={leftBtnText ?? ""}
							height={48}
							style={{ width: "48%" }}
							handlePress={onCancel}
						/>
						<AppButton isLoading={loading} title={rightBtnText ?? ""} variant={variant} style={{ width: "48%" }} height={48} handlePress={onBlock} />
					</View>
				</View>
			</View>
		</Modal>
	);
};

export default BlockUserModal;
