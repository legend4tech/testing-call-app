import GradientBg from '@/components/bgElement/GradientBg'
import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'


import { BottomSheetModal } from '@/components/ui/CustomBottomSheet'

import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import BlockUserModal from '@/components/modals/BlockUserModal'
import CustomPhoneInput from '@/components/ui/CustomPhoneInput'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { Country } from '@/helpers/types/types'
import { getObject } from '@/helpers/utils/appmmkvStorage'
import { useCreateAddress, useUpdateAddress } from '@/hooks/useAddresses'
import showToast from '@/helpers/utils/showToast'
import { RootState } from '@/redux/store'
import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect, useLocalSearchParams, useNavigation } from 'expo-router'
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FlatList, Image, Keyboard, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { KeyboardAwareScrollView, useKeyboardHandler } from "react-native-keyboard-controller"
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated"
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSelector } from 'react-redux'
import country_data from '../../data/country_data.json'
const data = [
  { country: "Nigeria", iso: "NG" },
  { country: "Ghana", iso: "GH" },
  { country: "Kenya", iso: "KE" },
  { country: "South Africa", iso: "ZA" },
  { country: "Egypt", iso: "EG" },
  { country: "Morocco", iso: "MA" },
  { country: "Ethiopia", iso: "ET" },
  { country: "Uganda", iso: "UG" },
  { country: "Tanzania", iso: "TZ" },
  { country: "Rwanda", iso: "RW" },
  { country: "Senegal", iso: "SN" },
  { country: "Cameroon", iso: "CM" },
  { country: "Ivory Coast", iso: "CI" },
  { country: "Algeria", iso: "DZ" },
  { country: "Zimbabwe", iso: "ZW" }
]

