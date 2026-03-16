import { categoryType } from "@/app/(product)/AddProduct";
import { Colors } from "@/constants/Colors";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import React, { useState, useMemo } from "react";
import { Pressable, TextInput, View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import AppButton from "../buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import { BottomSheetModal } from "../ui/CustomBottomSheet";
import { SearchIcon } from "@/components/icons/SearchIcon";

interface CategoryWithIcon extends categoryType {
	icon?: string;
	icon_url?: string;
}

interface SelectStoreCategoriesProps {
	visible: boolean;
	selectedGroups: categoryType[];
	setSelectedGroups: React.Dispatch<React.SetStateAction<categoryType[]>>;
	title: string;
	data: CategoryWithIcon[];
	onClose: () => void;
	customBtn?: React.ReactNode;
	snapPoints?: string[];
	// actionButtonTitle?: string;
	// onActionButtonPress?: () => void;
}

const SelectStoreCategories: React.FC<SelectStoreCategoriesProps> = ({
	visible,
	customBtn,
	snapPoints = ["90%"],
	setSelectedGroups,
	selectedGroups = [],
	title,
	onClose,
	data = [],
	// actionButtonTitle,
	// onActionButtonPress,
}) => {
	const [searchQuery, setSearchQuery] = useState("");

	// Filter categories based on search query
	const filteredData = useMemo(() => {
		if (!searchQuery.trim()) {
			return data;
		}
		return data.filter((item) => item.name?.toLowerCase().includes(searchQuery.toLowerCase()));
	}, [data, searchQuery]);

	const handleSelect = (item: CategoryWithIcon) => {
		const isAlreadySelected = selectedGroups.some((selected) => selected.id === item.id);

		if (isAlreadySelected) {
			setSelectedGroups(selectedGroups.filter((selected) => selected.id !== item.id));
		} else {
			setSelectedGroups([...selectedGroups, item]);
		}
	};

	return (
		<BottomSheetModal
			footer={
				<View style={styles.footerContainer}>
					{customBtn ? (
						<View style={styles.customBtnContainer}>{customBtn}</View>
					) : (
						<AppButton
							isLoading={false}
							disabled={selectedGroups.length === 0}
							handlePress={onClose}
							title="Save"
							height={56}
							style={styles.saveButton}
						/>
					)}
				</View>
			}
			visible={visible}
			scrollable
			onClose={onClose}
			backdropOpacity={0.7}
			snapPoints={snapPoints}
			showCloseButton={true}
			header={
				<View style={styles.headerContainer}>
					<Typography size={20} weight="700" style={styles.headerTitle}>
						{title}
					</Typography>
				</View>
			}>
			<View style={styles.container}>
				{/* Search Bar */}
				<View style={styles.searchContainer}>
					<TextInput
						style={styles.searchInput}
						placeholder="Search for a category"
						placeholderTextColor="rgba(236, 236, 236, 0.3)"
						value={searchQuery}
						onChangeText={setSearchQuery}
					/>
					<SearchIcon width={20} height={20} color={Colors.white.medium} />
				</View>

				{/* Instructional Text */}
				<Typography size={16} weight="400" color={Colors.white.medium} style={styles.instructionText}>
					Pick the right category so customers can find you. Multiple selection allowed
				</Typography>

				{/* Action Button - Add category */}
				{/* {actionButtonTitle && onActionButtonPress && (
					<Pressable onPress={onActionButtonPress} style={styles.addCategoryButton}>
						<Typography size={16} weight="400" color="#0B5297">
							{actionButtonTitle}
						</Typography>
						<MaterialIcons name="add" size={20} color="#0B5297" />
					</Pressable>
				)} */}

				{/* Categories Grid */}
				<BottomSheetScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
					<View style={styles.categoriesGrid}>
						{filteredData.map((item) => {
							const isSelected = selectedGroups.some((selected) => selected.id === item.id);
							// Get icon URL - check both icon and icon_url properties
							const iconUrl = item.icon || (item as any).icon_url;

							const categoryContent = (
								<>
									{/* Category Icon */}
									{iconUrl ? (
										<Image source={{ uri: iconUrl }} style={styles.categoryIcon} contentFit="contain" />
									) : (
										<View style={styles.categoryIconPlaceholder} />
									)}
									{/* Category Name */}
									<Typography size={14} weight="500" color={Colors.white.light} style={styles.categoryName} numberOfLines={2}>
										{item.name}
									</Typography>
								</>
							);

							if (isSelected) {
								return (
									<Pressable key={item?.id?.toString() ?? item?.name} onPress={() => handleSelect(item)} style={styles.categoryButtonWrapper}>
										{/* Gradient Border */}
										<LinearGradient colors={["#00B4A0", "#006C60"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientBorder}>
											{/* Inner container to ensure background covers border area */}
											<View style={styles.gradientBackgroundContainer}>
												{/* Gradient Background */}
												<LinearGradient
													colors={["rgba(0, 180, 160, 0.2)", "rgba(0, 108, 96, 0.2)"]}
													start={{ x: 0, y: 0 }}
													end={{ x: 1, y: 1 }}
													style={styles.gradientBackground}>
													{categoryContent}
												</LinearGradient>
											</View>
										</LinearGradient>
									</Pressable>
								);
							}

							return (
								<Pressable key={item?.id?.toString() ?? item?.name} onPress={() => handleSelect(item)} style={styles.categoryButton}>
									{categoryContent}
								</Pressable>
							);
						})}
					</View>
				</BottomSheetScrollView>
				<View style={{ height: 200 }} />
			</View>
		</BottomSheetModal>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	headerContainer: {
		marginBottom: 16,
	},
	headerTitle: {
		color: Colors.white.light,
		fontFamily: "Nunito-Bold",
	},
	searchContainer: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#141414",
		borderRadius: 30,
		paddingHorizontal: 16,
		paddingVertical: 14,
		marginBottom: 16,
		borderWidth: 0,
	},
	searchInput: {
		flex: 1,
		color: Colors.white.light,
		fontSize: 16,
		fontFamily: "Nunito-Regular",
	},
	instructionText: {
		marginBottom: 24,
		lineHeight: 20,
	},
	addCategoryButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-end",
		marginBottom: 20,
		gap: 8,
	},
	scrollContent: {
		paddingBottom: 20,
	},
	categoriesGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 12,
	},
	categoryButtonWrapper: {
		borderRadius: 24,
		overflow: "hidden",
	},
	gradientBorder: {
		padding: 1.5, // Border width - this creates the visible border
		borderRadius: 24,
		overflow: "hidden",
	},
	gradientBackgroundContainer: {
		borderRadius: 22.5, // Outer radius minus border width
		overflow: "hidden",
		backgroundColor: "#000000", // Solid base to prevent border from showing through
	},
	gradientBackground: {
		paddingVertical: 12,
		paddingHorizontal: 16,
		alignItems: "center",
		justifyContent: "center",
		flexDirection: "row",
		gap: 8,
	},
	categoryButton: {
		backgroundColor: "#141414",
		borderRadius: 24,
		paddingVertical: 12,
		paddingHorizontal: 16,
		alignItems: "center",
		justifyContent: "center",
		flexDirection: "row",
		borderWidth: 1.5,
		borderColor: "transparent",
		gap: 8,
	},
	categoryIcon: {
		width: 24,
		height: 24,
	},
	categoryIconPlaceholder: {
		width: 24,
		height: 24,
		backgroundColor: "#292929",
		borderRadius: 6,
	},
	categoryName: {
		textAlign: "center",
		color: "#FFFFFF",
	},
	footerContainer: {
		paddingHorizontal: 16,
		paddingBottom: 16,
	},
	customBtnContainer: {
		padding: 4,
	},
	saveButton: {
		width: "100%",
	},
});

export default SelectStoreCategories;
