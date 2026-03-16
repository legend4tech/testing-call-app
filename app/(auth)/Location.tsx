import ClickDropdownSheet from "@/components/bottomsheet/ClickDropdownSheet";
import AppButton from "@/components/buttons/AppButton";
import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { setState } from "@/redux/reducers/userSlice";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { View } from "react-native";
import { useDispatch } from "react-redux";

const Location = () => {
	const dispatch = useDispatch();
	const { country, state, city, flag } = useLocalSearchParams();
	const data = { country, state, city };
	const isoCode = Array.isArray(flag) ? flag[0] : flag;
	const flagUrl = isoCode ? `https://flagcdn.com/w80/${isoCode.toLowerCase()}.png` : null;

	// console.log(country, state, city, flag)

	const handleSelectLocation = (fieldClicked: string) => {
		router.push({
			pathname: "/(auth)/CountryStateCity",
			params: { searchBy: fieldClicked },
		});
	};
	const handleClick = function () {
		dispatch(setState({ key: "userLocation", value: data }));
		router.push("/(auth)/Currency");
	};
	return (
		<Wrapper>
			<View className="w-full h-full px-3 py-10">
				<Typography weight="800" size={24} color="#b5b5b5" align="center">
					Where do you live?
				</Typography>
				<Typography align="center" style={{ marginTop: 8 }} size={16} color="#8f8f8f" weight="500">
					We use this to show you relevant posts
				</Typography>
				<View className="flex-1 mt-16 px-3">
					<ClickDropdownSheet
						type="country"
						flag={flagUrl}
						onClick={() => handleSelectLocation("country")}
						selectedVal={country || "Select country"}
						bgColor={"#141414"}
						textColor={!country ? "rgba(236, 236, 236, .2)" : Colors.white.light}
					/>
					{
						<ClickDropdownSheet
							mgTop={-8}
							onClick={() => handleSelectLocation("state")}
							selectedVal={state || "Select state"}
							bgColor={"#141414"}
							textColor={!state ? "rgba(236, 236, 236, .2)" : Colors.white.light}
						/>
					}
					{
						<ClickDropdownSheet
							mgTop={-8}
							onClick={() => handleSelectLocation("city")}
							selectedVal={city || "Select city"}
							bgColor={"#141414"}
							textColor={!city ? "rgba(236, 236, 236, .2)" : Colors.white.light}
						/>
					}
				</View>
				<View className="px-4">
					<AppButton isLoading={false} disabled={!state} title="Next" handlePress={handleClick} />
				</View>
			</View>
		</Wrapper>
	);
};

export default Location;
