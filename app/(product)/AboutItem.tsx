import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import images from '@/constants/images'
import { router } from 'expo-router'
import React from 'react'
import { Image, View } from 'react-native'

const listText = [
    {
        label: "When creating an item, you’ll:",
        items:["Give it a name", "Set a price (enter 0 if it’s free or unfixed price)", 
            "Mark it as available or out of stock", 
            "Assign it to a group (e.g. Size, Drink, Colour, Protein)", 
            "Add an image"
        ]
    },
    {
        label: "When setting up a product:",
        items:["Items in groups added under Extras will show their prices", "Items in groups added under Complementary will hide their prices (but still apply)"]
    },
]

const AboutItem = () => {
    const goBack = () => router.back()
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className="flex-row items-center">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>About item</Typography>
            </View>

            <View className='flex-row justify-center items-center my-5'>
                <Image source={images.aboutExtra} className='h-[151px] w-[150.2px]'/>
            </View>

            <Typography weight='500' size={16} color={Colors.white.light}>An item is a single option a customer can select — like Small, Coke, Red, or Beef.</Typography>

            <View className='mt-5'>
                {listText.map((val, i) => (
                    <View key={i} className='mb-5'>
                        <Typography weight='500' size={16} color={Colors.white.light}>{val.label}</Typography>
                        {val.items.map((list, i) => (
                            <View key={i} className='flex-row items-start'>
                                <Typography weight='500' size={16} color={Colors.white.light}>•</Typography>
                                <Typography weight='500' size={16} color={Colors.white.light} style={{marginLeft: 12}}>{list}</Typography>
                            </View>
                        ))}
                    </View>
                ))}
            </View>
            
            <Typography weight='500' size={16} color={Colors.white.light}>So go ahead and create an item now — you’ll control how it shows later in your product setup.</Typography>
        </View>
    </Wrapper>
  )
}

export default AboutItem