
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
// import FastImage from '@d11/react-native-fast-image';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, FlatList, Image, Pressable, SafeAreaView, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, interpolateColor, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Close from "../../assets/svgs/close-circle.svg";
import Group from "../../assets/svgs/Group (1).svg";
import Logo from "../../assets/svgs/kudilogo.svg";
import Order from "../../assets/svgs/moneyFire.svg";
import Share from "../../assets/svgs/share.svg";
import Star from "../../assets/svgs/star.svg";
import Strike from "../../assets/svgs/strike.svg";
import Badge from "../../assets/svgs/summary-icons (1).svg";
import Summary from "../../assets/svgs/summary.svg";
import AppButton from '../buttons/AppButton';



const { width, height } = Dimensions.get('window');


const DUMMY_STORIES = [
    { id: '1', subTitle: "May 09 - May 15", Ordersreceived: "40", Ordersbooked: "4", Referrals: "10", desc: "It looks like you had a good week with 40 orders received! Keep using KudiCall for more business benefits and rewards.", Badgeunlocked: "0", Pointearned: "2", Strikes: "0", content: 'YOUR WEEKLY RECAP', },
    { id: '2', content: 'YOUR MOST SOLD ITEMS...', image:"https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756480847/items_axutin.png", subTitle: "Your customers couldn’t get enough of these items from your store!", },
    { id: '3', content: 'YOUR RECURRING PURCHASES', image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1756481525/products_new_jfevop.png", desc: "We've added a new product you might like!", subTitle: "These items had you coming back for more", },
    { id: '4', content: 'MOST VISITED STORES', stores: [{ name: "Oma’s stores", location: "Awka", image: require("../../assets/images/st.png") }, { name: "UC Shoes", location: "Lagos", image: require("../../assets/images/st.png") }, { name: "Beauty Palace", location: "Abuja", image: require("../../assets/images/st.png") }], subTitle: "Stores that had you hooked!", desc: "Don't miss our limited-time flash sale.", },
    { id: '5', content: 'BADGES UNLOCKED', subTitle: "You were a star at smashing goals!", desc: "Don't miss our limited-time flash sale.", },
];

const STORY_DURATION = 5000;

const AnimatedProgressBar = ({ isActive, onFinish }: any) => {
    const animatedWidth = useSharedValue(0);

    useEffect(() => {
        if (isActive) {
            animatedWidth.value = withTiming(width / DUMMY_STORIES.length, {
                duration: STORY_DURATION,
                easing: Easing.linear,
            }, (isFinished) => {
                'worklet';
                if (isFinished) {
                    runOnJS(onFinish)();
                }
            });
        } else {
            animatedWidth.value = 0;
        }
    }, [isActive]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            width: animatedWidth.value,
        };
    });

    return (
        <View style={styles.progressBarBackground}>
            <Animated.View style={[styles.progressBarFill, animatedStyle]} />
        </View>
    );
};

interface WeeklyRecapProps {
    onClose: () => void;
}
   interface StoreItemProps {
        item: { name: string; location: string; image: any };
        isActive: boolean;
        onPress: () => void;
    }
const WeeklyRecap = ({ onClose }: WeeklyRecapProps) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList | null>(null);
    const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
    const handleNextStory = () => {
        if (activeIndex < DUMMY_STORIES.length - 1) {
            const nextIndex = activeIndex + 1;
            setActiveIndex(nextIndex);
            if (flatListRef.current) {
                flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
            }
        } else {
            onClose();
        }
    };

    const handlePrevStory = () => {
        if (activeIndex > 0) {
            const prevIndex = activeIndex - 1;
            setActiveIndex(prevIndex);
            if (flatListRef.current) {
                flatListRef.current.scrollToIndex({ index: prevIndex, animated: true });
            }
        }
    };

    const handlePress = (e: any) => {
        const pressX = e.nativeEvent.locationX;
        if (pressX < width / 2) {
            handlePrevStory();
        } else {
            handleNextStory();
        }
    };


const translateY = useSharedValue(0);

