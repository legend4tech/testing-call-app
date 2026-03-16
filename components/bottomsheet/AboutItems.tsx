import { Colors } from "@/constants/Colors";
import React from "react";
import { View, Image, TouchableOpacity } from "react-native";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "../ui/CustomBottomSheet";
import { MaterialIcons } from "@expo/vector-icons";
import Images from "@/constants/images";
import Icons from "@/constants/Icons";
import AppButton from "@/components/buttons/AppButton";

interface AboutItemsProps {
	visible: boolean;
	onClose: () => void;
	onAddItem?: () => void;
}

const AboutItems: React.FC<AboutItemsProps> = ({ visible, onClose, onAddItem }) => {
	return (
		<BottomSheetModal
			visible={visible}
			onClose={onClose}
			snapPoints={["90%"]}
			scrollable={true}
			showCloseButton={true}
			header={
				<Typography size={20} weight="700" style={{ color: Colors.white.light }}>
					About Items
				</Typography>
			}>
			<View className="items-center mb-6">
				<Image source={Images.aboutItem} style={{ width: 140, height: 140 }} resizeMode="contain" />
			</View>

			{/* Introductory Text */}
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 2 }}>
				An item is any product or service you want customers to purchase. Adding items builds your store&apos;s catalogue and helps users understand
				what you offer.
			</Typography>
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 24 }}>
				To upload an item:
			</Typography>

			{/* Feature List */}
			<View className="mb-4">
				{/* Use a clear image */}
				<View className="mb-6">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.image} style={{ width: 24, height: 24 }} resizeMode="contain" tintColor={"#8F8F8F"} />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Use a clear image
							</Typography>
							<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
								Upload a bright, clean photo so customers instantly see what you&apos;re offering.
							</Typography>
						</View>
					</View>
				</View>

				{/* Set a price or price range */}
				<View className="mb-4">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.moneys} style={{ width: 24, height: 24 }} resizeMode="contain" />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Set a price or price range
							</Typography>
							<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
								Add a fixed price or range so buyers know what to expect before they contact you{" "}
							</Typography>
						</View>
					</View>
				</View>

				{/* Describe your item */}
				<View className="">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.textAlignLeft} style={{ width: 24, height: 24 }} resizeMode="contain" tintColor={"#8F8F8F"} />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Describe your item
							</Typography>
							<Typography size={14} weight="400" style={{ color: Colors.gray.medium, lineHeight: 20 }}>
								Write a short, clear description that tells customers what the item is and why it&apos;s worth buying.
							</Typography>
						</View>
					</View>
				</View>
			</View>

			{/* About item Note */}
			<Typography size={14} weight="400" style={{ color: Colors.white.light, lineHeight: 20, marginBottom: 40 }}>
				Add an item now to start reaching more customers.{" "}
			</Typography>

			{/* Add an itemButton */}
			{onAddItem && <AppButton title="Add an item" handlePress={onAddItem} variant="primary" style={{ width: "100%", marginBottom: 20 }} />}
		</BottomSheetModal>
	);
};

export default AboutItems;
