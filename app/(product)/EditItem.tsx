import AboutExtraAndCompliment from '@/components/bottomsheet/AboutExtraAndCompliment'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import GradientBtn from '@/components/buttons/GradientBtn'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import BlockUserModal from '@/components/modals/BlockUserModal'
import AppPicker, { PickerOption } from '@/components/ui/AppPicker'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Image, KeyboardAvoidingView, Platform, ScrollView, TextInput, TouchableOpacity, View } from 'react-native'

const productStatus = [
  {
    label: "Available",
    value: "available"
  },
  {
    label: "Out of Stock",
    value: 'out_of_stock'
  }
]

const EditItem = () => {
    const goBack = () => setShowBackModal(true)
    const [showBackModal, setShowBackModal] = useState(false)
    const [desc, setDesc] = useState('');
    const [itemInfo, setItemInfo] = useState(false)
    const [selectGroup, setSelectGroup] = useState(false)
    const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(null);
    const MAX_CHAR_LIMIT = 100;

    const { control } = useForm();
      
  return (
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className='flex-row justify-between items-center mb-6'>
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Edit item</Typography>
                </View>
                <TouchableOpacity onPress={()=>router.push("/(product)/AboutItem")} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                    <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}}>
                <View className='h-[200px] w-full rounded-[20px] relative mb-4'>
                    <Image source={images.coverPhoto} className='w-full h-full rounded-[20px]'/>
                    <Image source={Icons.galleryAdd} className='h-10 w-10 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'/>
                </View>

                 <FormField control={control} name="item_name" placeholder="Beaf" label="Item name"/>

                  <View className="mt-5">
                    <Typography size={16} weight="500" color={Colors.gray.medium} style={{marginBottom: 8}}>Item description (Optional)</Typography>
                    <View className='h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-gray-100'>
                        <TextInput
                        className="text-white w-full bg-transparent text-base font-semibold text-[16px]"
                        placeholder="Grilled beef" placeholderTextColor={Colors.white.dark} selectionColor="#ffffff" value={desc} onChangeText={setDesc} multiline numberOfLines={4}
                        />
                    </View>
                    <Typography size={16} weight='500' style={{color: Colors.gray.medium}}>{desc.length}/{MAX_CHAR_LIMIT} characters</Typography>
                 </View>

                 <FormField control={control} name="item_price" surfixText={<Naira/>} placeholder="0" label="Item price" viewStyle={{ marginTop: 20 }} keyboardType="numeric"/>
                 <Typography size={16} color={Colors.gray.medium2} style={{marginTop: 4}} weight='500'>Enter 0 if item has no price</Typography>

                 <TouchableOpacity onPress={()=>setItemInfo(true)} className="flex-row items-center mt-6">
                    <Feather name="info" size={20} color={Colors.gray.medium} style={{transform: [{rotate: '180deg'}], marginRight: 8}}/>
                    <Typography size={16} weight="500" color={Colors.gray.medium}>Item group (Optional)</Typography>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>setSelectGroup(true)} className='flex-row justify-between items-center bg-[#141414] h-14 rounded-full px-5 mt-1'>
                    <Typography color={Colors.white.light} size={16} weight='500'>Protein</Typography>
                    <Feather name="chevron-down" size={24} color={Colors.gray.medium}/>
                </TouchableOpacity>

                <AppPicker placeholder="Product Status" label="Product Status" viewStyle={{marginTop: 20}} options={productStatus} selectedValue={selectedStatus} onValueChange={setSelectedStatus} />
                <FormField control={control} name="available_quantity" placeholder="0" label="Available quantity (Optional)" keyboardType="numeric" viewStyle={{ marginTop: 20 }}/>
            </ScrollView>
            </KeyboardAvoidingView>
            <GradientBtn title={'Update item'} handlePress={()=>router.push("/(product)/Items")}/>

            <AboutExtraAndCompliment onClose={()=>setItemInfo(false)} marginVertical={-30} visible={itemInfo} 
            title={'About Groups'} 
            subTitle='A group is a way to organize items; Proteins (Beef, Chicken), Vegetables (Tomatoes, Onions), Drinks (Coke, Yoghurt).' 
            subTitle2='Groups let you organize related items. A group named `Drinks` will have items such as Sprite, Ribena, Smirnoff, and Coke.' 
            subTitle3='You can assign one item to multiple groups if needed. For example, Smirnoff can be in both `Drinks` and `Alcoholic Drinks` groups' 
            subTitle4='Later, you’ll choose if the group is a complementary (free) or extra (paid) option in a product.' 
            image={images.kudifoodg1} imgHeight={255} height={695} imgWidth={233}
            actionsBtn={<View className='h-[76px] mb-6 px-3'>
                <AppButton isLoading={false} title="Create group" height={48}/>
            </View>}
            />

            <BlockUserModal visible={showBackModal} title='Unsaved changes' showClosBtn={true} 
                img={Icons.warning} onBlock={()=>setShowBackModal(false)} onClose={()=>{setShowBackModal(false); router.back()}}
                subTitle1='You’re about to leave without saving this item. If you exit now, your progress will be lost and the item won’t be saved.'
                subTitle2='Would you like to save before leaving?' leftBtnText='Discard and exit' rightBtnText='Save before leaving' variant={"primary"}/>
        </View>
    </Wrapper>
  )
}

export default EditItem