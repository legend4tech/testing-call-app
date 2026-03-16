/* eslint-disable react/display-name */

import React, { forwardRef, useImperativeHandle, useRef } from "react";

import { Pressable, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import Typography from "@/components/formatting/Typography";

import { MicrophoneIcon } from "../icons/Microphone";

type SearchBarProps = {
	placeholder?: string;

	onSearch?: (text: string) => void;

	value?: string;

	searchable?: boolean;

	prefixElement?: React.ReactNode;

	sufixElement?: React.ReactNode;

	onPress?: () => void;

	recordAudio?: () => void;

	height?: number;

	autoFocus?: boolean;

	otherStyle?: any;

	placeholderTextColor?: string;
};

const MainSearchBar = forwardRef<TextInput, SearchBarProps>(
	(
		{
			placeholder = "  Search anything",

			onSearch,

			value,

			searchable = false,

			prefixElement,

			height = 48,

			autoFocus = false,

			recordAudio,

			sufixElement,

			placeholderTextColor,

			otherStyle,

			onPress,
		},
		ref
	) => {
		const inputRef = useRef<TextInput>(null);

		// Forward the full input instance

		useImperativeHandle(ref, () => inputRef.current as TextInput);

		// Show clear icon when there's text and searchable is true
		const hasText = value && value.trim().length > 0;
		const showClearIcon = searchable && hasText && !prefixElement;

		const handleClear = () => {
			if (onSearch) {
				onSearch("");
			}
			// Focus the input after clearing
			if (inputRef.current) {
				inputRef.current.focus();
			}
		};

		return (
			<Pressable onPress={onPress} style={[styles.container, { height }, otherStyle]}>
				{prefixElement
					? prefixElement
					: showClearIcon && (
							<TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
								<Ionicons name="close-circle-sharp" size={28} color="#D92D20" />
							</TouchableOpacity>
						)}

				{searchable ? (
					<TextInput
						style={styles.input}
						placeholder={placeholder}
						selectionColor="#fff"
						placeholderTextColor={placeholderTextColor || "rgba(236, 236, 236, .2)"}
						onChangeText={onSearch}
						value={value}
						multiline
						numberOfLines={5}
						autoFocus={autoFocus}
						ref={inputRef}
						onFocus={() => {
							// Trigger search on focus if there's already text
							if (value && value.trim().length > 0 && onSearch) {
								onSearch(value);
							}
						}}
					/>
				) : (
					<Typography size={16} weight="400" style={{ color: "rgba(236, 236, 236, .2)", flex: 1, paddingLeft: 8 }}>
						{placeholder}
					</Typography>
				)}

				<View style={styles.iconContainer}>
					{sufixElement ?? (
						<TouchableOpacity onPress={recordAudio}>
							<MicrophoneIcon />
						</TouchableOpacity>
					)}
				</View>
			</Pressable>
		);
	}
);

export default MainSearchBar;

const styles = StyleSheet.create({
	container: {
		backgroundColor: "#141414",

		borderRadius: 300,

		flexDirection: "row",

		alignItems: "center",

		paddingHorizontal: 8,

		width: "100%",
	},

	input: {
		flex: 1,

		color: "white",

		fontSize: 16,

		fontWeight: 400,

		fontFamily: "Nunito-SemiBold",

		paddingLeft: 8,
	},

	iconContainer: {
		padding: 4,
	},
});
