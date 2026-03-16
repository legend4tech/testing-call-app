import { Colors } from "@/constants/Colors";
import React from "react";
import { View, Image } from "react-native";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "../ui/CustomBottomSheet";
import AppButton from "@/components/buttons/AppButton";
import Images from "@/constants/images";

interface AboutGroupProps {
	visible: boolean;
	onClose: () => void;
	onCreateGroup?: () => void;
}

const AboutGroup: React.FC<AboutGroupProps> = ({ visible, onClose, onCreateGroup }) => {
	return (
		<BottomSheetModal
			visible={visible}
			onClose={onClose}
			snapPoints={["90%"]}
			scrollable={true}
			showCloseButton={true}
			header={
				<Typography size={20} weight="700" style={{ color: Colors.white.light }}>
					About group
				</Typography>
			}>
			{/* Icon */}
			<View className="items-center my-6">
				<Image source={Images.emptyGroup} style={{ width: 140, height: 140 }} resizeMode="contain" />
			</View>

			{/* Body Text */}
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 24 }}>
				A group is a collection of items a customer can select; like Protein, Drink, Size, or Color.
			</Typography>

			{/* When creating a group */}
			<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 12 }}>
				When creating a group, you&apos;ll:
			</Typography>

			<View className="mb-4">
				<View className="mb-3">
					<View className="flex-row items-start">
						<Typography size={16} weight="400" style={{ color: Colors.white.light, marginRight: 8 }}>
							•
						</Typography>
						<Typography size={16} weight="400" style={{ color: Colors.white.light, flex: 1 }}>
							Give it a name
						</Typography>
					</View>
				</View>
				<View className="mb-3">
					<View className="flex-row items-start">
						<Typography size={16} weight="400" style={{ color: Colors.white.light, marginRight: 8 }}>
							•
						</Typography>
						<Typography size={16} weight="400" style={{ color: Colors.white.light, flex: 1 }}>
							Select items that form the group
						</Typography>
					</View>
				</View>
			</View>

			{/* When setting up a product */}
			<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 12, marginTop: 16 }}>
				When setting up a product:
			</Typography>

			<View className="mb-4">
				<View className="mb-3">
					<View className="flex-row items-start">
						<Typography size={16} weight="400" style={{ color: Colors.white.light, marginRight: 8 }}>
							•
						</Typography>
						<Typography size={16} weight="400" style={{ color: Colors.white.light, flex: 1 }}>
							Items in groups added under Extras will show their prices
						</Typography>
					</View>
				</View>
				<View className="mb-3">
					<View className="flex-row items-start">
						<Typography size={16} weight="400" style={{ color: Colors.white.light, marginRight: 8 }}>
							•
						</Typography>
						<Typography size={16} weight="400" style={{ color: Colors.white.light, flex: 1 }}>
							Items in groups added under Complementary will hide their prices (but still apply)
						</Typography>
					</View>
				</View>
			</View>

			{/* Concluding statement */}
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 40, marginTop: 16 }}>
				Create a group now, you&apos;ll control how it shows later in your product setup.
			</Typography>

			{/* Footer Button */}
			{onCreateGroup && <AppButton title="Create group" handlePress={onCreateGroup} variant="primary" style={{ width: "100%", marginBottom: 20 }} />}
		</BottomSheetModal>
	);
};

export default AboutGroup;
