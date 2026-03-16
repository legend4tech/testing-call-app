import AppButton from '@/components/buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { router, useLocalSearchParams } from 'expo-router'
import React from 'react'
import { Image, View } from 'react-native'

const AddProductSuccess = () => {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const isService = type === "service";

  const handleNavigation = function () {
    router.dismissAll()
    router.push("/(account)/VendorsProfile")
  }
  return (


    <Wrapper>
      <View className="h-full w-full py-[10px] flex-1 bg-primary flex-col justify-center items-center">
        <Image source={images.successImg} className='mb-[60px] h-[145px] w-[145px]' />
        <Typography size={24} weight='800' color={Colors.white.light}>Successful</Typography>
        <Typography size={16} weight='500' color={Colors.white.dark} style={{ marginTop: 8 }}>
          {isService ? "Your service was created successfully" : "Your product was created successfully"}
        </Typography>
      </View>

      <AppButton isLoading={false} title="Back to my store" handlePress={handleNavigation} style={{ width: '100%' }} height={56} />
    </Wrapper>

  )
}

export default AddProductSuccess