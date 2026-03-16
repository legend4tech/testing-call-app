import Typography from '@/components/formatting/Typography'
import MessageInpuField from '@/components/HomeSearchAnything/MessageInpuField'
import { CloseIcon } from '@/components/icons/CloseIcon'
import { SendIcon } from '@/components/icons/SendIcon'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { Feather, Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Dimensions, Image, Keyboard, KeyboardAvoidingView, Platform, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'

const FilePreview = () => {
  const goBack = () => router.back()
  const [showCrop, setShowCrop] = useState(false)
  const [imageHeight, setImageHeight] = useState(300)
  const screenWidth = Dimensions.get('window').width
  const screenHeight = Dimensions.get('window').height
  const maxHeight = screenHeight * 0.65

  const imageUri = "https://res.cloudinary.com/dlmrfu7uw/image/upload/v1756488568/iphone_cz6kac.jpg"

  useEffect(() => {
    Image.getSize(
      imageUri,
      (width, height) => {
        const aspectRatio = height / width
        const calculatedHeight = screenWidth * aspectRatio
        
        const finalHeight = Math.min(calculatedHeight, maxHeight)
        setImageHeight(finalHeight)
      },
      (error) => {

        setImageHeight(screenHeight * 0.6)
      }
    )
  }, [imageUri, screenWidth, maxHeight, screenHeight])

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}  style={{ flex: 1, backgroundColor: Colors.primary.main }}>
      <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
        <Wrapper paddingH={0}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View className="h-full w-full py-3 flex-1 bg-primary">
            {/* Header */}
            <View className='flex-row items-center justify-between px-4 py-3 bg-black/20'>
              <View className="flex-row items-center gap-4">
                <CloseIcon width={24} height={23} stroke={Colors.white.mediumLight} onPress={goBack}/>
                <Typography size={20} weight="700" color={Colors.white.dark}>Oma`s Kitchen</Typography>
              </View>
              
              <TouchableOpacity onPress={() => setShowCrop(!showCrop)}>
                <Feather name="crop" size={24} color={Colors.gray.medium}/>
              </TouchableOpacity>
            </View>

            <View className="flex-1 justify-center items-center bg-black">
              <Image 
                source={{ uri: imageUri }}
                style={{ 
                  width: screenWidth, 
                  height: imageHeight, 
                  resizeMode: 'cover',
                  maxHeight: maxHeight
                }}
              />
            </View>
          </View>
          </TouchableWithoutFeedback>
          
          <View className='flex-row items-center justify-center gap-3 my-4'>
            <Image 
              className='h-12 w-12 rounded-xl border-[1px] border-blue-900' 
              source={{ uri: imageUri }}
            />
            <View className='h-12 w-12 rounded-xl border-[1px] border-[#292929] justify-center items-center'>
              <Ionicons name="add-circle-outline" size={24} color="#292929" />
            </View>
          </View>
          
          <View className='px-4'>
            <MessageInpuField firstIcon={<SendIcon/>} placeholder={'Type here'}/>
          </View>
        </Wrapper>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  )
}

export default FilePreview