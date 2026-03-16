import { Colors } from "@/constants/Colors";

import React from "react";

import { Control, Controller, RegisterOptions } from "react-hook-form";

import { Pressable, StyleSheet, TextInput, View } from "react-native";

import Typography from "@/components/formatting/Typography";

interface descType {
	maxChar: number;

	onDispatch?: (value: string) => void;

	editable?: boolean;

	placeHolder?: string;

	name: string;

	marginTop?: string;

	rules?: RegisterOptions;

	control: Control<any>;

	title: string;

	onPress?: () => void;

	textIcon?: React.ReactNode;

	placeholderColor?: string;
}

const TextDescription = ({
	maxChar,
	onDispatch,
	onPress,
	marginTop,
	placeholderColor,
	textIcon,
	editable,
	title,
	control,
	name,
	placeHolder,
	rules,
}: descType) => {
	const [customError, setCustomError] = React.useState<string | null>(null);

	return (
		<View className={`${marginTop ? marginTop : "mt-5"}  `}>
			<View className="flex-row items-center gap-x-2" style={{ marginBottom: 8 }}>
				{textIcon}

				<Typography size={16} weight="500" color={Colors.gray.medium}>
					{title}
				</Typography>
			</View>

			<Controller
				control={control}
				name={name}
				rules={rules}
				render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
					const inputRef = React.createRef<TextInput>();

					return (
						<>
							<Pressable
								onPress={() => inputRef.current?.focus()}
								className="mb-2 px-5 py-2.5 bg-[#141414]"
								style={{
									borderColor: error ? "#F04438" : "#F04438",
									minHeight: 56, // Start with single line height like FormField
									borderRadius: 200,
								}}>
								<TextInput
									ref={inputRef}
									className="text-white w-full bg-transparent text-base font-semibold text-[16px]"
									placeholder={placeHolder ?? "Product description"}
									style={styles.prodDesc}
									editable={editable}
									onBlur={onBlur}
									multiline
									textAlignVertical="center"
								
									onChangeText={(text) => {
										if (text.length > maxChar) {
											setCustomError(`Cannot exceed ${maxChar} characters`);
										} else {
											setCustomError(null);

											onChange(text);

											onDispatch?.(text);
										}
									}}
									placeholderTextColor={placeholderColor ?? "rgba(236, 236, 236, .2)"}
									value={value}
								/>
							</Pressable>

							{error && (
								<Typography color="#F04438" size={16} weight="500" style={styles.errorMessage}>
									{error.message}
								</Typography>
							)}

							{customError ? (
								<Typography color="#F04438" size={16} weight="500" style={{ marginTop: 5 }}>
									{customError}
								</Typography>
							) : (
								<Typography size={16} weight="500" style={{ color: Colors.gray.medium }}>
									{value?.length || 0}/{maxChar} characters
								</Typography>
							)}
						</>
					);
				}}
			/>
		</View>
	);
};

export default TextDescription;

const styles = StyleSheet.create({
	prodDesc: {
		fontSize: 16,
		fontFamily: "Nunito-SemiBold",
		minHeight: 20, // Minimum height for one line
		paddingTop: 0,
		paddingBottom: 0,
	},

	errorMessage: {
		marginTop: 5,
	},
});
