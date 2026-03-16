import { View, TouchableOpacity } from 'react-native'
import React from 'react'
// import Typography from '../ui/Typography'
import Modal from 'react-native-modal'
import Typography from '@/components/formatting/Typography'


interface ProfileProps {
  showModal: boolean
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>
  handleSelect: (mode: 'gallery' | 'camera') => void
}
const ProfileImage = ({showModal, handleSelect, setShowModal}: ProfileProps) => {
  return (
    <Modal onBackButtonPress={() => setShowModal(false)} onBackdropPress={() => setShowModal(false)} isVisible={showModal}>
      <View className='shadow-sm bg-gray-100 rounded-[40px] px-5 pt-5 pb-10'>
        <Typography style={{marginBottom: 30}} color='#ececec' weight='500' size={20}>Set profile picture</Typography>
        <TouchableOpacity onPress={() => handleSelect('camera')} className='w-full mb-4' activeOpacity={0.7}>
          <Typography color='#ececec' weight='400' size={16}>Take photo</Typography>  
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleSelect('gallery')} className='w-full' activeOpacity={0.7}>
          <Typography color='#ececec' weight='400' size={16}>Choose from gallery</Typography>
        </TouchableOpacity>
      </View>
    </Modal>
  )
}

export default ProfileImage