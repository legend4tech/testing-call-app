import Cuate from "@/assets/svgs/cuate.svg"
import AboutExtraAndCompliment from '@/components/bottomsheet/AboutExtraAndCompliment'
import ExtraAndComplementaryProductStore from '@/components/bottomsheet/ExtraAndComplementaryProductStore'
import AppButton from '@/components/buttons/AppButton'
import BackButton from '@/components/buttons/BackButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { getObject, setObject } from "@/helpers/utils/appmmkvStorage"
import { useStore } from '@/hooks/store/useStore'
import { Feather, FontAwesome6 } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { categoryType } from './AddProduct'

const listText = ["Min is the least they must choose (set to 0 if it’s optional)", "Max is the most they’re allowed to choose"]



const AddComplementary = () => {
  const goBack = () => router.back()
  const { editComplementary } = useLocalSearchParams<{ editComplementary?: string }>();
  const [complimentaryInfo, setComplimentaryInfo] = useState(false)
  const [complimentaryGroup, setComplimentaryGroup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [itemInfo, setItemInfo] = useState(false)
  const insets = useSafeAreaInsets();

  // Parse edit data if available - use useMemo to prevent re-parsing on every render
  const editData = useMemo(() => {
    try {
      if (editComplementary && typeof editComplementary === 'string') {
        return JSON.parse(editComplementary);
      }
    } catch (error) {
      console.error("Error parsing editComplementary:", error);
    }
    return null;
  }, [editComplementary]);

  const isEditing = !!editData;

  const [category, setCategory] = useState<categoryType>({ name: "select group", id: "" });
  const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);

  const { control, watch, reset } = useForm({
    defaultValues: {
      min_quantity: "0",
      max_quantity: "1",
    }
  });
  const { storeGroups } = useStore();

  // Track if we've initialized from editData to prevent resetting user changes
  const hasInitializedRef = useRef(false);

  // Prefill form and state when editData is available (only once on mount)
  useEffect(() => {
    if (editData && !hasInitializedRef.current) {
      // Set category
      if (editData.groupId && editData.groupName) {
        setCategory({ name: editData.groupName, id: String(editData.groupId) });
      }
      
      // Set selected groups
      if (editData.selectedGroups && Array.isArray(editData.selectedGroups)) {
        setSelectedGroups(
          editData.selectedGroups.map((group: any) => ({
            id: String(group.id || group.groupId || ""),
            name: group.name || group.groupName || ""
          }))
        );
      } else if (editData.groupId) {
        setSelectedGroups([{ id: String(editData.groupId), name: editData.groupName || "" }]);
      }
      
      // Reset form values
      reset({
        min_quantity: editData.minNum?.toString() || "0",
        max_quantity: editData.maxNum?.toString() || "1",
      });
      
      hasInitializedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editData]); // Only depend on editData, reset is stable from react-hook-form

const maxNum = watch("max_quantity")
const minNum = watch("min_quantity")
const disable = !maxNum || !minNum || category.name === "select group"
const data = {maxNum,minNum,compItems:selectedGroups}

const handleClick = async () => {
  setLoading(true);
  try {
    const existingData = await getObject("complementaryItem") || [];

    if (isEditing && editData?.groupId) {
      // Update existing item
      const updatedData = Array.isArray(existingData)
        ? existingData.map((item: any) => {
            const itemGroupId = item.compItems?.[0]?.id;
            // Check if this is the item we're editing
            if (String(itemGroupId) === String(editData.groupId) || Number(itemGroupId) === Number(editData.groupId)) {
              // Update this item with new values
              return data;
            }
            return item;
          })
        : [data];
      
      setObject("complementaryItem", updatedData);
    } else {
      // Add new item
      const updatedData = Array.isArray(existingData)
        ? [...existingData, data] 
        : [data]; 

      setObject("complementaryItem", updatedData);
    }

    router.back();
  } catch (err) {
    console.error("Error storing data:", err);
  } finally {
    setLoading(false);
  }
};





  return (


    <Wrapper useBottomSafeArea={false}>
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className='flex-row justify-between items-center mb-6'>
          <View className="flex-row items-center">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />
            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Complementary</Typography>
          </View>
          <TouchableOpacity onPress={()=>setComplimentaryInfo(true)} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
            <Feather name="info" size={22} color={Colors.white.light} style={{transform: [{rotate: '180deg'}]}}/>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 50}}>
          <View className='flex-1'>
            <View className='h-[216px] flex-col justify-center bg-[#2929291A] p-3 border rounded-xl border-gray-100'>
              <Typography color={Colors.gray.medium} size={16} weight='500'>Select Group</Typography>

              <TouchableOpacity onPress={()=>setComplimentaryGroup(true)} className='flex-row justify-between items-center bg-[#141414] h-14 rounded-full px-5 mt-2'>
                  <Typography color={category.name!=="select group"?Colors.white.light:"rgba(236, 236, 236, .2)"} size={16} weight='500'>{category.name}</Typography>
                  <Feather name="chevron-down" size={24} color={Colors.gray.medium}/>
              </TouchableOpacity>

              <View className='flex-row justify-between items-center w-full mt-5'>
                <View className='w-[48%]'>
                  <TouchableOpacity onPress={()=>setItemInfo(true)} className="flex-row items-center">
                    <Feather name="info" size={20} color={Colors.white.light} style={{transform: [{rotate: '180deg'}], marginRight: 8}}/>
                    <Typography size={16} weight="500" color={Colors.gray.medium}>Min. number</Typography>
                  </TouchableOpacity>
                  <FormField    control={control} name="min_quantity" placeholder="0" keyboardType="numeric" viewStyle={{ marginTop: 8 }}/>
                </View>
                <View className='w-[48%]'>
                  <TouchableOpacity onPress={()=>setItemInfo(true)} className="flex-row items-center">
                    <Feather name="info" size={20} color={Colors.white.light} style={{transform: [{rotate: '180deg'}], marginRight: 8}}/>
                    <Typography size={16} weight="500" color={Colors.gray.medium}>Max. number</Typography>
                  </TouchableOpacity>
                  <FormField control={control} name="max_quantity" placeholder="1" keyboardType="numeric" viewStyle={{ marginTop: 8 }}/>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        <AboutExtraAndCompliment image={<Cuate/>} height={468} visible={complimentaryInfo} onClose={()=>setComplimentaryInfo(false)} title={'About Complimentary groups'} subTitle={'Complimentary groups include items already covered in the product’s price. Customers can choose from them without paying extra'}/>
        <AboutExtraAndCompliment listText={listText} image={<Cuate/>} height={560} visible={itemInfo} onClose={()=>setItemInfo(false)} title={'Number of items to select'} subTitle={'Set how many items a customer can or must select from this group.'} subTitle2='Use this to control complimentary options like “Pick 1 size” or “Choose up to 2 sauces.”'/>
        <ExtraAndComplementaryProductStore 
          selectedGroups={selectedGroups} 
          isCreateGroup="select group" 
          singleSelection={true}
          onSelect={(selected) => {
            setCategory(selected);
            setSelectedGroups([selected]);
          }} 
          setSelectedGroups={setSelectedGroups} 
          source='extras' 
          data={storeGroups?.data?.groups || []} 
          visible={complimentaryGroup} 
          title={'Select group'} 
          onClose={()=>setComplimentaryGroup(false)} 
          height={535}
          actionButtonTitle="Create new group"
          onActionButtonPress={() => {
            setComplimentaryGroup(false);
            router.push("/(product)/NewExtraGroup");
          }}
        />
      </View>
      <View style={{  bottom: insets.bottom }}>
          <TouchableOpacity  className="flex-row items-center mb-3 mt-2">
            <FontAwesome6 name="add" size={20} color="#006C60"/>
            <Typography weight="500" size={14} color="#006C60" style={{marginLeft: 8}}>Add another group</Typography>
          </TouchableOpacity>
          
          <AppButton isLoading={loading} handlePress={handleClick} disabled={disable} title={isEditing ? "Update group" : "Create group"} style={{ width: '100%'}} height={56}/>
      </View>
    </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
    </Wrapper>
  )
}

export default AddComplementary