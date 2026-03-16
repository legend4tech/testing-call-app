import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { router } from 'expo-router'
import React, { useRef, useState } from 'react'
import { Dimensions, FlatList, Image, View, ViewToken } from 'react-native'

const pImages = [
    images.abacha, Icons.rice, images.egusi
]

const {width} = Dimensions.get("window")

const EditPImagePreview = () => {
    const goBack = () => router.back()
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const onViewableItemsChanged = useRef(
        ({viewableItems}: {viewableItems: ViewToken[]}) => {
        if (viewableItems.length > 0) {
            setActiveIndex(viewableItems[0].index || 0);
        }
        },
    ).current;

  return (
    <Wrapper paddingH={0}>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Image {activeIndex+1}/{pImages.length}</Typography>
            </View>

            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                <FlatList ref={flatListRef} horizontal pagingEnabled
                    data={pImages}
                    keyExtractor={(item, index) => index.toString()}
                    showsHorizontalScrollIndicator={false}
                    onViewableItemsChanged={onViewableItemsChanged}
                    viewabilityConfig={{viewAreaCoveragePercentThreshold: 50}}
                    renderItem={({item, index}) => (
                    <Image source={item} style={{ width: width * 1, height: pImages[index]?.height || width * 1, alignSelf: 'center', }} />
                    )}
                />
            </View>
        </View>
    </Wrapper>
  )
}

export default EditPImagePreview