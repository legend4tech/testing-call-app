import Cuate from "@/assets/svgs/cuate.svg"
import AboutExtraAndCompliment from '@/components/bottomsheet/AboutExtraAndCompliment'
import ClickDropdownSheet from '@/components/bottomsheet/ClickDropdownSheet'
import ExtraAndComplementaryProductStore from '@/components/bottomsheet/ExtraAndComplementaryProductStore'
import BackButton from '@/components/buttons/BackButton'
import GradientBtn from '@/components/buttons/GradientBtn'
import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { getObject, setObject } from '@/helpers/utils/appmmkvStorage'
import { useStore } from '@/hooks/store/useStore'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import { categoryType } from './AddProduct'



const AddExtra = () => {
  const goBack = () => router.back()
  const [extraInfo, setExtraInfo] = useState(false)
  const [extraInfoGroup, setExtraInfoGroup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState<categoryType>({ name: "Select group", id: "" })
  const [selectedGroups, setSelectedGroups] = useState<categoryType[]>([]);
  const { storeGroups } = useStore()

  const handleClick = () => {
    setLoading(true);
    try {
      // Get existing extras from storage
      const existingExtras = getObject<categoryType[]>("extras") || [];
      
      // Create a map of existing group IDs to avoid duplicates
      const existingIds = new Set(existingExtras.map((group: categoryType) => group.id));
      
      // Filter out groups that already exist and add new ones
      const newGroups = selectedGroups.filter((group: categoryType) => !existingIds.has(group.id));
      
      // Merge existing extras with new groups
      const updatedExtras = [...existingExtras, ...newGroups];
      
      // Save the merged extras
      setObject("extras", updatedExtras);
    } catch (err) {
      console.error("Error storing data:", err);
    } finally {
      setLoading(false);
      router.back()
    }

  };
  return (
    <Wrapper>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <View className='flex-row justify-between items-center mb-6'>
          <View className="flex-row items-center">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />
            <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>Extras</Typography>
          </View>
          <TouchableOpacity onPress={() => setExtraInfo(true)} className='h-10 w-10 rounded-full bg-[#1C1C1C] flex-row justify-center items-center'>
            <Feather name="info" size={22} color={Colors.white.light} style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
        </View>

        <ScrollView>
          <ClickDropdownSheet 
            onClick={() => setExtraInfoGroup(true)} 
            mgTop={20} 
            bgColor={Colors.black.medium} 
            title="Select group" 
            selectedVal={
              selectedGroups.length > 0 
                ? selectedGroups.map((item) => item.name).join(", ")
                : category.name
            } 
          />
        </ScrollView>
        <GradientBtn disabled={!selectedGroups} handlePress={handleClick} title="Save extras" size={16} weight="600" color="#fff" />
      </View>

      <AboutExtraAndCompliment image={<Cuate/>} snapPoints={["50%"]} visible={extraInfo} onClose={() => setExtraInfo(false)} title={'About Extras'} subTitle={'Extras are optional add-ons customers can choose to include with their order, like extra cheese or additional toppings. Each extra has its own price and won’t be included unless selected by the customer.'} />
      <ExtraAndComplementaryProductStore 
        selectedGroups={selectedGroups} 
        onSelect={(selected) => setCategory(selected)} 
        setSelectedGroups={setSelectedGroups} 
        source='extras' 
        data={storeGroups?.data?.groups || []} 
        visible={extraInfoGroup} 
        title={'Select group'} 
        onClose={() => setExtraInfoGroup(false)} 
        height={535}
        actionButtonTitle="Create new group"
        onActionButtonPress={() => {
          setExtraInfoGroup(false);
          router.push("/(product)/NewExtraGroup");
        }}
      />
    </Wrapper>
  )
}

export default AddExtra