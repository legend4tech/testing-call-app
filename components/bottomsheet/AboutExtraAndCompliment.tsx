import { Colors } from '@/constants/Colors'
import React from 'react'
import { View } from 'react-native'
import Typography from '@/components/formatting/Typography'
import { BottomSheetModal } from '../ui/CustomBottomSheet'

interface AboutExtraAndComplimentProps {
  visible: boolean
  title: string
  subTitle?: string
  subTitle2?: string
  subTitle3?: string
  subTitle4?: string
  onClose: () => void
  height?: number
  marginVertical?: number
  image: any;
  imgHeight?: any;
  imgWidth?: any;
  paddingVertical?: number;
  listText?: string[];
  actionsBtn?: React.ReactNode;
  snapPoints?: string[];
} 

const AboutExtraAndCompliment:React.FC<AboutExtraAndComplimentProps> = ({ visible,paddingVertical, subTitle, listText, title, onClose, height, image, subTitle2, subTitle3, subTitle4, marginVertical=20, snapPoints=['40'] }) => {
  // Ensure title is always a string
  const titleText = typeof title === 'string' ? title : String(title || '');
  
  return (
    <BottomSheetModal 
      scrollable 
      visible={visible} 
      onClose={onClose} 
      header={
        <Typography size={20} weight="700" style={{ color: Colors.white.dark, fontFamily:'Nunito' }}>
          {titleText}
        </Typography>
      } 
      snapPoints={snapPoints}>
      <View className="flex-row justify-between items-center mb-4">
   
        {/* <Pressable onPress={onClose} className="h-8 w-8 rounded-full bg-[#8F8F8F] justify-center items-center">
          <AntDesign name="close" size={24} color='black'/>
        </Pressable> */}
      </View>

      <View className='flex-row justify-center items-center' style={{marginVertical: marginVertical,paddingVertical:paddingVertical}}>
        {/* <Image source={image} style={{height: imgHeight, width: imgWidth}}/> */}
        {image}
      </View>

      <Typography size={16} weight='400' color={Colors.white.light}>{subTitle}</Typography>
      {listText?.length&&<View className='mt-1'>
        {listText?.map((val, i) => (
          <View key={i} className='flex-row items-start'>
            <Typography size={16} weight='400' color={Colors.white.light} style={{marginRight: 12}}>•</Typography>
            <Typography size={16} weight='400' color={Colors.white.light}>{val}</Typography>
          </View>
        ))}
      </View>}
      <Typography size={16} weight='400' color={Colors.white.light} style={{marginTop: listText ? 4:14}}>{subTitle2}</Typography>
      <Typography size={16} weight='400' color={Colors.white.light}>{subTitle3}</Typography>
      <Typography size={16} weight='400' color={Colors.white.light} style={{marginTop: 14,paddingBottom:100}}>{subTitle4}</Typography>
    </BottomSheetModal>
  )
}

export default AboutExtraAndCompliment


