import Typography from '@/components/formatting/Typography'

import { ColoredStar } from '@/components/icons/ColoredStar'

import { Colors } from '@/constants/Colors'

import images from '@/constants/images'

import React from 'react'

import { Image, View } from 'react-native'



const Reviews = ({rev}:any) => {

  return (

    <View className='mt-4 '>

     

        <View  className='p-3 bg-[#1C1C1C] mb-4 rounded-xl'>

            <View className='flex-row justify-between items-center'>

                <View className='flex-row items-center'>

                    <Image source={images.avatar2} className='w-8 h-8 rounded-full mr-2'/>

                    <View>

                        <Typography size={14} weight='400' style={{color: Colors.white.dark}}>{rev?.username}</Typography>

                        <Typography size={12} weight='500' style={{color: Colors.gray.medium}}>{rev?.date}</Typography>

                    </View>

                </View>

                <View className='flex-row items-center gap-2'>

                    <Typography size={12} weight='500' style={{color: Colors.gray.medium}}>{rev?.ratings}</Typography>

                    <ColoredStar/>

                </View>

            </View>



            <Typography size={14} weight='400' style={{color: Colors.white.dark, marginVertical: 10,}}>{rev?.comment}</Typography>

            <View className='flex-row items-center justify-between'>

                <View className='flex-row items-start'>

                    <Image source={images.avatar4} className='w-6 h-6 mr-3'/>

                    <View>

                        <Typography size={12} weight='400' style={{color: Colors.white.dark}}>Native jollof</Typography>

                        <Typography size={10} weight='500' style={{color: Colors.gray.medium}}>Oma`s kitchen</Typography>

                    </View>

                </View>

              <Typography size={14} weight='400' style={{color: Colors.gray.medium}}>Orders - {rev?.orders}</Typography>

            </View>

        </View>

   

    </View>

  )

}



export default Reviews


