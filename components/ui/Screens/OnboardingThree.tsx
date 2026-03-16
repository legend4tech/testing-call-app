import GradientBackground from '@/components/bgElement/GradientBackground'

import AppButton from '@/components/buttons/AppButton'

import BackButton from '@/components/buttons/BackButton'

import Typography from '@/components/formatting/Typography'

import images from '@/constants/images'

import { setState } from '@/redux/reducers/userSlice'

import { useRouter } from 'expo-router'

import React from 'react'

import { Dimensions, Image, StyleSheet, View } from 'react-native'

import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useDispatch } from 'react-redux'

import Wrapper from '../Wrapper'



const {width} = Dimensions.get('window')



const OnboardingThree = ({handlePress}: {handlePress: () => void}) => {

  const dispatch = useDispatch()

    const router = useRouter()

            const insets = useSafeAreaInsets();



  const handleClick = async () => {

    dispatch(setState({key:"onBoardingCompleted",value:true}))

    router.replace('/(auth)/Language')

  }



  return (

    <Wrapper useBottomSafeArea={false}>

      <View className='absolute top-14 z-30 left-4'>

      <BackButton handlePress={handlePress}/>

      </View>

      <View className='h-full bg-primary w-full gap-y-10 pt-8' style={{paddingHorizontal: 8}}>

        <Image className='w-full h-[500px] rounded-lg' source={images.onboardingThree} resizeMode='cover' />

        <GradientBackground style={styles.gradient} locations={[0.6021, 0.5063, 0.8000]} colors={['#0E0E0E', '#00000000', '#12121200']}>

          

        <View className='mt-[235px]'>

          <Typography style={{marginBottom: 10}} weight='700' size={24} color='#ececec'>

            Smooth Transactions

          </Typography>

          <Typography size={18} weight='400' color='#8f8f8f'>

            Negotiate and transact effortlessly. Connect with buyers and sellers directly. Create an account and start calling now!

          </Typography>

        </View>

        {/* <View style={{height: 4}}/> */}

        </GradientBackground>

      </View>

       

        <View style={{position:"absolute",right:20,left:20, bottom:insets.bottom}}>



        <AppButton handlePress={handleClick} title='Proceed'/>

        </View>

    </Wrapper>

  )

}



export default OnboardingThree



const styles = StyleSheet.create({

  huecontainer:{

    position: 'absolute',

    top: width * 0.45,

    width: width * 1,

    left: -width * 0.15

  },



  gradient: {

 height: '60%',

    position: 'absolute',

    width: '100%',

    bottom: 0,

    paddingHorizontal: 8

  }

})