const panGesture = Gesture.Pan()
  .onUpdate((event) => {
    translateY.value = event.translationY;
  })
  .onEnd((event) => {
    if (event.translationY > 120) { 
      runOnJS(onClose)();
    } else {
      translateY.value = withSpring(0);
    }
  });

 const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateY: translateY.value }],
  opacity: 1 - Math.min(translateY.value / 300, 0.5), 
}));


    const StoreItem: React.FC<StoreItemProps> = ({ item, isActive, onPress }) => {
        const animatedState = useSharedValue(0);


        React.useEffect(() => {
            animatedState.value = withTiming(isActive ? 1 : 0, { duration: 150 });
        }, [isActive]);

        const animatedStyle = useAnimatedStyle(() => {
            const backgroundColor = interpolateColor(
                animatedState.value,
                [0, 1],
                ['#141414', '#333333']
            );

            return {
                backgroundColor: backgroundColor,
                transform: [{ scale: withSpring(animatedState.value === 1 ? 1.05 : 1) }],
            };
        });

        return (
            <Pressable onPress={onPress}>
                <Animated.View style={[animatedStyle, { padding: 10, borderRadius: 8 }]}>
                    <View className='flex-row gap-x-4 items-center'>
                        <Image source={item?.image} style={{width:40,height:40}} resizeMode="contain" />
                        <View>
                            <Typography size={15} weight='700'>{item.name}</Typography>
                            <Typography color={Colors.white.medium2}>{item.location}</Typography>
                        </View>
                    </View>
                </Animated.View>
            </Pressable>
        );
    };


    const renderItem = ({ item }: any) => {

        return (
            <View style={[styles.storyItemContainer]}>
                <Pressable style={styles.fullScreenPressable} onPress={handlePress}>
                 
                    <View style={styles.textContainer}>
                        <Typography weight="700" color={item.content === "YOUR WEEKLY RECAP" ? '#DC6803' : "#fff"} size={24}>
                            {item.content}
                        </Typography>

                        <Typography color={Colors.white.medium2} style={{marginBottom:19}} weight="600" size={16}>{item?.subTitle}</Typography>
                        {item.image && <Image source={{uri:item.image}} className='mt-9' resizeMode="contain" style={{ width: "100%",height:"68%" }} />}
                        {item.stores && <View className='bg-[#141414] mt-9 p-6 rounded-lg'>


                            {item.stores.map((store: any, i: number) => {
                                // We'll use a unique ID to identify the selected store.
                                const storeId = `${item.id}-${i}`;
                                return (
                                    <StoreItem
                                        key={i}
                                        item={store}
                                        isActive={storeId === activeStoreId} // Check if this item is the active one
                                        onPress={() => setActiveStoreId(storeId)} // Set this item as the active one when pressed
                                    />
                                );
                            })}

                        </View>}
                        {item.Ordersreceived && <View className='flex-row justify-between mt-8 flex-wrap'>
                            <View style={styles.card}>
                                {item.Ordersreceived && <Order width={70} />}
                                {item.Ordersreceived && (<Typography size={29} weight='700' style={{ marginTop: 12 }} >{item.Ordersreceived}</Typography>)}
                                {item.Ordersreceived && (<Typography size={16} weight='500' color={Colors.white.medium2} >orders Received</Typography>)}
                            </View>
                            <View style={styles.card}>
                                {item.Ordersbooked && <Summary width={70} />}
                                {item.Ordersbooked && (<Typography size={29} style={{ marginTop: 12 }} weight='700'>{item.Ordersbooked}</Typography>)}
                                {item.Ordersbooked && (<Typography size={16} weight='500' color={Colors.white.medium2} >orders Booked</Typography>)}
                            </View>
                            <View style={styles.card}>
                                {item.Referrals && <Group width={70} />}
                                {item.Referrals && (<Typography size={29} style={{ marginTop: 12 }} weight='700'>{item.Referrals}</Typography>)}
                                {item.Referrals && (<Typography size={16} weight='500' color={Colors.white.medium2} >Referrals</Typography>)}
                            </View>
                            <View style={styles.card}>
                                {item.Badgeunlocked && <Badge width={70} />}
                                {item.Badgeunlocked && (<Typography size={29} style={{ marginTop: 12 }} weight='700'>{item.Badgeunlocked}</Typography>)}
                                {item.Badgeunlocked && (<Typography size={16} weight='500' color={Colors.white.medium2} >Badge unlock</Typography>)}
                            </View>
                            <View style={styles.card}>
                                {item.Pointearned && <Star width={70} />}
                                {item.Pointearned && (<Typography size={29} style={{ marginTop: 12 }} weight='700'>{item.Pointearned}</Typography>)}
                                {item.Pointearned && (<Typography size={16} weight='500' color={Colors.white.medium2} >Points earned</Typography>)}
                            </View>
                            <View style={styles.card}>
                                {item.Strikes && <Strike width={70} />}
                                {item.Strikes && (<Typography size={29} style={{ marginTop: 12 }} weight='700'>{item.Strikes}</Typography>)}
                                {item.Strikes && (<Typography size={16} weight='500' color={Colors.white.medium2} >Strikes</Typography>)}
                            </View>

                        </View>}

                    </View>
                </Pressable>
            </View>

        );
    };

    return (
          <GestureDetector gesture={panGesture}>
         <Animated.View  style={[
        {
          flex: 1,
          position: 'absolute',  
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: Colors.primary.main,
        },
        animatedStyle
      ]}>

        
        <SafeAreaView style={styles.headerContainer} >
            <View style={styles.container}>
                <View style={styles.progressBarsContainer}>
                    {DUMMY_STORIES.map((_, index) => (
                        <AnimatedProgressBar
                            key={index}
                            isActive={index === activeIndex}
                            onFinish={handleNextStory}
                        />
                    ))}
                </View>
                <View style={styles.topControls}>
                    <Pressable onPress={onClose}>
                        <Logo />
                    </Pressable>
                    <Pressable onPress={onClose}>
                        <Close />
                    </Pressable>
                </View>

                <FlatList
                    ref={flatListRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    data={DUMMY_STORIES}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    onMomentumScrollEnd={(event) => {
                        const newIndex = Math.round(event.nativeEvent.contentOffset.x / width);
                        setActiveIndex(newIndex);
                    }}
                />

            </View>
            <View className='absolute bottom-16 right-5 left-5'>
                <AppButton title={<View className='flex-row items-center gap-x-2'><Typography size={18} color='#fff'>Share </Typography><Share /></View>} />
            </View>
            
        </SafeAreaView>
         </Animated.View>
           </GestureDetector>
    );
};

export default WeeklyRecap;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.primary.main
    },
    headerContainer: {
        flex: 1,
        backgroundColor: Colors.primary.main
    },

    progressBarsContainer: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginTop: 10,
        backgroundColor: Colors.primary.main
    },
    progressBarBackground: {
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderRadius: 2,
        flex: 1,
        marginHorizontal: 2,
    },
    progressBarFill: {
        height: 4,
        backgroundColor: Colors.white.light,
        borderRadius: 2,
    },
    storyItemContainer: {
        width,
        height,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullScreenPressable: {
        width: '100%',
        height: '100%',
        padding: 20,


    },
    card: {

        width: '48%',
        backgroundColor: '#141414',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',

        marginBottom: 16,
    },
    textContainer: {
        position: "relative",

    },
    gradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 150,
    },
});
