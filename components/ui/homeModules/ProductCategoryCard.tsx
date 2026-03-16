import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';

import { Image } from 'expo-image';

import { router } from 'expo-router';

// Only use uri for remote URLs - relative paths like ./assets/icons cause Metro ENOENT errors
const isValidImageUri = (uri: string | null | undefined): boolean =>
  !!uri && typeof uri === 'string' && (uri.startsWith('http://') || uri.startsWith('https://'));
interface ProductCategoryCardProps{
    item: any;
    onCategorySelected: (categoryId: string)=>void
}
// export const categoryIcons: Record<string, any> = {
//   "Food": Agric,
//   "Babies & Kids": Babies,
//   "Commercial Equipment": Commercial,
//   "Electronics": Electronics,
//   "Fashion": Fashion,
//   "Health & Beauty": HealthBeauty,
//   "Home Appliances": HomeAppliances,
//   "Jobs": Jobs,
//   "Pets": Pets,
//   "Phones & Tablets": Phones, 
//   "Property": Property,
//   "Services": Services,
//   "Sports, Art & Outdoors": Sports,
//   "Trending": Trending,
//   "Vehicles": Vehicle,
//   "Repair and Construction": RepairConstruct,
//   "Crafts & Handwork": RepairConstruct,
//   "Home & Personal Services": RepairConstruct, 
//   "Installation & Repair": RepairConstruct, 
//   "Other Skilled Trades": RepairConstruct,
//   "Restaurants & Food": RepairConstruct,
// };
const ProductCategoryCard = ({item, onCategorySelected}:ProductCategoryCardProps) => {
  // const Icon = categoryIcons[item?.name] ;

  const handleClick = () => {
    if (!item) {
   
      return;
    }
    // Extract only necessary fields to avoid circular reference errors
    const safeItem: any = {};
    // Only include defined values
    if (item?.id !== undefined && item?.id !== null) safeItem.id = item.id;
    if (item?.name !== undefined && item?.name !== null) safeItem.name = item.name;
    if (item?.icon !== undefined && item?.icon !== null) safeItem.icon = item.icon;
    if (item?.available !== undefined && item?.available !== null) safeItem.available = item.available;
    if (item?.description !== undefined && item?.description !== null) safeItem.description = item.description;
    
    router.push({
      pathname: "/(call)/KeywordDetails", 
      params: {
        category_id: item.id,
        keywordData: JSON.stringify(safeItem)
      }
    });
    onCategorySelected(item.id)
  }
  return (
    <TouchableOpacity onPress={handleClick} className='mb-4 bg-black-800 w-[31%] rounded-xl h-[125px] items-center flex-col justify-center px-2'>
        {/* <Icon/> */}
        <Image
          source={isValidImageUri(item.icon) ? { uri: item.icon } : Icons.categories}
          className=''
          style={{ width: 50, height: 50, borderRadius: 10 }}
        />
        <Typography style={{marginTop: 11}} numberOfLines={1} size={14} weight='600' color={Colors.white.medium}>{item?.name}</Typography>
        <View className='flex-row items-center'>
            <View className='bg-[#006C60] h-3 w-3 border border-white mr-2 rounded-full'/>
            <Typography numberOfLines={1} size={12} weight='400' color={Colors.gray.medium}>{item.store_count} available</Typography>
        </View>
    </TouchableOpacity>
  )
}

export default ProductCategoryCard