// import React, { useState } from "react";
// import { View, Image, StyleSheet, TouchableOpacity, StyleProp, ViewStyle } from "react-native";

// import { LinearGradient } from "expo-linear-gradient";
// import  icons  from "@/constants/Icons";
// import { Colors } from "@/constants/Colors";
// import { productType } from "@/helpers/types/store/store.types";
// import { useRouter } from "expo-router";
// import AppModal from "../ui/AppModal";
// import { useUser } from "@/hooks/useUserFunctions";
// import { refetchBus } from "@/helpers/utils/refetchBus";
// import Typography from '@/components/formatting/Typography';

// type ProductCardProps = {
// 	product: productType;
// 	onSuspended?: () => void;
// 	otherStyles?: StyleProp<ViewStyle>;
// };

// const ProductCard = ({ product, onSuspended, otherStyles }: ProductCardProps) => {
// 	const [showModal, setShowModal] = useState(false);
// 	const router = useRouter();
// 	const { deleteProduct } = useUser();
// 	const isSuspendedOrOutOfStock = product.status === "out_of_stock" || product.status === "draft";

// 	const handleDeleteProduct = async () => {
// 		const res = await deleteProduct(product.id);
// 		if (res) {
// 			refetchBus.trigger("product-list");
// 		}
// 		setShowModal(false);
// 	};
// 	return (
// 		<View style={[styles.cardContainer, otherStyles]}>
// 			<View style={styles.imageContainer}>
// 				<View style={styles.image}>
// 					<View style={styles.overlay}></View>
// 					<Image
// 						source={{ uri: product.image }}
// 						style={[
// 							{
// 								width: "100%",
// 								height: "100%",
// 								resizeMode: "cover",
// 							},

// 							isSuspendedOrOutOfStock && styles.suspendedImage, // Apply opacity conditionally
// 						]}
// 					/>
// 				</View>
// 				{product.status && isSuspendedOrOutOfStock && (
// 					<LinearGradient colors={["#F97066", "#B42318"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.statusBadge}>
// 						<Typography style={styles.statusText}>{product.status}</Typography>
// 					</LinearGradient>
// 				)}
// 				<View style={styles.iconContainer}>
// 					{product.status == "draft" ? (
// 						<TouchableOpacity onPress={onSuspended}>
// 							<Image source={icons.myInfoCircleIcon} style={[styles.icon, { width: 24, height: 24 }]} />
// 						</TouchableOpacity>
// 					) : (
// 						<TouchableOpacity onPress={() => router.push(`/(product)/edit/${product.id}`)}>
// 							<Image source={icons.editOutlined} style={[styles.icon, { width: 24, height: 24 }]} />
// 						</TouchableOpacity>
// 					)}

// 					<TouchableOpacity onPress={() => setShowModal(true)}>
// 						<Image source={icons.myTrashIcon} style={[styles.icon, { width: 24, height: 24 }]} />
// 					</TouchableOpacity>
// 				</View>
// 			</View>
// 			<View style={styles.detailsContainer}>
// 				<Typography style={styles.productName}>{product.name}</Typography>
// 				<Typography style={styles.productPrice}>${product.price.amount}</Typography>
// 			</View>
// 			<AppModal
// 				onAction={handleDeleteProduct}
// 				onClose={() => setShowModal(false)}
// 				rightButtonVariant="danger"
// 				rightTitle="Delete"
// 				visible={showModal}
// 				title={"Delete Post"}
// 				titleIcon={icons.myTrashIcon}>
// 				<Typography color="#ececec" size={16} weight="400">
// 					By deleting product, this product will be removed from your catalogue, consider editing product.
// 				</Typography>
// 			</AppModal>
// 		</View>
// 	);
// };

// const styles = StyleSheet.create({
// 	cardContainer: {
// 		width: "48%",
// 		borderRadius: 8,
// 		backgroundColor: "#303030",
// 		overflow: "hidden",
// 		marginHorizontal: "1%",
// 		marginBottom: 10,

// 		// elevation: 5, // Android shadow
// 		// shadowColor: "#000",
// 		// shadowOffset: { width: 0, height: 2 }, // iOS shadow
// 		// shadowOpacity: 0.3,
// 		// shadowRadius: 3,
// 	},
// 	imageContainer: {
// 		position: "relative",
// 	},
// 	image: {
// 		width: "100%",
// 		height: 200,
// 		position: "relative",
// 	},
// 	overlay: {
// 		position: "absolute",
// 		top: 0,
// 		left: 0,
// 		bottom: 0,
// 		right: 0,
// 		zIndex: 999,
// 		backgroundColor: "rgba(0, 0, 0, 0.3)",
// 	},
// 	suspendedImage: {
// 		opacity: 0.3,
// 	},

// 	iconContainer: {
// 		position: "absolute",
// 		top: 8,
// 		right: 8,
// 		gap: 10,
// 	},
// 	icon: {
// 		marginLeft: 8,
// 	},
// 	statusBadge: {
// 		position: "absolute",
// 		top: 80,
// 		left: "35%",
// 		backgroundColor: "red",
// 		paddingHorizontal: 10,
// 		paddingVertical: 5,
// 		borderRadius: 5,
// 		transform: [{ rotate: "-30deg" }, { translateX: -50 }],
// 	},
// 	statusText: {
// 		color: Colors.white.light,
// 		fontWeight: "bold",
// 		fontSize: 20,
// 	},
// 	detailsContainer: {
// 		padding: 10,
// 	},
// 	productName: {
// 		fontSize: 16,
// 		color: "#ececec",
// 		fontWeight: "500",
// 	},
// 	productPrice: {
// 		fontSize: 16,
// 		color: "#ececec",
// 		fontWeight: "700",
// 		marginTop: 4,
// 	},
// });

// export default ProductCard;
