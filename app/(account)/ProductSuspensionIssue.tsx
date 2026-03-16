import Typography from '@/components/formatting/Typography'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { productIssues } from '@/data/dummyData'
import { Image } from 'expo-image'
import React from 'react'
import { FlatList, ImageSourcePropType, StyleSheet, View } from 'react-native'
interface itemType{
    item:{
name:string,
subTitle:string
image:ImageSourcePropType
    }
}
const ProductSuspensionIssue = () => {
    const renderItem = function({item}:itemType){
return(
  

<View className='mb-5 flex-row gap-x-4 items-center'>
    <Image source={item.image} className='h-full w-full' style={{height:50,width:50, borderRadius:8}}/>
    <View>
        <Typography size={16} weight='700'>{item.name}</Typography>
        <Typography color={item.subTitle==="Submit appeal"?"#fff":Colors.white.medium2}>{item.subTitle}</Typography>
    </View>
</View>



)
    }
  return (
    <Wrapper>
        <TopHeader title='Issues with product ' otherStyle={{paddingHorizontal:0}}/>
        <View className='mt-9'>

        <FlatList data={productIssues} renderItem={renderItem}/>
        </View>
    </Wrapper>
  )
}

export default ProductSuspensionIssue

const styles = StyleSheet.create({})