const SetNewAdress = () => {
  const navigation = useNavigation()
  const { state, city, country, name, phoneNumber, address, addressId } = useLocalSearchParams<{
    state?: string;
    city?: string;
    country?: string;
    name?: string;
    phoneNumber?: string;
    address?: string;
    addressId?: string;
  }>()
  const { userInfo } = useSelector((state: RootState) => state.user)

  // State management for selected state and city
  const [selectedState, setSelectedState] = useState<string>(
    (state && typeof state === 'string') ? state : userInfo?.state || ""
  )
  const [selectedCity, setSelectedCity] = useState<string>(
    (city && typeof city === 'string') ? city : userInfo?.city || ""
  )

  // Get state and city from params or userInfo (fallback)
  const currentState = (state && typeof state === 'string') ? state : selectedState || userInfo?.state || ""
  const currentCity = (city && typeof city === 'string') ? city : selectedCity || userInfo?.city || ""
  const currentCountry = userInfo?.country || "Nigeria"

  // Get name, phone, and address from params, with fallback to userInfo for new addresses
  // Only use params if they're explicitly provided (not empty strings)
  const currentName = (name && typeof name === 'string' && name.trim() !== '') 
    ? name.trim() 
    : `${userInfo?.first_name || ''} ${userInfo?.last_name || ''}`.trim()
  const currentPhoneNumber = (phoneNumber && typeof phoneNumber === 'string' && phoneNumber.trim() !== '') 
    ? phoneNumber 
    : userInfo?.phone_number || ""
  const currentAddress = (address && typeof address === 'string' && address.trim() !== '') ? address : ""

  // Find country data from userInfo country
  const findCountryData = (countryName: string) => {
    return data.find(item => item.country.toLowerCase() === countryName.toLowerCase()) || data[0]
  }

  const { control, reset, watch } = useForm({
    defaultValues: {
      user_name: currentName,
      adress: currentAddress,
    },
    mode: "onChange",
  })
  
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState(currentPhoneNumber)
  const [selectedNation, setSelectedNation] = useState(() => findCountryData(currentCountry))
  const [visible, setVisible,] = useState(false)
  const [showBackModal, setShowBackModal] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Address mutations
  const { mutate: createAddress, isPending: isCreatingAddress } = useCreateAddress()
  const { mutate: updateAddress, isPending: isUpdatingAddress } = useUpdateAddress()

  const isSavingAddress = isCreatingAddress || isUpdatingAddress || isSaving

  // Watch form values to check for changes
  const watchedName = watch("user_name")
  const watchedAddress = watch("adress")

  // Keyboard animation handler
  const useGranualAnimation = function () {
    const paddingb = 0
    const height = useSharedValue(insets.bottom + paddingb)
    useKeyboardHandler({
      onMove: (e) => {
        "worklet";
        height.value = Math.max(e.height + insets.bottom, insets.bottom + paddingb)
      },
      onEnd: (e) => {
        "worklet";
        height.value = e.height > 0 ? e.height + insets.bottom : insets.bottom + paddingb
      }
    }, [])
    return { height }
  }
  
  const { height } = useGranualAnimation()
  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      bottom: height.value,
    }
  }, [])

  // Reset form when params change or when no params are provided (new address)
  useEffect(() => {
    reset({
      user_name: currentName,
      adress: currentAddress,
    });
    setPhone(currentPhoneNumber);
  }, [name, phoneNumber, address, reset]);

  // Get state/city from MMKV when page comes into focus
  useFocusEffect(
    useCallback(() => {
      const stateCityData = getObject<{ state: string; city: string }>("selectedStateCity");
      if (stateCityData) {
        if (stateCityData.state) {
          setSelectedState(stateCityData.state);
        }
        if (stateCityData.city) {
          setSelectedCity(stateCityData.city);
        }
      }
    }, [])
  );

  const handleSelectLocation = (fieldClicked: string) => {
    router.push({
      pathname: '/StateCity',
      params: {
        country: selectedNation.country,
        state: selectedState || currentState,
        city: selectedCity || currentCity,
      }
    })
  }

  useEffect(() => {
    if (country && typeof country === 'string') {
      try {
        const parsed = JSON.parse(country);
        setSelectedCountry(parsed);
      } catch (e) {
        // If parsing fails, use userInfo country
        const countryData = findCountryData(userInfo?.country || "Nigeria")
        setSelectedNation(countryData)
      }
    } else if (userInfo?.country) {
      const countryData = findCountryData(userInfo.country)
      setSelectedNation(countryData)
    }
  }, [country, userInfo?.country]);
  const handleSelectNation = function (item: any) {
    setSelectedNation(item)
    setVisible(false)
  }

  // Check if there are unsaved changes
  const hasUnsavedChanges = () => {
    const hasName = watchedName && watchedName.trim() !== ""
    const hasAddress = watchedAddress && watchedAddress.trim() !== ""
    const hasPhone = phone && phone.trim() !== ""
    const hasState = selectedState && selectedState.trim() !== "" && selectedState !== userInfo?.state
    const hasCity = selectedCity && selectedCity.trim() !== "" && selectedCity !== userInfo?.city

    // Check if any field has been filled (not matching initial values)
    const nameChanged = hasName && watchedName.trim() !== currentName.trim()
    const addressChanged = hasAddress && watchedAddress.trim() !== currentAddress.trim()
    const phoneChanged = hasPhone && phone.trim() !== currentPhoneNumber.trim()

    return nameChanged || addressChanged || phoneChanged || hasState || hasCity
  }

  // Handle back button press
  const handleShowModal = () => {
    if (hasUnsavedChanges()) {
      setShowBackModal(true)
    } else {
      router.back()
    }
  }

  // Handle discard and exit
  const handleDiscard = () => {
    setShowBackModal(false)
    // Reset form to initial values
    reset({
      user_name: currentName,
      adress: currentAddress,
    })
    setPhone(currentPhoneNumber)
    setSelectedState(userInfo?.state || "")
    setSelectedCity(userInfo?.city || "")
    router.back()
  }

  // Handle save address
  const handleSaveAddress = useCallback(() => {
    const fullName = watchedName?.trim() || ""
    const addressText = watchedAddress?.trim() || ""
    const phoneNumberText = phone?.trim() || ""
    const stateText = selectedState?.trim() || ""
    const cityText = selectedCity?.trim() || ""

    // Validation
    if (!fullName || fullName.length < 2 || fullName.length > 255) {
      showToast("error", "Full name must be between 2 and 255 characters")
      return
    }

    if (!phoneNumberText || phoneNumberText.length < 10 || phoneNumberText.length > 20) {
      showToast("error", "Phone number must be between 10 and 20 characters")
      return
    }

    if (!addressText || addressText.length < 10 || addressText.length > 500) {
      showToast("error", "Address must be between 10 and 500 characters")
      return
    }

    if (!stateText || stateText.length < 2 || stateText.length > 100) {
      showToast("error", "State must be between 2 and 100 characters")
      return
    }

    if (!cityText || cityText.length < 2 || cityText.length > 100) {
      showToast("error", "City must be between 2 and 100 characters")
      return
    }

    setIsSaving(true)

    const addressData = {
      full_name: fullName,
      phone_number: phoneNumberText,
      address: addressText,
      state: stateText,
      city: cityText,
      is_default: false, // You can make this configurable if needed
    }

    if (addressId && typeof addressId === 'string') {
      // Update existing address
      updateAddress(
        { id: addressId, data: addressData },
        {
          onSuccess: () => {
            showToast("success", "Address updated successfully")
            setIsSaving(false)
            router.back()
          },
          onError: (error: any) => {
            showToast("error", error?.message || "Failed to update address")
            setIsSaving(false)
          },
        }
      )
    } else {
      // Create new address
      createAddress(addressData, {
        onSuccess: () => {
          showToast("success", "Address saved successfully")
          setIsSaving(false)
          router.back()
        },
        onError: (error: any) => {
          showToast("error", error?.message || "Failed to save address")
          setIsSaving(false)
        },
      })
    }
  }, [watchedName, watchedAddress, phone, selectedState, selectedCity, addressId, createAddress, updateAddress])

  // Handle save before leaving (calls the save function)
  const handleSaveBeforeLeaving = () => {
    setShowBackModal(false)
    handleSaveAddress()
  }

  // Set navigation header with TopHeader and GradientBg
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerStyle: {
        backgroundColor: Colors.primary.main,
      },
      headerLeft: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 0 }}>
          <BackButton handlePress={handleShowModal} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Typography size={20} weight="700" color={Colors.white.dark}>
              New address
            </Typography>
          </View>
        </View>
      ),
      headerTitle: "",
      headerRight: () => (
        <View style={{ paddingRight: 16 }}>
          <GradientBg
            colors={["#00B4A033", "#006C6033"]}
            style={{ borderColor: "#00B4A0", borderWidth: 1, borderRadius: 40 }}
            handlePress={() => setVisible(true)}
          >
            <View className="flex-row gap-x-2 px-2 items-center">
              <Image
                source={{ uri: `https://flagcdn.com/w80/${selectedNation.iso.toLowerCase()}.png` }}
                style={{ width: 20, height: 20 }} className='rounded-full'
              />
              <View className='flex-row items-center'>
                <Typography style={{ color: 'white', fontSize: 16, fontWeight: '600', lineHeight: 0, margin: 0 }}>
                  {selectedNation.iso}
                </Typography>
                <Ionicons name="chevron-down" color="white" size={20} />
              </View>
            </View>
          </GradientBg>
        </View>
      ),
      headerShadowVisible: false,
    });
  }, [navigation, selectedNation, handleShowModal]);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <Wrapper useBottomSafeArea={false} paddingH={0} useTopSafeArea={false}>
        <KeyboardAwareScrollView 
          bottomOffset={120}
          keyboardShouldPersistTaps="handled" 
          style={{ backgroundColor: Colors.primary.main, paddingHorizontal: 16 }}
          contentContainerStyle={{ paddingBottom: 140 }}
        >


            <View className='gap-y-2 mt-7'>
              <Typography size={17} color={Colors.white.dark}>Full name</Typography>
              <FormField
                control={control}
                name="user_name"
                placeholder={`${userInfo?.first_name ?? ''} ${userInfo?.last_name ?? ''}`}

                rules={{ required: 'First name is required' }}
              />
            </View>
            <View className='gap-y-2 mt-7'>
              <Typography size={17} color={Colors.white.dark}>Phone number</Typography>
              <CustomPhoneInput
                disabled={true}
                onSelectCountry={() => router.push({ pathname: "/(auth)/CountryList", params: { type: "setNewAdress" } })}
                country={selectedCountry || country_data[153]}
                value={phone}
                onChangeText={(formatted, raw) => setPhone(formatted)}
              />

            </View>
            <View className='gap-y-2 mt-7'>
              <Typography size={17} color={Colors.white.dark}>Preferred address</Typography>
              <FormField
                control={control}
                name="adress"
                placeholder="Enter your preferred address"
                rules={{ required: 'First name is required' }}
              />
            </View>
            <View className='gap-y-2 mt-7 '>
              <Typography size={17} color={Colors.white.dark}>State</Typography>
              
              {<ClickDropdownSheet
                bgColor={Colors.background.modal}
                mgTop={-30}
                onClick={() => handleSelectLocation("state")}
                selectedVal={selectedState || currentState || "Select state"}
                textColor={!(selectedState || currentState) ? 'rgba(236, 236, 236, .2)' : Colors.white.light}
              />}
            </View>

            <View className='gap-y-2 mt-7'>
              <Typography size={17} color={Colors.white.dark}>City</Typography>
              {<ClickDropdownSheet
                mgTop={-30}
                bgColor={Colors.background.modal}
                onClick={() => handleSelectLocation("city")}
                selectedVal={selectedCity || currentCity || "Select city"}
                textColor={!(selectedCity || currentCity) ? 'rgba(236, 236, 236, .2)' : Colors.white.light}
              />}
            </View>
            <BottomSheetModal scrollable={true} visible={visible} onClose={() => setVisible(false)} snapPoints={['50%']}>
              <FlatList
                data={data}
                contentContainerStyle={{ paddingBottom: 100 }}
                renderItem={({ item, index }) => ( // ✨ 1. Destructure 'index' from renderItem argument
                  <TouchableOpacity
                    onPress={() => handleSelectNation(item)}
                    key={item.country}
                    className="flex-row mb-4 items-center gap-x-4"
                    // ✨ 2. Apply dynamic style/className based on index
                    style={{
                      borderBottomWidth: index < data.length - 1 ? 1 : 0,
                      borderBottomColor: index < data.length - 1 ? '#2E2E2E' : 'transparent',
                      paddingBottom: 16, // Add padding to separate the border from the next item
                      marginBottom: index < data.length - 1 ? 16 : 0, // Adjust bottom margin
                    }}
                  >
                    <Image
                      source={{ uri: `https://flagcdn.com/w80/${item.iso.toLowerCase()}.png` }}
                      style={{ width: 20, height: 20, borderRadius: 9999 }}
                      resizeMode="cover"
                    />

                    <Typography size={15} weight='600'>{item.country}</Typography>

                  </TouchableOpacity>
                )}
              />



            </BottomSheetModal>
        </KeyboardAwareScrollView>

        {/* Animated button that moves with keyboard */}
        <Animated.View style={[
          {
            position: 'absolute',
            left: 20,
            right: 20,
            paddingTop: 16,
            paddingBottom: 0,
          },
          buttonAnimatedStyle
        ]}>
          <AppButton isLoading={isSavingAddress} title="Save address" handlePress={handleSaveAddress} />
        </Animated.View>

        <BlockUserModal
          visible={showBackModal}
          title="Unsaved changes"
          onCancel={handleDiscard}
          showClosBtn={true}
          onBlock={handleSaveBeforeLeaving}
          img={Icons.warning}
          onClose={() => {
            setShowBackModal(false);
          }}
          subTitle1="You're about to leave without saving this address. If you exit now, your progress will be lost and the address won't be saved."
          subTitle2="Would you like to save before leaving?"
          leftBtnText="Discard and exit"
          rightBtnText="Save before leaving"
          variant={"primary"}
        />
      </Wrapper>
    </TouchableWithoutFeedback>
  )
}

export default SetNewAdress

