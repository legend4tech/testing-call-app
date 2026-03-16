import Store from "@/assets/svgs/Store 2.svg"

import ZoomingImage from '@/components/animate/ZoomingImage'

import GradientBackground from '@/components/bgElement/GradientBackground'

import Typography from '@/components/formatting/Typography'

import images from '@/constants/images'

import { Ionicons } from "@expo/vector-icons"

import React from 'react'

import { Platform, StyleSheet, View } from 'react-native'



const OnboardingTwo = () => {

  return ( 

    <View className='h-full'>

      <View className='relative w-full h-[66%]'>

        <ZoomingImage source={images.OnboardingImg2} outIndex={1.02}/>

      </View>

      <GradientBackground style={styles.gradient} locations={[0.4781, 0.6003, 0.8000]}  colors={['#0E0E0E', '#1F1F1F', '#12121200']}>

        <View className='mt-[85px] '>

          {/* <Image className='w-[96%] h-[147px] mx-auto' source={images.storeImg} resizeMode='contain' /> */}

          <View className="relative">



          <Store style={{margin:"auto"}}/>



   <View className="absolue top-[-8rem] left-[26rem] z-20" >



   <Ionicons name="chevron-forward" color={"#8F8F8F"} size={27}/>

   </View>

          </View>

          <View className='mt-16 px-1'>

            <Typography weight='700' size={24}>

              Effortless Store Management

            </Typography>

            <Typography style={{ marginTop: 10 }} color='#8F8F8F' size={Platform.OS === 'ios' ? 18: 17} weight='400'>

              Manage your store with ease. Add products, post new content, and track orders seamlessly. 

            </Typography>

          </View>

        </View>

      </GradientBackground>

    </View>

  )

}



export default OnboardingTwo



const styles = StyleSheet.create({

  gradient: {

    height: '60%',

    position: 'absolute',

    width: '100%',  

    bottom: 0,

    paddingHorizontal: 8

  }

})

