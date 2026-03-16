import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import CustomPhoneInput from "@/components/ui/CustomPhoneInput";
import GradientText from "@/components/ui/GradientText";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { Country } from "@/helpers/types/types";
import { getStoredItem } from "@/helpers/utils/appmmkvStorage";
import { ApiResponse, handleError, makeRequest } from "@/helpers/utils/request";
import useAuth, { PhonePayload } from "@/hooks/useAuth";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { formatToNigerianNumber } from "@/utils/formatNumber";
import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, TouchableWithoutFeedback, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import country_data from '../../../data/country_data.json';

const PhoneNumber = () => {
	const { action, userNumber, type } = useLocalSearchParams()
	const { forgotPin, onBoardingCompleted } = useSelector((state: RootState) => state.user)
	const router = useRouter();
	const insets = useSafeAreaInsets();
	const [getrecoverySessionId, setRecoverySessionId] = useState("")
	const [phone, setPhone] = useState('');
	const { country } = useLocalSearchParams();
	const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

	const { changePhone, } = useAuth()
	const dispatch = useDispatch()
	const { mutate, isPending } = useMutation<ApiResponse<any>, Error, PhonePayload>({
		mutationFn: (num) => makeRequest("POST", `${forgotPin ? "/user/pin/init-reset" : action === "edit" ? "/user/recovery/update-phone" : "/auth/onboard-phone"}`, num),
		onSuccess: (data) => {

			router.push({
				pathname: "/(auth)/ConfirmPhone",
				params: { pinId: data?.data?.pin_id, ...(action === "edit" && { edit: "edit" }) },
			});
			dispatch(setState({ key: "userInfo", value: data?.data?.user }))
		},
		onError: (error: any) => {

			handleError(error.message)
		}
	});

	useEffect(() => {
		const recoverySessionId = getStoredItem("recovery_session_id")
		if (recoverySessionId) {
				setRecoverySessionId(recoverySessionId)
			}
		if (country) {
			const parsed = JSON.parse(country as string);
			setSelectedCountry(parsed);
		}
		if (userNumber) {
			// 1. Get the raw number (stripping all non-digits)
			let rawNumber = String(userNumber).replace(/\D/g, '');

			const countryCodeToStrip = (selectedCountry?.code || country_data[153].code).replace('+', ''); // e.g., '234'

			if (rawNumber.startsWith(countryCodeToStrip)) {
				rawNumber = rawNumber.slice(countryCodeToStrip.length);
			}

			// 4. Set the local state to the clean, local number (e.g., '803...')
			setPhone(rawNumber);

			

		}
	}, [country, userNumber,getrecoverySessionId]);

	const handleClick = function () {

		dispatch(setState({ key: "userNumber", value: formatToNigerianNumber(phone) }))
		if (phone.startsWith("0")) {

			setPhone(phone.slice(1, phone.length))
		}
		mutate({ phone_number: formatToNigerianNumber(phone) })
	}

	const handleChangeNumber = function () {
		if(!getrecoverySessionId)return
		const data = { new_phone_number: formatToNigerianNumber(phone), recovery_session_id: getrecoverySessionId }
		console.log("change number", data)
		changePhone(data)
	}

	return (
		<Wrapper useBottomSafeArea={false}>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss} >
				<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, height: '100%', backgroundColor: Colors.primary.main }}>
					<View className="flex-1 bg-primary py-2.5">
						<View className={`${action === 'update' ? 'mt-10' : ''}`} >
							{action !== 'update' && <BackButton disable={!!forgotPin} handlePress={() => router.push('/Language')} />}
						</View>
						<View className="flex-1 mt-8 h-full pb-10">
							<Typography align="center" weight="800" size={25} color="#b5b5b5">{action === 'update' ? 'Change phone number' : 'Enter your phone number'}</Typography>
							{action === 'update' && <Typography style={{ marginTop: 10, paddingHorizontal: 60 }} align="center" weight="500" size={16} color="#8F8F8F">We will move your data from the lost number to this one</Typography>}
							<View className="mt-[89px] flex-1" style={{ paddingHorizontal: 20 }}>
								<CustomPhoneInput onSubmitEditing={handleClick} onSelectCountry={() => router.push("/(auth)/CountryList")} country={selectedCountry || country_data[153]} value={phone} onChangeText={(formatted, raw) => setPhone(formatted)} />
								<Typography style={{ marginTop: 43, paddingHorizontal: type === 'update' ? 60 : 0 }} align="center" weight="400" size={16} color={Colors.white.dark}>

									{action === 'update' ? 'Ensure you are able to receive sms at this number' : 'Lost your registered phone number?'}
								</Typography>
								{action !== 'update' && <Pressable onPress={() => router.push('/(auth)/RecoverAccount')} >
									{/* <Typography align="center" weight="400" size={16} color="#0b5297">
									Recover my account
								</Typography> */}

									<GradientText containerStyle={{ margin: "auto" }} text="Recover my account" weight="400" size={16} colors={["#1288FC", "#0B5297"]} />
								</Pressable>}
							</View>
						</View>
						<View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
							<AppButton isLoading={isPending} disabled={!phone||isPending} title="Next" handlePress={
								action === "phone" || action === "forgotPin"
									? handleClick
									: action === "update"
										? handleChangeNumber
										: undefined
							} />
						</View>
					</View>
				</KeyboardAvoidingView>
			</TouchableWithoutFeedback>
		</Wrapper>
	);
};

export default PhoneNumber;
