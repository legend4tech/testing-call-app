import { Colors } from "@/constants/Colors";
import React from "react";
import { View, Image } from "react-native";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "../ui/CustomBottomSheet";
import AppButton from "@/components/buttons/AppButton";
import Images from "@/constants/images";
import Icons from "@/constants/Icons";

interface AboutCategoryProps {
	visible: boolean;
	onClose: () => void;
	onCreateCategory?: () => void;
}

const AboutCategory: React.FC<AboutCategoryProps> = ({ visible, onClose, onCreateCategory }) => {
	return (
		<BottomSheetModal
			visible={visible}
			onClose={onClose}
			snapPoints={["90%"]}
			scrollable={true}
			showCloseButton={true}
			header={
				<Typography size={20} weight="700" style={{ color: Colors.white.light }}>
					About Categories
				</Typography>
			}>
			{/* Icon */}
			<View className="items-center my-6">
				<Image source={Images.emptyCat} style={{ width: 140, height: 140 }} resizeMode="contain" />
			</View>

			{/* Body Text */}
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 16 }}>
				Categories help you organize items into broader themes, making it easier for customers to browse and discover what they need.
			</Typography>
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 16 }}>
				For example, a category called Food might include items like rice, soups, and snacks.
			</Typography>
			<Typography size={16} weight="400" style={{ color: Colors.white.light, lineHeight: 22, marginBottom: 24 }}>
				A single item can appear in multiple categories, ensuring it&apos;s visible wherever shoppers are likely to look.
			</Typography>

			{/* Instructions for Creating a Category */}
			<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 16 }}>
				When creating a category, you&apos;ll:
			</Typography>

			<View className="mb-4">
				{/* Name the category */}
				<View className="mb-4">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.editIcon} style={{ width: 24, height: 24 }} resizeMode="contain" tintColor={"#8F8F8F"} />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Name the category
							</Typography>
						</View>
					</View>
				</View>

				{/* Write a short description */}
				<View className="mb-4">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.textAlignLeft} style={{ width: 24, height: 24 }} resizeMode="contain" tintColor={"#8F8F8F"} />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Write a short description
							</Typography>
						</View>
					</View>
				</View>

				{/* Add an image */}
				<View className="mb-4">
					<View className="flex-row items-start">
						<View>
							<Image source={Icons.image} style={{ width: 24, height: 24 }} resizeMode="contain" tintColor={"#8F8F8F"} />
						</View>
						<View className="flex-1 ml-4">
							<Typography size={16} weight="500" style={{ color: Colors.white.light, marginBottom: 1 }}>
								Add an image to represent it
							</Typography>
						</View>
					</View>
				</View>
			</View>

			{/* Footer Button */}
			{onCreateCategory && (
				<AppButton
					title="Create category"
					handlePress={onCreateCategory}
					variant="primary"
					style={{ width: "100%", marginBottom: 20, marginTop: 20 }}
				/>
			)}
		</BottomSheetModal>
	);
};

export default AboutCategory;
