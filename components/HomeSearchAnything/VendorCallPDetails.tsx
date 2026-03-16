import { Octicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { Dimensions, ImageSourcePropType, TouchableOpacity, View, ViewToken } from 'react-native';

import { Colors } from '@/constants/Colors';
import Typography from '../formatting/Typography';

const {width} = Dimensions.get("window")

interface VendorCallPDetailsProps{
    pImages: ImageSourcePropType[];
    setToggleView: ()=>void;
    onImageClick?: ()=>void;
    call_request?: string;
    featuredImage?: any;
    userName?: string;
}

const VendorCallPDetails:React.FC<VendorCallPDetailsProps> = ({pImages, setToggleView,call_request, featuredImage, userName, onImageClick}) => {
    const [activeIndex, setActiveIndex] = useState(0);
    
   

    const onViewableItemsChanged = useRef(
        ({viewableItems}: {viewableItems: ViewToken[]}) => {
        if (viewableItems.length > 0) {
            setActiveIndex(viewableItems[0].index || 0);
        }
        },
    ).current;
    
  return (
    <View className='bg-[#141414] rounded-[20px]  p-5'>
        <Typography color={Colors.white.medium} size={18} weight='500'>{call_request || 'No request message'}</Typography>
        <View className='flex-row items-center my-5'>
            {/* <Image source={featuredImage} className='w-6 h-6 rounded-full mr-3'/> */}
            {/* <Typography color={Colors.white.medium} size={18} weight='500'>{userName||'My request'}</Typography> */}
        </View>
        {/* <View className='justify-center items-center w-full my-6 rounded-2xl overflow-hidden'>
            <FlatList ref={flatListRef} horizontal pagingEnabled
                data={pImages}
                keyExtractor={(item, index) => index.toString()}
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{viewAreaCoveragePercentThreshold: 50}}
                renderItem={({item, index}) => (
                    <Pressable onPress={onImageClick}>
                        <Image source={item} resizeMode='cover' style={{ width: width, height: 200}}/>
                    </Pressable>
                )}
            />
            <View className='w-[39px] h-[28px] bg-[#0E0E0E33] absolute bottom-1 flex justify-center items-center left-2'>
                <Typography>{activeIndex+1}/{pImages.length}</Typography>
            </View>
        </View> */}

        {/* <View className='flex-row justify-between items-center'>
            <Octicons onPress={setToggleView} name="chevron-up" size={24} color={Colors.gray.medium} />
            <View className="flex-row items-center">
            {pImages.map((_, index) => {
                const isActive = index === activeIndex;
                return (
                <View key={index} className={`h-1.5 rounded-full mr-2`} style={{width: isActive ? 12 : 6, backgroundColor: isActive ? '#ffffff' : '#454545',}}/>
                );
            })}
            </View>
            <View/>
        </View> */}
        <TouchableOpacity onPress={setToggleView}>
            <Octicons name="chevron-up" size={24} color={Colors.gray.medium} />
        </TouchableOpacity>
    </View>
  )
}

export default VendorCallPDetails