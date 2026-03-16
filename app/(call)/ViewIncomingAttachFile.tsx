import BackButton from '@/components/buttons/BackButton'
import CircularButtons from '@/components/buttons/CircularButtons'
import Typography from '@/components/formatting/Typography'
import CallIconSlim from '@/components/icons/CallIconSlim'
import EndCall from '@/components/icons/EndCall'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { MaterialIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useRef, useState } from 'react'
import { Dimensions, FlatList, Image, Pressable, View, ViewToken } from 'react-native'

const pImages = [
    images.elect, Icons.rice, images.egusi
]

const {width} = Dimensions.get("window")

const ViewIncomingAttachFile = () => {
    const goBack = () => router.back()
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);
    const [isSelected, setIsSelected] = useState(false);

    // useEffect(()=>{ 
    //     const testingTimeout = setTimeout(()=>{
    //         
    //     }, 2000);

    //     return ()=>clearTimeout(testingTimeout)
    // },[])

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
            <View className='flex-row justify-between items-center mb-6 px-4'>
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>{activeIndex+1}/{pImages.length}</Typography>
                </View>
            </View>

            <View style={{justifyContent: 'center', alignItems: 'center'}}>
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
            <Typography color={Colors.white.medium} size={18} weight='500' style={{paddingHorizontal: 16, marginTop: 8}}>I want a big bowl of egusi soup and grilled beef in Awka, I need it to come with very soft garri</Typography>
            <View className='flex-row items-center my-5 px-4'>
                <Image source={images.elect} className='w-6 h-6 rounded-full mr-3'/>
                <Typography color={Colors.white.medium} size={18} weight='500'>{"Sunday David U."}</Typography>
            </View>
        </View>
        <View className='flex-row items-center mt-11 w-full px-4'>
            <Pressable onPress={() => setIsSelected(!isSelected)} className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#ECECEC]'}`}  >
                {isSelected && <MaterialIcons name="done" size={16} color="white" />}
            </Pressable>
            <Typography size={16} weight='500' color={Colors.white.light} style={{flex: 1}}>By accepting you agree that you can provide the requested product or service</Typography>
        </View>
        <View className='flex-row justify-center items-center gap-5 pt-5'>
          <CircularButtons onPress={()=>router.push("/(call)/CancelRequest")} icon={<EndCall color='#fff'/>} colors={["#B4231888","#B4231833"]}/>
          <CircularButtons onPress={()=>{}} icon={<CallIconSlim/>}/>
        </View>
    </Wrapper>
  )
}

export default ViewIncomingAttachFile