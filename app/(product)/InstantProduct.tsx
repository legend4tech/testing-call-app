/* eslint-disable no-unused-expressions */
import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import SendProductSheet from '@/components/bottomsheet/SendProductSheet'
import AppButton from '@/components/buttons/AppButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import SendProductToBuyerModal from '@/components/modals/SendProductToBuyerModal'
import AppPicker, { PickerOption } from '@/components/ui/AppPicker'
import GradientText from '@/components/ui/GradientText'
import TextDescription from '@/components/ui/TextDescription'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import images from '@/constants/images'
import { useCall } from '@/contexts/CallContext'
import EventBus from '@/helpers/utils/eventBus'
import { sendInstantProductChat } from '@/helpers/utils/chatApi'
import { sendSharedProductMessage } from '@/helpers/utils/productMessageSender'
import showToast from '@/helpers/utils/showToast'
import { productStatus } from '@/data/dummyData'
import { pickBannerImage } from '@/hooks/useImage'
import { Entypo, FontAwesome6, Ionicons, MaterialIcons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import * as ImagePicker from 'expo-image-picker'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { useForm } from 'react-hook-form'
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { categoryType } from './AddProduct'

const dummyParticipant = [
    { id: 1, name: "Stephanie Sunday", pics: images.avatar },
    { id: 2, name: "Oma's Kitchen", pics: images.avatar1 },
    { id: 3, name: "Peace transit", pics: images.avatar2 },
    { id: 4, name: "Destiny Chukwu", pics: images.avatar3 },
    { id: 5, name: "Mavis Kitchen", pics: images.avatar4 },
    { id: 6, name: "David Sunday", pics: images.avatar5 },
]

const InstantProduct = () => {
    const {callDuration}=useCall()
    const goBack = () => router.back()
    const [descError, setDescError] = useState<string | null>(null);
    const [showDetails, setShowDetails] = useState(false);
    const [isDeleteImage, setIsDeleteImage] = useState(false)
    const [selectedImg, setSelectedImg] = useState("")
    const [isSelected, setIsSelected] = useState(false);
    const [sendProductShow, setSendProductShow] = useState(false);
    const [categoryDropDown, shoowCategoryDropDown] = useState(false)
    const [showAdditionalItemModal, setShowAdditionalItemModal] = useState(false)
    const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(null);
    const [category, setCategory] = useState<categoryType>({ name: "Select category", id: "" })
    const [productImgs, setProductImgs] = useState<ImagePicker.ImagePickerAsset[]>([]);
    const { title, source, conversationId, recipientId, storeId } = useLocalSearchParams<{
      title?: string
      source?: string
      conversationId?: string
      recipientId?: string
      storeId?: string
    }>()
    const { storeInfo, userInfo } = useSelector((state: RootState) => state.user)
    const [isSendProductModalVisible, setIsSendProductModalVisible] = useState(false);
    const [fullReview, setFullReview] = useState(false);


    const { control, watch } = useForm()
    const productName = watch("product_name")
    const productPrice = watch("product_price")
    const productDesc = watch("prod_description")
    // const handleDescChange = (text: string) => {
    //     if (text.length <= MAX_CHAR_LIMIT) {
    //         setDesc(text);
    //         setDescError(null);
    //     } else {
    //         setDescError(`You can't type more than ${MAX_CHAR_LIMIT} characters.`);

    //     }
    // };
    const userPayload = {
        // complentary_groups: complementary_items,
        product_name: productName,
        category_id: category.id,
        price: Number(productPrice),
        description: productDesc,
        status: selectedStatus?.value,
    };
    const selectImages = async () => {
        const result = await pickBannerImage();
        if (result && !result.canceled && result.assets?.length > 0) {
            setProductImgs((prev) => [...prev, result.assets[0]]);
        }
    };

    const handleSelectImage = (img: string) => {
        setIsDeleteImage(true);
        setSelectedImg(img)
    }

    const handlePreview = function () {
        router.push({
            pathname: "/(product)/ProductPreview",
            params: { product: JSON.stringify({ userPayload, productImgs }), source: "onCall" },
        });
    }

    const [isSending, setIsSending] = useState(false)

    const handleSendToBuyerChat = async () => {
        const convId = Array.isArray(conversationId) ? conversationId[0] : conversationId
        const recId = Array.isArray(recipientId) ? recipientId[0] : recipientId
        const storeIdStr = Array.isArray(storeId) ? storeId[0] : storeId

        if (!convId && !recId && !storeIdStr) {
            showToast('error', 'Unable to send: chat context is missing.')
            return
        }
        if (!productName || !productPrice || Number(productPrice) <= 0) {
            showToast('error', 'Product name and price are required.')
            return
        }

        setIsSending(true)
        try {
            // Step 1: Create the instant product via API
            const response = await sendInstantProductChat({
                ...(convId && { conversation_id: convId }),
                ...(recId && { recipient_id: recId }),
                ...(storeIdStr && { store_id: storeIdStr }),
                product_name: productName,
                price: Number(productPrice),
                ...(productDesc && { product_description: productDesc }),
                ...(category?.name && category.name !== 'Select category' && { category_name: category.name }),
                save_to_db: isSelected && !!storeInfo?.id,
            })

            const instantProduct = (response as any)?.instant_product ?? (response as any);

            // Step 2: Send as a custom product message using existing chat flow
            await sendSharedProductMessage({
                conversationId: convId || (instantProduct?.conversation_id) || undefined,
                recipientId: recId || undefined,
                storeId: storeIdStr || undefined,
                product: {
                    id: instantProduct?.id || instantProduct?.saved_product_id,
                    product_name: instantProduct?.product_name || productName,
                    price: String(instantProduct?.price || productPrice),
                    product_description: instantProduct?.product_description || productDesc || null,
                    category_name: instantProduct?.category_name || (category?.name !== 'Select category' ? category?.name : null),
                    image_url: instantProduct?.image_url || null,
                    quantity: 1,
                },
                senderId: userInfo?.id || '',
                senderName: userInfo?.first_name
                    ? `${userInfo.first_name} ${userInfo.last_name ?? ''}`.trim()
                    : 'You',
            })

            showToast('success', 'Product sent successfully!')
            router.back()
        } catch (err: any) {
            showToast('error', err?.message || 'Failed to send product.')
        } finally {
            setIsSending(false)
        }
    }

    const disable = !productName || !productPrice || Number(productPrice) <= 0
    return (
        <Wrapper paddingH={source === "onCall" ? 0 : 16}  useBottomSafeArea={!source}>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                {/* <ImageBackground source={source === 'onCall' ? require("../../assets/images/call bg.png") : ""} className="h-full w-full" style={{ flex: 1 }} > */}


                        {/* {source !== "chat" && <View className='mt-16'><ActiveCallCard onCall={true} goBack={goBack} shopName={'Oma’s kitchen'} timer={timer(callDuration || 0)} /></View>} */}
                        <View className="h-full w-full py-[10px] flex-1 bg-primary" style={{ borderTopLeftRadius: source === 'onCall' ? 20 : 0, borderTopRightRadius: source === 'onCall' ? 20 : 0, paddingHorizontal: source === 'onCall' ? 10 : 0 }}>
                        <TopHeader title={Array.isArray(title) ? title[0] : title ?? "Instant product"} otherStyle={{ paddingHorizontal: 0, paddingBottom: 12 }} />

                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
                            <FormField rules={{ required: 'product name is required' }} control={control} name="product_name" placeholder="Enter product name" label="Product name" viewStyle={{ marginTop: 26 }} />
                            <FormField rules={{ required: 'product price"is required' }} control={control} name="product_price" surfixText={source !== "chat" && <Naira strokeWidth={1.5} color={Colors.gray.medium} height={13.33} width={13.33} />} prefixText={source === "chat" && <Naira color='#8F8F8F' />} placeholder="Enter product price" label="Product price" viewStyle={{ marginTop: 20 }} keyboardType="numeric" />

                            <View className="mt-5">
                                {/* <Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginBottom: 8 }}>Product description (Optional)</Typography> */}
                                {/* <View className='h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-gray-100'> */}
                                {/* <TextInput
                                        className="text-white w-full bg-transparent text-base font-semibold text-[16px]"
                                        placeholder="Product description" placeholderTextColor={Colors.white.dark} selectionColor="#ffffff" value={desc} onChangeText={handleDescChange} multiline numberOfLines={4} /> */}
                                <TextDescription control={control} title='Product description (optional)' editable={true} name="prod_description" maxChar={250} />
                                {/* </View> */}
                                {/* <Typography size={16} weight='500' style={{ color: Colors.gray.medium }}>{MAX_CHAR_LIMIT} characters</Typography> */}
                            </View>

                            <Pressable onPress={() => setShowDetails(!showDetails)} className='flex-row justify-between items-center mt-8'>
                                <Typography size={16} weight='500' style={{ color: Colors.white.light }}>More details (Optional)</Typography>
                                <Entypo name={showDetails ? "chevron-small-up" : "chevron-small-down"} size={24} color={Colors.white.light} />
                            </Pressable>

                            {showDetails && <View>
                                <View>
                                    <Typography size={16} weight="500" color={Colors.gray.medium} style={{ marginTop: 20 }}>Image (Optional)</Typography>
                                    <View className="flex-row items-center">
                                        <Pressable onPress={selectImages} className="h-20 w-20 border-dotted border-gray-400 border rounded-xl my-2 flex-row justify-center items-center">
                                            <Image source={Icons.image} className="w-5 h-5" />
                                        </Pressable>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                            <View className="flex-row items-center">
                                                {productImgs.map((img, index) => (
                                                    <Pressable key={index} className="relative">
                                                        <Image
                                                            source={{ uri: img.uri }}
                                                            style={{ width: 80, height: 80, borderRadius: 10, margin: 5 }}
                                                            resizeMode="cover"
                                                        />
                                                        <Pressable onPress={() => handleSelectImage(img.uri)} style={{ position: "absolute", right: 8, top: 8 }} className="h-4 w-4 bg-[#6A6A6A] rounded-full flex-row justify-center items-center">
                                                            <Ionicons name="close-sharp" size={14} color="white" />
                                                        </Pressable>
                                                    </Pressable>
                                                ))}
                                            </View>
                                        </ScrollView>
                                    </View>
                                    <Typography size={14} weight="400" color={Colors.gray.medium}>The first picture is the main product image. Drag to reorder.</Typography>
                                    <Typography size={12} weight="600" color={'#DC6803'} style={{ marginTop: 6, marginBottom: 5 }}>Png, Jpg format <Text>•</Text> Max. 5MB</Typography>
                                </View>
                                <ClickDropdownSheet onClick={() => shoowCategoryDropDown(true)} mgTop={20} bgColor={Colors.black.medium} title="Product category (Optional)" selectedVal={category.name} />
                                <AppPicker placeholder="Product Status" label="Product Status" viewStyle={{ marginTop: 20 }} options={productStatus} selectedValue={selectedStatus} onValueChange={setSelectedStatus} />
                            </View>}
                        </ScrollView>

                    </View>



                    <SendProductSheet participant={dummyParticipant} title='Who are you sending to?' rightText='Send to buyer' visible={sendProductShow} onClose={() => setSendProductShow(false)} />
                    <SendProductToBuyerModal visible={isSendProductModalVisible} onClose={() => setIsSendProductModalVisible(false)} title='Review cart' isFullReview={fullReview} onReviewCart={() => { setIsSendProductModalVisible(false); router.push("/(chats)/IncomingOrder") }} content='You received a cart from Stephanie Sunday. Review their cart, confirm the availability of the items and send back to them so they can pay and complete the order' />
                    {/* <AdditionalItemModal visible={showAdditionalItemModal} onClose={()=>setShowAdditionalItemModal(false)}/> */}
                {/* </ImageBackground> */}
                <View className=' relative pb-4 pt-2'>
                    <BlurView
                        intensity={70} 
                        tint="dark" 
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(14, 14, 14, 0.01)', 
                        }}
                    />

                    <View className='flex-row justify-between items-center px-4'>
                        <TouchableOpacity onPress={() => setShowAdditionalItemModal(true)} className="flex-row items-center mb-3 mt-2">
                            <FontAwesome6 name="add" size={20} color="#006C60" />
                            <GradientText text='Additional items' size={14} weight='500' containerStyle={{ marginLeft: 8 }} />
                            {/* <Typography weight="500" size={14} color="#006C60" style={{ marginLeft: 8 }}>Additional items</Typography> */}
                        </TouchableOpacity>

                        <View className='flex-row items-center'>
                            <Pressable disabled={false} onPress={() => setIsSelected(!isSelected)} className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSelected ? 'bg-[#0B5297]' : 'border border-[#ECECEC]'}`}  >
                                {isSelected && <MaterialIcons name="done" size={16} color="white" />}
                            </Pressable>
                            <Typography size={16} weight='500' color={Colors.white.light}>Save to store</Typography>
                        </View>
                    </View>
                    <View className='h-[76px] flex-row justify-between items-center px-3 ' >
                        <AppButton variant='secondary' disabled={disable} title="See preview" height={56} style={{ width: '49%' }} handlePress={handlePreview} />
                        <AppButton isLoading={isSending} disabled={disable} handlePress={() => { source === "chat" ? handleSendToBuyerChat() : setSendProductShow(true) }} title="Send to buyer" style={{ width: '49%' }} height={56} />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Wrapper>
    )
}
export default InstantProduct