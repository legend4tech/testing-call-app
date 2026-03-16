import Typography from "@/components/formatting/Typography";

import { HeartIcon } from "@/components/icons/HeartIcon";

import { Naira } from "@/components/icons/Naira";

import { Colors } from "@/constants/Colors";

// import FastImage from '@d11/react-native-fast-image';

import Heart from "@/assets/svgs/heart.svg";

import { StoreData } from "@/helpers/types/store/store.types";

import { formatNaira } from "@/helpers/utils/utils";

import Icons from "@/constants/Icons";

import React, { memo, useRef } from "react";

import { Pressable, TouchableOpacity, View } from "react-native";

const TAP_MOVE_THRESHOLD_PX = 12;

import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import InfoText from "../InfoText";

interface ProductCardWithoutCartProps {
	data: any;

	index?: any;

	onPress?: () => void;

	customWidth?: number;

	customHeight?: number;

	onLikeProduct?: () => void | undefined;

	onShare?: (data: any) => void;

	backgroundColor?: any;

	otherStyles?: any;

	loading?: boolean;

	type?: string;

	width?: any;

	likedStatus?: boolean;

	showProfile?: boolean;

	/** Store info for profile label; only `name` is required for display. */
	storeInfo?: Partial<StoreData> | null;
}

const ProductCardWithoutCart: React.FC<ProductCardWithoutCartProps> = ({
	data,
	likedStatus,
	type,
	storeInfo,
	loading,
	onLikeProduct,
	onShare,
	index,
	width,
	onPress,
	customHeight = 173,
	backgroundColor = "#141414",
	otherStyles,
	showProfile = true,
}) => {
	// Support both flat (data.images) and nested (data.product.images) shapes from store products API
	const firstImage = data?.images?.at(0) ?? data?.product?.images?.at(0);
	const imageUri =
		(typeof firstImage === 'object' && firstImage && (firstImage as any).url) ||
		(typeof firstImage === 'object' && firstImage && (firstImage as any).uri) ||
		(typeof firstImage === 'string' ? firstImage : null) ||
		data?.image_urls?.at(0) ||
		data?.image_url ||
		data?.product?.image_url ||
		data?.product_image_url ||
		data?.store?.logo_image_url;
	// Create a stable style object that never changes after initialization

	const imageStyleRef = useRef<{ height: number }>({ height: 173 });

	// Determine price display - show min-max for services, single price for products

	const priceDisplay =
		data?.service?.max_price || data?.max_price || data?.min_price
			? `${formatNaira(data?.service?.min_price ?? data?.min_price)} - ${formatNaira(data?.service?.max_price ?? data?.service?.max_price ?? data?.max_price)}`
			: formatNaira(data?.product?.price ?? data?.price);

	const touchStart = useRef({ x: 0, y: 0 });

	const handlePressIn = (e: any) => {
		const { pageX, pageY } = e.nativeEvent;
		touchStart.current = { x: pageX, y: pageY };
	};

	const handlePressOut = (e: any) => {
		if (!onPress) return;
		const { pageX, pageY } = e.nativeEvent;
		const dx = pageX - touchStart.current.x;
		const dy = pageY - touchStart.current.y;
		const distance = Math.sqrt(dx * dx + dy * dy);
		if (distance < TAP_MOVE_THRESHOLD_PX) {
			onPress();
		}
	};

	return (
		<Pressable
			onPressIn={handlePressIn}
			onPressOut={handlePressOut}
			android_ripple={null}
			className={`${width ? width : "max-w-[183px]"} w-full h-fit rounded-lg overflow-hidden`}
			style={({ pressed }) => [otherStyles, { flex: 1 }, pressed && { opacity: 0.7 }]}>
			{data?.product?.status === "Out of Stock" && <InfoText title={data?.product?.status} />}

			{data?.product?.status === "Suspended" && <InfoText title={data?.product?.status} />}

			<View className="w-full relative" style={{ height: customHeight }}>
				<Image cachePolicy="memory-disk" source={{ uri: imageUri }} className="w-full h-full" contentFit="cover" style={imageStyleRef.current} />

				<View className={`absolute top-0 left-0 w-full h-full ${data?.product?.status === "Out of Stock" ? "bg-black/80" : "bg-black/10"}`} />

				{onShare && (
					<View
						onStartShouldSetResponder={() => true}
						onMoveShouldSetResponder={() => false}
						onResponderTerminationRequest={() => false}
						style={{ position: "absolute", top: 8, right: 8, zIndex: 9999 }}
					>
						<TouchableOpacity
							onPress={(e) => {
								e?.stopPropagation?.();
								onShare(data);
							}}
							activeOpacity={0.7}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
							style={{
								width: 32,
								height: 32,
								borderRadius: 16,
								backgroundColor: "rgba(0, 0, 0, 0.6)",
								justifyContent: "center",
								alignItems: "center",
							}}
						>
							<Image
								source={Icons.share}
								style={{ width: 16, height: 16, tintColor: "#fff" }}
							/>
						</TouchableOpacity>
					</View>
				)}

				{/* <Typography

                    color={Colors.white.main}

                    style={{ position: "absolute", top: 5, right: 0, left: 5, zIndex: 10 }}

                    size={16}

                >

                    {data?.product.category_name}

                </Typography> */}
				{data?.product?.status === "Out of stock" && (
					<View className="absolute top-0 left-0 w-full h-full bg-black/80 z-10" style={{ overflow: "hidden" }}>
						<View
							style={{
								position: "absolute",
								top: 60,
								left: 10,
								width: 168,
								height: 48,
								transform: [{ rotate: "-15deg" }],
								justifyContent: "center",
								alignItems: "center",
							}}>
							<LinearGradient
								colors={["#F97066", "#B42318"]}
								style={{
									width: "100%",
									height: "100%",
									borderRadius: 4,
									justifyContent: "center",
									alignItems: "center",
								}}>
								<Typography
									size={14}
									weight="700"
									style={{
										color: Colors.white.main,
										fontFamily: "Nunito",
										textTransform: "uppercase",
										letterSpacing: 1,
									}}>
									Out of Stock
								</Typography>
							</LinearGradient>
						</View>
					</View>
				)}
			</View>

			<View style={{ backgroundColor: backgroundColor }} className="p-3 relative">
				<View className="flex-row items-center justify-between mb-1">
					<Typography size={14} weight="400" numberOfLines={1} style={{ color: Colors.white.mediumLight, fontFamily: "Nunito", flex: 1 }}>
						{data?.product?.product_name || data?.name || data?.service_name || ""}
					</Typography>

				{type !== "service" && (
					<TouchableOpacity 
						onPress={(e) => {
							e?.stopPropagation?.();
							onLikeProduct?.();
						}}
						activeOpacity={0.7}>
						{likedStatus ? <Heart /> : <HeartIcon width={24} height={25} strokeColor={Colors.gray.medium} />}
					</TouchableOpacity>
				)}
				</View>

				<View className="flex-row items-center mb-1">
					<Naira width={12} height={14} color={Colors.gray.medium} />

					<Typography size={18} weight="600" style={{ color: Colors.gray.medium, fontFamily: "Nunito" }}>
						{priceDisplay}
					</Typography>
				</View>

				{showProfile && (
					<View className="flex-row items-center pb-2">
						<Typography numberOfLines={1} size={12} weight="400" style={{ color: Colors.gray.medium2, fontFamily: "Nunito" }}>
							{storeInfo?.name ?? data?.store?.name ?? data?.store_name ?? "Omar's kitchen"}
						</Typography>
					</View>
				)}
			</View>
		</Pressable>
	);
};

export default memo(ProductCardWithoutCart, (prevProps, nextProps) => {
	return (
		prevProps.data?.id === nextProps.data?.id &&
		prevProps.likedStatus === nextProps.likedStatus &&
		prevProps.loading === nextProps.loading &&
		prevProps.showProfile === nextProps.showProfile &&
		prevProps.onShare === nextProps.onShare
	);
});
