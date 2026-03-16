import React from 'react'
import { View } from 'react-native'
import Typography from '@/components/formatting/Typography'
import { BottomSheetModal } from '../ui/CustomBottomSheet'

interface AboutKeywordProps {
  visible: boolean
  keyword: any
  title: string
  onClose: () => void
  height?: number
  items: string[]

  paragragh1?: string
  paragragh2?: string
  footer: string;
  image?: any;
  snapPoints?: string[]
} 

export const AboutKeyword: React.FC<AboutKeywordProps> = ({
  visible,
  title,
  onClose,
  items,
  paragragh1,
  paragragh2,

  footer,
  image,
  snapPoints=["50%"]
}) => {
  return (
    <BottomSheetModal visible={visible} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>
      <Typography size={20} weight="700" style={{ color: '#B5B5B5', fontFamily:'Nunito'  }}>{title}</Typography>

      <View className='flex-row justify-center mt-9 items-center'>
        {/* <Image source={image}/> */}
        {image}
      </View>

      {paragragh1 && <Typography size={16} weight='400' style={{ color: '#ECECEC', fontFamily:'Nunito', marginTop: 20 }}>
        {paragragh1}
      </Typography>}

      {paragragh2 && <Typography size={16} weight='400' style={{ color: '#ECECEC', fontFamily:'Nunito', marginTop: 20 }}>
        {paragragh2}
      </Typography>}
      <View className='my-6'>
      {items.map((item:any, index:any) => (
        <View key={index} className='flex-row mb-1.5 items-center'>
          <Typography style={{ fontSize: 20, color: '#ECECEC', fontWeight:'600' }}>{'\u2022'}</Typography>
          <Typography style={{ flex: 1, marginLeft: 6, fontSize: 16, color: '#ECECEC', fontWeight:'400'  }}>{item}</Typography>
        </View>
      ))}
    </View>
      {footer && <Typography size={16} weight='400' style={{ color: '#ECECEC', fontFamily:'Nunito'  }}>
        {footer}
      </Typography>}
    </BottomSheetModal>
  )
}
