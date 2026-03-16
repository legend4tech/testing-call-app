import AboutExtraAndCompliment from '@/components/bottomsheet/AboutExtraAndCompliment';
import ExtraAndComplementaryProductStore from '@/components/bottomsheet/ExtraAndComplementaryProductStore';
import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import GradientBtn from '@/components/buttons/GradientBtn';
import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import BlockUserModal from '@/components/modals/BlockUserModal';
import AppPicker, { PickerOption } from '@/components/ui/AppPicker';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import images from '@/constants/images';
import { listText } from '@/data/dummyData';
import { useStore } from '@/hooks/store/useStore';
import { bannerImage } from '@/hooks/useImage';
import { setState } from '@/redux/reducers/userSlice';
import { RootState } from '@/redux/store';
import { uploadBannerImage } from '@/services/storeServices';
import { Feather } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { categoryType } from './AddProduct';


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



const AddItem = () => {
        const [showBackModal, setShowBackModal] = useState(false)
        const {newItemUnsavedChnages} =useSelector((state:RootState)=>state.user)
        const [desc, setDesc] = useState(newItemUnsavedChnages?.description?newItemUnsavedChnages?.description:'');
        const [loading,setLoading]=useState(false)
        const [itemInfo, setItemInfo] = useState(false)
        const [visible,setVisible]=useState(false)
        const dispatch =useDispatch()
        const [imageId, setImageId] = useState<string>()
        const [selectGroup, setSelectGroup] = useState(false)
        const [productImgs, setProductImgs] = useState<ImagePicker.ImagePickerAsset>();
        const [selectedStatus, setSelectedStatus] = useState<PickerOption | null>(newItemUnsavedChnages?.status?newItemUnsavedChnages.status:  null);
         const [selectedGroups, setSelectedGroups] = useState<categoryType[]>(newItemUnsavedChnages?.groupSelected? [newItemUnsavedChnages?.groupSelected]:[]);
         const {createStoreItem,isCreatingItem}=useStore()
        const MAX_CHAR_LIMIT = 100;
    const {storeGroups}=useStore()
    
        const { control ,watch,handleSubmit} = useForm({defaultValues:{item_price:newItemUnsavedChnages?.price?newItemUnsavedChnages?.price:"",item_name:newItemUnsavedChnages?.name?newItemUnsavedChnages?.name:""}});
        const itemPrice = watch("item_price")
        const itemName = watch("item_name")
const disable = !desc || !itemPrice || !itemName

          const selectImages = async () => {
              try {
                  const result = await bannerImage();
                  setLoading(true)
               
                    if (result && !result.canceled) {
                      setProductImgs(result.assets[0]); 
                      const asset = result.assets[0];
                  const compressedImage = await ImageManipulator.manipulateAsync(
                         asset.uri,
                         [{ resize: { width: 800 } }],  
                         { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
                       );
                      const data = await uploadBannerImage(compressedImage);
                      setImageId(data)
                     

                    }
                } catch (error) {
                    
                }finally{
                    setLoading(false)
                }
              };
              const handleGoBack = function(){
                if(desc||itemName||itemPrice||selectedStatus){
                 setShowBackModal(true)   
                }else{
                    router.back()
                }
              }
              const handleDiscard=function(){
                dispatch(setState({key:"newItemUnsavedChnages",value:null}))
                router.back()
              }
         
            const handleDescChange = function(text:string){
dispatch(setState({key:"newItemUnsavedChnages",value:{...newItemUnsavedChnages,description:text}}))
setDesc(text)
            }
            const handleSave = function(){
                setShowBackModal(false)
                router.back()
            }
            
const onSubmit = function(){
    const data ={name:itemName,price:Number(itemPrice),description:desc,image_id:imageId}
    createStoreItem(data)

}
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

 
    <Wrapper>
        <View className="h-full w-full py-[10px] flex-1 bg-primary">
            <View className='flex-row justify-between items-center mb-6'>
                <View className="flex-row items-center">
                    <BackButton handlePress={handleGoBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>New item</Typography>
                </View>
                <TouchableOpacity onPress={()=>setVisible(true)} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
                    <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
                </TouchableOpacity>
            </View>



            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}}>
                {!productImgs?<Pressable onPress={selectImages} className='h-[200px] w-full rounded-[20px] relative mb-4 bg-gray-900 border-[#30303099] border flex-col justify-center items-center'>
                   <Image source={Icons.galleryAdd} className='h-10 w-10 '/>
                   
                    <Typography color='#F7F7F7' size={14} weight='600' style={{marginTop: 6}}>Upload item image (Optional)</Typography>
                    <Typography size={12} weight="600" color={'#DC6803'}>Png, Jpg format <Text>•</Text> Max. 5MB</Typography>
                </Pressable> :<View className='h-[200px] w-full rounded-[20px] relative mb-4'>
                    <Image source={productImgs} className='w-full h-full rounded-[20px]'/>
                   {loading?<ActivityIndicator size="large" color={Colors.primary.blue} className='absolute left-[50%] top-[50%] -translate-x-1/2 -translate-y-1/2'/>: <TouchableOpacity onPress={selectImages} className='absolute left-[50%] top-[50%] -translate-x-1/2 -translate-y-1/2'>
                        <Image source={Icons.galleryAdd} className='h-10 w-10'/>
                    </TouchableOpacity>}
                </View>}

                 <FormField onDispatch={(value) => dispatch(setState({
    key: "newItemUnsavedChnages",
    value: { ...newItemUnsavedChnages, name: value }
  }))} control={control} name="item_name" placeholder="E.g. beef, small, coke, red" label="Item name"/>

                  <View className="mt-5">
                    <Typography size={16} weight="500" color={Colors.gray.medium} style={{marginBottom: 8}}>Item description (Optional)</Typography>
                    <View className='h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-gray-100'>
                        <TextInput
                        className="text-white w-full bg-transparent text-base font-semibold text-[16px]"
                        placeholder="E.g. Grilled beef, 50cl bottle, size for kids" placeholderTextColor={Colors.white.dark} selectionColor="#ffffff" value={desc} onChangeText={handleDescChange} multiline numberOfLines={4}
                        />
                    </View>
                    <Typography size={16} weight='500' style={{color: Colors.gray.medium}}>{desc.length}/{MAX_CHAR_LIMIT} characters</Typography>
                 </View>

                 <FormField control={control} name="item_price"  onDispatch={(value) => dispatch(setState({
    key: "newItemUnsavedChnages",
    value: { ...newItemUnsavedChnages, price: value }
  }))} surfixText={<Naira/>} placeholder="0" label="Item price" viewStyle={{ marginTop: 20 }} keyboardType="numeric"/>
                 <Typography size={16} color={Colors.gray.medium2} style={{marginTop: 4}} weight='500'>Enter 0 if item has no price</Typography>

                 <TouchableOpacity onPress={()=>setItemInfo(true)} className="flex-row items-center mt-6">
                    <Feather name="info" size={20} color={Colors.gray.medium} style={{transform: [{rotate: '180deg'}], marginRight: 8}}/>
                    <Typography size={16} weight="500" color={Colors.gray.medium}>Item group (Optional)</Typography>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>setSelectGroup(true)} className='flex-row justify-between items-center bg-[#141414] h-14 rounded-full px-5 mt-1'>
                    <Typography color={Colors.white.light} size={16} weight='500'>{selectedGroups?.at(0)?.name?selectedGroups?.at(0)?.name:"Select a group for this item"}</Typography>
                    <Feather name="chevron-down" size={24} color={Colors.gray.medium}/>
                </TouchableOpacity>

                <AppPicker placeholder="Product Status" itemKey='itemStatus' label="Product Status" viewStyle={{marginTop: 20}} options={productStatus} selectedValue={selectedStatus} onValueChange={setSelectedStatus} />
                <FormField onDispatch={(value) => dispatch(setState({
    key: "newItemUnsavedChnages",
    value: { ...newItemUnsavedChnages, quantity: value }
  }))} control={control} name="available_quantity" placeholder="0" label="Available quantity (Optional)" keyboardType="numeric" viewStyle={{ marginTop: 20 }}/>
            </ScrollView>
            </KeyboardAvoidingView>
            
            <GradientBtn title={'Save item'} isLoading={isCreatingItem} disabled={disable} handlePress={handleSubmit(onSubmit)}/>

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
                img={Icons.warning} onBlock={handleSave} onClose={()=>setShowBackModal(false)} onCancel={handleDiscard}
                subTitle1='You’re about to leave without saving this item. If you exit now, your progress will be lost and the item won’t be saved.'
                subTitle2='Would you like to save before leaving?' leftBtnText='Discard and exit' rightBtnText='Save before leaving' variant={"primary"}/>

            <ExtraAndComplementaryProductStore  
              onDispatch={(item) => dispatch(setState({
                key: "newItemUnsavedChnages",
                value: { ...newItemUnsavedChnages, groupSelected: item }
              }))} 
              setSelectedGroups={setSelectedGroups} 
              selectedGroups={selectedGroups} 
              source='extras' 
              data={storeGroups?.data?.groups} 
              visible={selectGroup} 
              title={'Select group'} 
              onClose={()=>setSelectGroup(false)} 
              height={535}
              actionButtonTitle="Create new group"
              onActionButtonPress={() => {
                setSelectGroup(false);
                router.push("/(product)/NewExtraGroup");
              }}
            />
        </View>
            <BottomSheetModal backdropOpacity={0.5} scrollable snapPoints={["75%"]} visible={visible} onClose={()=>setVisible(false)}>

 <View className="h-full w-full py-[10px] flex-1 bg-primary">
         

                <Typography size={20} weight="700" color={Colors.white.dark }>About item</Typography>
           <View className='flex-row justify-center items-center my-5'>
               <Image source={images.aboutExtra}  style={{height:151,width:151}}/>
            </View>

            <Typography weight='500' size={16} color={Colors.white.light}>An item is a single option a customer can select — like Small, Coke, Red, or Beef.</Typography>

            <View className='mt-5'>
                {listText?.map((val, i) => (
                   <View key={i} className='mb-5'>
                       <Typography weight='500' size={16} color={Colors.white.light}>{val.label}</Typography>
                      {val?.items.map((list, i) => (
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
        </BottomSheetModal>
    </Wrapper>
       </TouchableWithoutFeedback>
  )
}

export default AddItem