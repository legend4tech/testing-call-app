// import Typography from '@/components/formatting/Typography';
// import ToggleSwitch from '@/components/ui/ToggleSwitch';
// import TopHeader from '@/components/ui/TopHeader';
// import Wrapper from '@/components/ui/Wrapper';
// import * as LocalAuthentication from 'expo-local-authentication';
// import * as SecureStore from 'expo-secure-store';
// import React, { useState } from 'react';
// import { Dimensions, Linking, Platform, StyleSheet, View } from 'react-native';

// const BiometricSetup = () => {
//         const [notifications, setNotifications] = useState(false);
//     //     const handleToggleChange = () => {
// 	// setNotifications()
// 	// };
//     	async function enableBiometrics() {

// 		const compatible = await LocalAuthentication.hasHardwareAsync();
// 		if (!compatible) {
// 			alert("Biometric authentication is not available on this device.");
// 			return;
// 		}

// 		const enrolled = await LocalAuthentication.isEnrolledAsync();
// 		if (!enrolled) {

// 			if (Platform.OS === "android") {
// 				alert("No biometric credentials found. Redirecting to settings...");
// 				Linking.openSettings(); // Opens device settings
// 			} else {
// 				alert("No biometric credentials found. Please enable Face ID/Touch ID in Settings.");

// 			}
// 			return;
// 		}
// 		const result = await LocalAuthentication.authenticateAsync({
// 			promptMessage: "Confirm to enable biometrics for your account",
// 			fallbackLabel: "Enter passcode",
// 		});

// 		if (result.success) {

// 			await SecureStore.setItemAsync("useBiometrics", "true");

// 			// Save biometric setting in secure storage or backend

// 			alert("Biometric authentication enabled!");
// 		} else {
// 			alert("Authentication failed or was canceled.");
// 		}


// 	}
//     const {width}=Dimensions.get("window")
//   return (
//     <Wrapper>
//         <View>
// <TopHeader title='Biometrics' otherStyle={{paddingHorizontal:0}}/>
//         </View>
// <View className='flex-row justify-between items-center mt-2'>

//       <Typography size={width<375?18:20} weight={width<375?"500":'600'}>Biometric Transaction Security</Typography>
//       					<ToggleSwitch value={notifications}  onValueChange={(newValue) => setNotifications(newValue)} />

// </View>
//     </Wrapper>
//   )
// }

// export default BiometricSetup

// const styles = StyleSheet.create({})
import Typography from '@/components/formatting/Typography';
import ToggleSwitch from '@/components/ui/ToggleSwitch';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react'; // 💡 Import useEffect
import { Dimensions, Linking, Platform, StyleSheet, View } from 'react-native';

const BiometricSetup = () => {
    // 💡 Renamed state for clarity and added loading logic
    const [isBiometricsEnabled, setIsBiometricsEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Load initial status from SecureStore
    useEffect(() => {
        const checkBiometricsStatus = async () => {
            const status = await SecureStore.getItemAsync("useBiometrics");
            setIsBiometricsEnabled(status === "true");
            setIsLoading(false);
        };
        checkBiometricsStatus();
    }, []);

    const { width } = Dimensions.get("window");

    // 2. Extracted the logic into a handler
    const handleToggleChange = async (newValue: boolean) => {
        // Optimistically update the UI to feel responsive,
        // but we'll revert it if authentication fails later.
        setIsBiometricsEnabled(newValue);

        if (newValue) {
            // User is turning it ON: Call the authentication function
            await enableBiometrics();
        } else {
            // User is turning it OFF: Simply disable and remove from storage
            try {
                await SecureStore.deleteItemAsync("useBiometrics");
                alert("Biometric authentication disabled!");
            } catch (e) {
                console.error("Failed to delete biometrics setting", e);
                alert("Failed to disable biometrics.");
            }
        }
    };

    async function enableBiometrics() {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        if (!compatible) {
            alert("Biometric authentication is not available on this device.");
            setIsBiometricsEnabled(false); // Revert UI
            return;
        }

        const enrolled = await LocalAuthentication.isEnrolledAsync();
        if (!enrolled) {
            if (Platform.OS === "android") {
                alert("No biometric credentials found. Redirecting to settings...");
                Linking.openSettings();
            } else {
                alert("No biometric credentials found. Please enable Face ID/Touch ID in Settings.");
            }
            setIsBiometricsEnabled(false); // Revert UI
            return;
        }

        const result = await LocalAuthentication.authenticateAsync({
            promptMessage: "Confirm to enable biometrics for your account",
            fallbackLabel: "Enter passcode",
        });

        if (result.success) {
            await SecureStore.setItemAsync("useBiometrics", "true");
            alert("Biometric authentication enabled!");
        } else {
            // 💡 IMPORTANT: If auth fails or is canceled, revert the state to OFF.
            setIsBiometricsEnabled(false);
            alert("Authentication failed or was canceled.");
        }
    }


    
    
    return (
        <Wrapper>
            <View>
                <TopHeader title='Biometrics' otherStyle={{ paddingHorizontal: 0 }} />
            </View>
            <View className='flex-row justify-between items-center mt-6'>

                <Typography size={width < 375 ? 18 : 20} weight={width < 375 ? "500" : '600'}>
                    Biometric Transaction Security
                </Typography>

                <ToggleSwitch 
                    value={isBiometricsEnabled} 
                    onValueChange={handleToggleChange} // 💡 Use the new handler
                />

            </View>
        </Wrapper>
    );
}

export default BiometricSetup;

const styles = StyleSheet.create({});