import RadioBtn from '@/components/buttons/RadioBtn';

import Typography from '@/components/formatting/Typography';

import { Colors } from '@/constants/Colors';

import { Option } from '@/helpers/types/types';

import useAuth from '@/hooks/useAuth';

// import FastImage from '@d11/react-native-fast-image';

import Entypo from "@expo/vector-icons/Entypo";

import React, { ReactNode, useEffect, useRef, useState } from 'react';

import { ActivityIndicator, Animated, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';



interface DropDownProps {

	options?: Option[];

	placeholder?: string;

	handleSelect?: (value: string) => void;

	isOpen: boolean;

	bgStyle?: string

	containerStyle?: string;

	type?: string

	setIsOpen: (value: boolean) => void;

	otherStyles?: string;

	btnStyle?: string;

	customIcon?: ReactNode

	maxHeight?: number;

	showRadioBtn?: boolean;

	btnHeight?: number;

	title?: string;

	weight?: "normal" | "bold" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900";

	typeContent?: ReactNode,

	placeholderColor?: string;

}



const Dropdown = ({

	options,

	placeholder,

	handleSelect,

	isOpen,

	title,

	customIcon,

	bgStyle,

	weight,

	btnStyle,

	containerStyle,

	type,

	showRadioBtn = true,

	setIsOpen,

	placeholderColor,

	otherStyles,



	maxHeight = 300,

	btnHeight = 56

}: DropDownProps) => {

	const [selectedOption, setSelectedOption] = useState<Option | null>(null);

	const [hoveredOption, setHoveredOption] = useState<Option | null>(null);

	const animation = useRef(new Animated.Value(0)).current;

	const { updateProfile, isUpdatingProfile } = useAuth()



	useEffect(() => {

		Animated.timing(animation, {

			toValue: isOpen ? 1 : 0,

			duration: 300,

			useNativeDriver: true,

		}).start();

	}, [isOpen]);



	// const handleOptionSelect = (option: Option) => {

	// 	if (type === "edit") {

	// 		updateProfile({ gender: option?.value })

	// 		console.log({ gender: option?.value })



	// 	} else {



	// 		setSelectedOption(option);

	// 		handleSelect?.(option.value);

	// 		setIsOpen(false);

	// 	}



	// };

const handleOptionSelect = (option: Option) => {

    // 1. Set the new option immediately. This updates 'selectedOption' 

    //    and allows the rendering logic (with the spinner check) to work.

    setSelectedOption(option);

    handleSelect?.(option.value);





    if (type === "edit") {
        // Validate that option.value exists before sending
        if (!option?.value) {
            console.error('❌ Gender option value is missing:', option);
            return;
        }

        // Ensure gender value is a non-empty string
        const genderValue = String(option.value).trim();
        if (!genderValue) {
            console.error('❌ Gender value is empty after trimming:', option);
            return;
        }

        // Create payload with gender field
        const payload: { gender: string } = { gender: genderValue };
        
        // Log for debugging
        console.log('📤 Sending gender update:', payload);
        console.log('📤 Payload keys:', Object.keys(payload));
        console.log('📤 Payload values:', Object.values(payload));
        console.log('📤 Payload stringified:', JSON.stringify(payload));
        
        // Ensure payload is not empty before sending
        if (Object.keys(payload).length === 0 || !payload.gender) {
            console.error('❌ Payload is empty or invalid:', payload);
            return;
        }
        
        updateProfile(payload);

    } else {

        // If not in edit mode, close immediately

        setIsOpen(false);

    }

};

	return (

		<View>



			<Typography size={16} weight='500' style={{ marginBottom: 8 }} color={Colors.gray.medium}>{title}</Typography>

			<View

				className={`gap-y-3  ${otherStyles}`}

				style={{ position: 'relative', zIndex: isOpen ? 1000 : 1 }}

			>

				<TouchableOpacity

					className={` rounded-[200px] flex py-4 ${btnStyle ? btnStyle : 'px-5'

						} justify-between items-center flex-row`}

					activeOpacity={0.8}

					style={{ height: btnHeight, backgroundColor: bgStyle ? bgStyle : Colors.gray.light }}

					onPress={() => setIsOpen(!isOpen)}

				>



					<Typography

						weight={weight ? weight : "500"}

						size={16}

						color={

							customIcon

								? 'transparent' // 👈 makes text invisible if customIcon exists

								: selectedOption

									? '#fff'

									: placeholder === 'Nigerian Naira'

										? '#fff'

										: placeholderColor || 'rgba(236, 236, 236, 0.2)'

						}

					>

						{  type === "edit" ? placeholder : (selectedOption?.label || placeholder)}

					</Typography>



					{customIcon ? (

						customIcon

					) : (

						<Entypo

							name={isOpen ? 'chevron-up' : 'chevron-down'}

							size={20}

							color="#8F8F8F"

						/>

					)}

				</TouchableOpacity>



				<Animated.View

					className={`${containerStyle ? containerStyle : "bg-[#141414]"} rounded-3xl border `}

					style={[

						styles.optionsContainer,

						{

							opacity: animation,

							transform: [{

								translateY: animation.interpolate({

									inputRange: [0, 1],

									outputRange: [-20, 0],

								})

							}],

							display: isOpen ? 'flex' : 'none',

						}

					]}

				>

					<ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight }}>

						{options?.map((option, index) => (

							<TouchableOpacity

								style={[

									hoveredOption?.value === option.value &&

									styles.hoverOption,

									index === 0 && styles.firstOption,

									index === options.length - 1 &&

									styles.lastOption

								]}

								onPress={() => handleOptionSelect(option)}

								key={index}

								className={`p-4 flex flex-row items-center justify-between `}

								activeOpacity={0.8}

								onPressIn={() => setHoveredOption(option)}

								onPressOut={() => setHoveredOption(null)}

							>

								<View style={{ flexDirection: 'row', gap: 10 }}>

									{option.icon && (

										<Image

											source={{ uri: option.icon }}

											style={{ width: 20, height: 20 }}

											resizeMode="contain"

										/>



									)}

									<Typography

										weight="400"

										size={16}



										color="#ECECEC"

									>

										{option.label}

									</Typography>

								</View>

								{/* CONDITIONAL RENDERING LOGIC */}

								{isUpdatingProfile && option.value === selectedOption?.value ? (

									// Condition 1: Profile is updating

									// Condition 2: AND this is the specific option that was just selected/updated

									<ActivityIndicator size="small" color={Colors.white.dark} />

								) : (

									// Show radio button if the profile isn't updating (or if it's updating, but not THIS item)

									showRadioBtn && (

										<RadioBtn

											// Note: Since you're using 'type="edit"', the updateProfile call happens 

											// inside handleOptionSelect, which is called by the TouchableOpacity's onPress.

											handlePress={() => handleOptionSelect(option)}

											active={selectedOption?.value === option.value}

										/>

									)

								)}

							</TouchableOpacity>

						))}

						{/* <View style={{ backgroundColor: '#000', borderColor: '#333', borderWidth: 0.3, borderRadius: 12, padding: 10, width: '100%', flexDirection: 'row', justifyContent: 'center',zIndex:6666 }}> */}





						{/* </View> */}

					</ScrollView>

				</Animated.View>

			</View>

		</View>

	);

};





export default Dropdown



const styles = StyleSheet.create({

	hoverOption: {

		backgroundColor: "#1E1E1E",

	},

	firstOption: {

		borderTopLeftRadius: 24,

		borderTopRightRadius: 24,

	},

	lastOption: {

		borderBottomLeftRadius: 24,

		borderBottomRightRadius: 24,

	},

	optionsContainer: {

		position: 'absolute',

		zIndex: 1000,

		top: '105%',

		left: 0,

		right: 0,

	}

});

