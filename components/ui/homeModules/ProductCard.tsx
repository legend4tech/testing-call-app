import Typography from "@/components/formatting/Typography";

import { Naira } from "@/components/icons/Naira";

import { Colors } from "@/constants/Colors";

import { setState } from "@/redux/reducers/storeSlice";

import { RootState } from "@/redux/store";

import { formatNumberWithCommas } from "@/helpers/utils/utils";

import { Image } from "expo-image";

import { router } from "expo-router";

import React, { useState } from "react";

import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import { useDispatch, useSelector } from "react-redux";

import Edit from "../../../assets/svgs/edit.svg";

import Icons from "@/constants/Icons";

interface ProductCardProps {
	data: any;

	index?: any;

	firstImg?: any;

	secondImg?: any;

	isProfile?: boolean;

	onPress?: () => void;

	onAddToCart?: () => void;

	onIncrement?: () => void;

	onDecrement?: () => void;

	onDelete?: (id: string) => void;

	onShare?: (data: any) => void;

	quantity: number;

	customWidth?: number;

	customHeight?: number;

	backgroundColor?: any;

	otherStyles?: any;

	type?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({
	data,
	onDelete,
	firstImg,
	type,
	secondImg,
	quantity,
	onAddToCart,
	onIncrement,
	onDecrement,
	onShare,
	index,
	isProfile = true,
	onPress,
	customHeight = 173,
	backgroundColor = "#141414",
	otherStyles,
}) => {
	const [isDeletingProducts] = useState();

	const dispatch = useDispatch();

	const storeInfo = useSelector((state: RootState) => state.user.storeInfo);

	const storeName = storeInfo?.name || "Store";

	// Determine if this is a service or product based on the data structure

	const isService = !!(data?.service && !data?.product);

	const isProduct = !!(data?.product && !data?.service);

	// console.log("data ok",JSON.stringify(data, null, 2))

	const handleEditPress = function () {
		try {
			// Ensure we have the necessary data before proceeding

			if (!data) {
				console.warn("⚠️ No product/service data available for editing");

				return;
			}
			// Dispatch state updates
			dispatch(setState({ key: "selectedProductImages", value: data?.images || [] }));
			if (isProduct) {
				// Handle product editing

				const perProd = { images: data.images, products: data?.product };

				dispatch(setState({ key: "productDatas", value: perProd }));

				router.push({
					pathname: "/(product)/AddProduct",

					params: { editProduct: JSON.stringify(data) },
				} as any);
			} else if (isService) {
				// Handle service editing
				router.push({
					pathname: "/(product)/AddServices",

					params: { updateProduct: JSON.stringify(data) },
				} as any);
			}
		} catch (error) {
			console.error("❌ Error editing product/service:", error);
		}
	};

	const handleDeletePress = function () {
		const itemId = isProduct ? data?.product?.id : isService ? data?.service?.id : null;

		if (itemId && onDelete) {
			onDelete(itemId);
		}
	};

	const status = data?.product?.status || data?.service?.status;
	// Case-insensitive check for out of stock status
	const isOutOfStock = status?.toLowerCase() === "out of stock" || status === "Unavailable" || status === "unavailable";
	const isSuspended = status === "Suspended" || status === "suspended";

	return (
		<TouchableOpacity style={otherStyles} onPress={onPress} className=" h-fit rounded-lg overflow-hidden mb-[16px]">
			<View className="w-full relative">
				<Image
					cachePolicy="memory-disk"
					transition={500}
					source={{ uri: data?.images?.at(0)?.url }}
					contentFit="cover"
					className="w-full"
					style={{ height: customHeight }}
				/>

				<View className={`absolute top-0 left-0 w-full h-full ${isOutOfStock || isSuspended ? "bg-black/80" : "bg-black/10"}`} />

				{onShare && type !== "vendorProduct" && (
					<View
						onStartShouldSetResponder={() => true}
						onMoveShouldSetResponder={() => false}
						onResponderTerminationRequest={() => false}
						style={{ position: "absolute", top: 8, right: 8, zIndex: 9999 }}
					>
						<TouchableOpacity
							onPress={() => onShare(data)}
							activeOpacity={0.7}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
							style={{
								width: 36,
								height: 36,
								borderRadius: 18,
								backgroundColor: "rgba(0, 0, 0, 0.6)",
								justifyContent: "center",
								alignItems: "center",
							}}
						>
							<Image
								source={Icons.share}
								style={{ width: 18, height: 18, tintColor: "#fff" }}
							/>
						</TouchableOpacity>
					</View>
				)}

				{/* Cart icon: Only visible if quantity === 0 */}

				{/* {data?.product?.quantity === 0 && data?.product?.status != "Suspended" && (

                    <TouchableOpacity onPress={onAddToCart} className='absolute top-8 z-50 right-2'>

                        <Image source={firstImg} className='w-10 h-10' contentFit='cover'/>

                    </TouchableOpacity>

                )} */}

				<TouchableOpacity onPress={onPress} className="absolute top-20 right-1 z-30">
					<Image source={secondImg} className="w-11 h-11" contentFit="cover" />
				</TouchableOpacity>
			</View>

			{type === "vendorProduct" && (
				<View
					className="absolute right-2 top-6 gap-y-8"
					style={{ zIndex: 9999 }}
					// Use pointerEvents to allow touches to pass through container but be captured by buttons

					pointerEvents="box-none"
					// Prevent parent TouchableOpacity from capturing touches on empty space in this container

					onStartShouldSetResponder={() => false}
					onMoveShouldSetResponder={() => false}>
					{/* Red circular exclamation icon for suspended items */}
					{isSuspended && (
						<View
							className="absolute -top-2 -left-2"
							style={{
								width: 24,
								height: 24,
								borderRadius: 12,
								backgroundColor: "#B42318",
								justifyContent: "center",
								alignItems: "center",
								zIndex: 10000,
							}}>
							<Typography size={14} weight="700" style={{ color: "#FFFFFF", fontFamily: "Nunito" }}>
								!
							</Typography>
						</View>
					)}

					<View
						// Wrapper View to handle responder for edit button

						onStartShouldSetResponder={() => true}
						onMoveShouldSetResponder={() => false}
						onResponderTerminationRequest={() => false}
						style={{ zIndex: 9999 }}>
						<TouchableOpacity onPress={handleEditPress} activeOpacity={0.7} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
							<Edit />
						</TouchableOpacity>
					</View>

					{isDeletingProducts ? (
						<ActivityIndicator size="large" color={Colors.primary.darkBlue} />
					) : (
						<View
							// Wrapper View to handle responder for delete button

							onStartShouldSetResponder={() => true}
							onMoveShouldSetResponder={() => false}
							onResponderTerminationRequest={() => false}
							style={{ zIndex: 9999 }}>
							<TouchableOpacity onPress={handleDeletePress} activeOpacity={0.7} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
								{/* <Trash /> */}
								<Image source={Icons.trashdark} style={{ width: 24, height: 24 }} />
							</TouchableOpacity>
						</View>
					)}

					{onShare && (
						<View
							onStartShouldSetResponder={() => true}
							onMoveShouldSetResponder={() => false}
							onResponderTerminationRequest={() => false}
							style={{ zIndex: 9999 }}>
							<TouchableOpacity onPress={() => onShare(data)} activeOpacity={0.7} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
								<Image source={Icons.share} style={{ width: 24, height: 24, tintColor: "#fff" }} />
							</TouchableOpacity>
						</View>
					)}
				</View>
			)}

			<View style={{ backgroundColor: backgroundColor }} className="p-3 relative">
				{data?.product?.quantity < 1 && !isOutOfStock && !isSuspended && <View className="absolute top-0 left-0 w-full h-full bg-black/80 z-10" />}

				<Typography size={14} weight="400" style={{ color: "#F7F7F7",  marginBottom: 2 }}>
					{data?.product?.product_name || data?.service?.service_name || ""}
				</Typography>

				<View className="flex-row items-center" style={{ marginBottom: 2 }}>
					<Naira width={10} height={12} color={Colors.gray.medium} />

					<Typography size={14} weight="600" style={{ color: "#8F8F8F",  }}>
						{data?.product?.price
							? formatNumberWithCommas(data.product.price)
							: `${formatNumberWithCommas(data?.service?.min_price || 0)} - ${formatNumberWithCommas(data?.service?.max_price || 0)}`}
					</Typography>
				</View>

				{/* Show groups for vendor products, otherwise show store name */}
				{type === "vendorProduct" ? (
					<View className="flex-row items-center" style={{ marginBottom: (isOutOfStock || isSuspended) ? 4 : 0 }}>
						<Typography size={12} weight="400" style={{ color: "#8F8F8F", zIndex: 1 }}>
							{(() => {
								const groupsCount = data?.groups?.length || 
									data?.product?.extras_groups?.length || 
									data?.product?.complimentary_groups?.length ||
									(data?.product?.extras_groups && data?.product?.complimentary_groups 
										? (data.product.extras_groups.length + data.product.complimentary_groups.length)
										: 0);
								return `${groupsCount || 0} groups`;
							})()}
						</Typography>
					</View>
				) : isProfile ? (
					<View className="flex-row items-center">
						<Typography numberOfLines={1} size={14} weight="400" style={{ color: "#6A6A6A", fontFamily: "Nunito" }}>
							{storeName}
						</Typography>
					</View>
				) : null}

				{/* Red status label at the bottom of the product info section */}
				{(isOutOfStock || isSuspended) && (
					<View
						style={{
						
							backgroundColor: "#F04438",
							padding: 4,
							borderRadius: 30,
							width: 80,
							alignItems: "center",
							justifyContent: "center",
						}}>
						<Typography size={12} weight="600" style={{ color: "#DADADA",  }}>
							{status}
						</Typography>
					</View>
				)}
			</View>
		</TouchableOpacity>
	);
};

export default ProductCard;
