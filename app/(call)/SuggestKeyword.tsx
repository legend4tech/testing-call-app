import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import KeywordCatBottomSheet from '@/components/bottomsheet/KeywordCatBottomSheet'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import FeedBackModal from '@/components/modals/FeedBackModal'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import useStoreCategories from '@/hooks/store/useStoreCategories'
import { router } from 'expo-router'
import React, { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, TextInput, TouchableWithoutFeedback, View } from 'react-native'
import ThankYou from '../../assets/svgs/thank you.svg'

const suggestedKeywords = [
    {id: 1, value: 'Vehicles'},
    {id: 2, value: 'Property'},
    {id: 3, value: 'Phones & Tablet'},
    {id: 4, value: 'Electronics'},
    {id: 5, value: 'Home Appliances'},
    {id: 6, value: 'Health & Beauty'},
]

const SuggestKeyword = () => {
    const {control} = useForm()
    const {StoresCategory,isFetching,}=useStoreCategories()
    const [showCategory, setShowCategory] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<any>(null)
    const textInputRef = useRef<TextInput>(null);
    const [showFeedback, setShowFeedback] = useState(false)
    const [desc, setDesc] = useState('');
console.log("StoresCategory",StoresCategory?.data)
    const goBack = () => router.back()

    const handleViewPress = () => {
        textInputRef.current?.focus();
    };

    const handleOutsidePress = () => {
        textInputRef.current?.blur();
        Keyboard.dismiss();
    };

    const handleSubmit = () => {
        setShowFeedback(true)
        const timout = setTimeout(()=>{
            setShowFeedback(false)
            router.back()
        },1000);

        return ()=>clearTimeout(timout)
    }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <TouchableWithoutFeedback onPress={handleOutsidePress}>
            <Wrapper paddingH={12}>
                <View className="h-full w-full py-[10px] flex-1 bg-primary">
                    <View className='flex-row justify-between items-center'>
                        <View className='flex-row gap-x-3 items-center'>
                        <BackButton handlePress={goBack} otherStyles="width: 10%" />
                        <Typography size={20} weight='700' color={Colors.white.dark}>Suggest keyword</Typography>
                        </View>
                        {/* <CloseIcon width={24} height={23} stroke={Colors.white.mediumLight} onPress={goBack}/> */}
                    </View>

                    <FormField
                        control={control}
                        name="keyword"
                        placeholder="e.g Furniture"
                        label="Enter keyword"
                        keyboardType="default"
                        viewStyle={{ marginTop: 20 }}
                    />
                    
                    <ClickDropdownSheet mgTop={20} textColor={Colors.gray.medium2} title='Keyword category' selectedVal={selectedCategory?.name || "Select keyword category"} onClick={()=>setShowCategory(true)} bgColor={Colors.background.modal} placeholder="Select keyword category"/>

                    <View className='mt-5'>
                        <Typography size={16} weight="500" color={Colors.gray.medium2} style={{ marginBottom: 8 }}>Description</Typography>
                        <Pressable onPress={handleViewPress} className='h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-black-800'>
                            <TextInput
                                ref={textInputRef}
                                className="text-white w-full bg-transparent text-base font-semibold text-[16px] h-full"
                                placeholder="e.g  Find stylish and functional furniture for every room, from living rooms and bedrooms to kitchens and workspaces."
                                placeholderTextColor='rgba(236, 236, 236, .2)'
                                selectionColor="#ffffff"
                                value={desc}
                                onChangeText={setDesc}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                style={{
                                minHeight: 100,
                                maxHeight: 100,
                                }}
                            />
                        </Pressable>
                    </View>
                <FeedBackModal visible={showFeedback} onClose={()=>setShowFeedback(false)} title='Suggestion submitted' description='Your suggestions help us improve your experience on KudiCall!' Icon={ThankYou}/>
                </View>
                
                <AppButton title={'Submit my suggestion'} disabled={!desc} handlePress={handleSubmit}/>
                <KeywordCatBottomSheet 
                    snapPoints={["50%"]} 
                    title='Keyword category' 
                    visible={showCategory} 
                    data={StoresCategory?.data} 
                    onClose={() => setShowCategory(false)} 
                    selectedKeyword={selectedCategory} 
                    setSelectedKeyword={setSelectedCategory}
                />
            </Wrapper>
        </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  )
}

export default SuggestKeyword