/* eslint-disable react/display-name */
// import { Ionicons } from "@expo/vector-icons";

import { Colors } from "@/constants/Colors";
import type { BottomSheetBackdropProps, BottomSheetProps } from "@gorhom/bottom-sheet";
import { BottomSheetModal as BaseBottomSheetModal, BottomSheetBackdrop, BottomSheetScrollView, BottomSheetView } from "@gorhom/bottom-sheet";
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { BackHandler, StyleSheet, TouchableOpacity, View, ViewStyle, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icons from "@/constants/Icons";

interface BottomSheetModalProps {
	visible: boolean;
	isKeyboardVisible?: boolean;
	onClose?: () => void;
	backdropComponent?: BottomSheetProps["backdropComponent"];
	snapPoints?: string[];
	enablePanDownToClose?: boolean;
	borderTopLeftRadius?: number;
	borderTopRightRadius?: number;
	backdropOpacity?: number;
	children: React.ReactNode;
	footer?: React.ReactNode; //
	contentContainerStyle?: ViewStyle;
	handleIndicatorStyle?: ViewStyle;
	backgroundStyle?: ViewStyle;
	enableDynamicSizing?: boolean;
	dismissOnBackPress?: boolean;
	isDismissible?: boolean;
	scrollable?: boolean;
	header?: React.ReactNode;
	noPadding?: boolean;
	showCloseButton?: boolean;
}

export interface BottomSheetModalRef {
	close: () => void;
	present: () => void;
}

function useModalBackHandler(modalRef: React.RefObject<BaseBottomSheetModal | null>, enabled: boolean): void {
	useEffect(() => {
		if (enabled) {
			const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
				modalRef.current?.close();
				return true;
			});
			return subscription.remove;
		}
		return undefined;
	}, [modalRef, enabled]);
}

export const BottomSheetModal = forwardRef<BottomSheetModalRef, BottomSheetModalProps>(
	(
		{
			visible,
			onClose,
			snapPoints,
			enablePanDownToClose = true,
			backdropOpacity = 0.7,
			children,
			borderTopLeftRadius = 20,
			borderTopRightRadius = 20,
			header,
			footer,
			isKeyboardVisible,
			contentContainerStyle,
			handleIndicatorStyle,
			backgroundStyle,
			enableDynamicSizing = false,
			dismissOnBackPress = true,
			isDismissible = true,
			scrollable = false,
			noPadding = false,
			showCloseButton = false,
		},
		ref
	) => {
		const bottomSheetRef = useRef<BaseBottomSheetModal>(null);
		useModalBackHandler(bottomSheetRef, isDismissible && dismissOnBackPress);
		const memoizedSnapPoints = useMemo(() => snapPoints, [snapPoints]);
		const [isSheetOpen, setIsSheetOpen] = useState(false);
		const inset = useSafeAreaInsets();
		useEffect(() => {
			if (visible) {
				requestAnimationFrame(() => {
					bottomSheetRef.current?.present();
				});
			} else {
				bottomSheetRef.current?.close();
			}
		}, [visible]);

		useImperativeHandle(ref, () => ({
			close: () => bottomSheetRef.current?.close(),
			present: () => bottomSheetRef.current?.present(),
		}));

		const handleDismiss = useCallback(() => {
			onClose?.();
		}, [onClose]);

		const renderBackdrop = useCallback(
			(props: BottomSheetBackdropProps) => (
				<BottomSheetBackdrop
					{...props}
					disappearsOnIndex={-1}
					appearsOnIndex={0}
					opacity={backdropOpacity}
					pressBehavior={isDismissible ? "close" : "none"}
				/>
			),
			[backdropOpacity, isDismissible]
		);

		return (
			<>
				<BaseBottomSheetModal
					ref={bottomSheetRef}
					onChange={(index) => {
						setIsSheetOpen(index >= 0);
					}}
					snapPoints={memoizedSnapPoints}
					enableDynamicSizing={enableDynamicSizing}
					enablePanDownToClose={enablePanDownToClose}
					enableContentPanningGesture={isDismissible}
					enableHandlePanningGesture={isDismissible}
					onDismiss={handleDismiss}
					backdropComponent={renderBackdrop}
					handleIndicatorStyle={[styles.handleIndicator, handleIndicatorStyle]}
					backgroundStyle={[
						styles.bottomSheetBackground,
						{
							borderTopLeftRadius: borderTopLeftRadius ? borderTopLeftRadius : 20,
							borderTopRightRadius: borderTopRightRadius ? borderTopRightRadius : 20,
						},
						backgroundStyle,
					]}
					animateOnMount={true}>
					<View style={{ flex: 1 }}>
						{(header || showCloseButton) && (
							<View style={[styles.header, { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }]}>
								<View style={{ flex: 1 }}>{header}</View>
								{showCloseButton && (
									<TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
										{/* <Ionicons name="close" size={24} color={Colors.white.light} /> */}
										<Image source={Icons.close} style={{ width: 40, height: 40 }} resizeMode="contain" />
									</TouchableOpacity>
								)}
							</View>
						)}

						{scrollable ? (
							<BottomSheetScrollView
								contentContainerStyle={[...(noPadding ? [] : [styles.contentContainer]), contentContainerStyle, { paddingBottom: footer ? 100 : 0 }]}
								showsVerticalScrollIndicator={false}>
								{children}
							</BottomSheetScrollView>
						) : (
							<BottomSheetView
								style={[...(noPadding ? [] : [styles.contentContainer]), contentContainerStyle, { flex: 1, marginBottom: footer ? 100 : 0 }]}>
								{children}
							</BottomSheetView>
						)}

						{footer && <View style={[styles.footer, { bottom: isSheetOpen && isKeyboardVisible ? 370 : inset.bottom }]}>{footer}</View>}
					</View>
				</BaseBottomSheetModal>
			</>
		);
	}
);

const styles = StyleSheet.create({
	handleIndicator: {
		backgroundColor: Colors.gray.medium,
		width: 60,
		height: 5,
		// marginBottom: 12,
	},
	bottomSheetBackground: {
		backgroundColor: Colors.primary.main,
	},
	contentContainer: {
		flexGrow: 1,
		paddingHorizontal: 16,
	},
	footer: {
		position: "absolute",

		left: 0,
		right: 0,
		paddingHorizontal: 12,
	},
	header: {
		// New header style
		paddingHorizontal: 12,

		paddingBottom: 10,
	},
});
