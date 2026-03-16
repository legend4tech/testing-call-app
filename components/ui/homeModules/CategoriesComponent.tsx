import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';

import useStoreCategories from '@/hooks/store/useStoreCategories';
import { onlineManager } from '@tanstack/react-query';
import React from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';




import ProductCategoryCard from './ProductCategoryCard';

interface CategoriesComponentProps{
    otherStyles?: any;
    marginTop?: number;
    data?:any
    showSeeMore?: boolean;
    onClickShowMore?: ()=>void;
    title?: string
}

const CategoriesComponent:React.FC<CategoriesComponentProps> = ({otherStyles, marginTop,showSeeMore, onClickShowMore, title}) => {
    const {StoresCategory,isFetching,}=useStoreCategories()
    const isOnline = onlineManager.isOnline();

  return (
    <View style={[otherStyles, {marginTop: marginTop, paddingHorizontal: 16}]}>
        <View className="flex flex-row justify-between items-center">
            <Typography size={20} weight="600" color={Colors.white.mediumLight} style={{fontFamily:'Nunito'}}>{title}</Typography>
            {showSeeMore && <TouchableOpacity activeOpacity={0.6} onPress={onClickShowMore}>
                <Typography size={14} weight="600" color={Colors.gray.medium2} style={{fontFamily:'Nunito'}}>See more</Typography>
            </TouchableOpacity>}
        </View>

        <View className="flex-row flex-wrap justify-between mt-5">
        {isFetching && isOnline ? (
  <ActivityIndicator size="large" style={{margin:"auto"}}/>
) : (
  StoresCategory?.data?.slice(0, 6)?.map((item: any, index: number) => (
    <ProductCategoryCard key={`category-grid-idx-${index}-${item?.id || `no-id-${index}`}`} item={item} onCategorySelected={() => {}}/>
  ))
)}
        </View>
 
    </View>
  )
}


export default CategoriesComponent