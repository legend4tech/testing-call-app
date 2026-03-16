import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import React from 'react';
import { TouchableOpacity, ScrollView, View } from 'react-native';
import ProductCardWithoutCart from './ProductCardWithoutCart';

interface HomeProductCardProps{
    onClickShowMore?: () => void;
    onClickToView?: () => void;
    title: string;
    otherStyles?: any;
    showSeeMore?: boolean;
    data?: any[],
    marginTop?: number
}

const HomeProductCard:React.FC<HomeProductCardProps> = ({onClickShowMore, title, data, otherStyles, showSeeMore=false, onClickToView, marginTop=16}) => {
  return (
    <View style={[otherStyles, {marginTop: marginTop}]}>
        <View className="px-4 flex-row justify-between items-center">
            <Typography size={20} weight="700" color={Colors.white.mediumLight} style={{fontFamily:'Nunito'}}>{title}</Typography>
            {showSeeMore && <TouchableOpacity activeOpacity={0.6} onPress={onClickShowMore}>
                <Typography size={14} weight="600" color={Colors.gray.medium2} style={{fontFamily:'Nunito'}}>See more</Typography>
            </TouchableOpacity>}
        </View>

        <ScrollView showsHorizontalScrollIndicator={false} horizontal={true} >
            <View className='flex-row items-center gap-0.5 mt-5'>
                <View className='w-4'/>
                {data?.map((item, index) => {
                    // const isLast = index === data.length - 1
                    return(
                        <ProductCardWithoutCart backgroundColor={'#141414'} onPress={() => {}} key={index} data={item} index={2} otherStyles={{marginRight: 8}}/>
                    )
                })}
                <View className='w-4'/>
            </View>
        </ScrollView>
    </View>
  )
}

export default HomeProductCard