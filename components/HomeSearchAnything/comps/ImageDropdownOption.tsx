 
import Typography from '@/components/formatting/Typography'
import { CameraIcon } from '@/components/icons/CameraIcon'
import DocumentIcon from '@/components/icons/FileUploadIcon'
import PhotosIcon from '@/components/icons/PhotosIcon'
import { Colors } from '@/constants/Colors'
import { AntDesign } from '@expo/vector-icons'
import React, { useEffect, useRef, useState } from 'react'
import { Pressable, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'

interface ImageDropdownOptionProps {
  onPhotoSelect: () => void;
  onCameraSelect?: () => void;
  onFileSelect?: () => void;
  disabled?: boolean; // Add disabled prop
  onDropdownChange?: (isOpen: boolean) => void; // Callback when dropdown state changes
  isOpen?: boolean; // External control for dropdown state
  onClose?: () => void; // Callback to close dropdown
}

const ImageDropdownOption: React.FC<ImageDropdownOptionProps> = ({ onCameraSelect, onFileSelect, onPhotoSelect, disabled = false, onDropdownChange, isOpen }) => {
  const [internalDropdown, setInternalDropdown] = useState(false);
  const dropdownRef = useRef<View>(null);
  
  // Use controlled state if isOpen is provided, otherwise use internal state
  const showDropdown = isOpen !== undefined ? isOpen : internalDropdown;

  const toggleDropdown = () => {
    if (isOpen !== undefined) {
      // Controlled mode - notify parent
      onDropdownChange?.(!isOpen);
    } else {
      // Uncontrolled mode - manage internally
      const newState = !internalDropdown;
      setInternalDropdown(newState);
      onDropdownChange?.(newState);
    }
  };

  const handleSelect = (callback?: () => void) => {
    if (callback) callback();
    if (isOpen !== undefined) {
      // Controlled mode - notify parent to close
      onDropdownChange?.(false);
    } else {
      // Uncontrolled mode - close internally
      setInternalDropdown(false);
      onDropdownChange?.(false);
    }
  };

  return (
    <View style={{ position: 'relative', }} ref={dropdownRef}>
      <TouchableOpacity 
        onPress={disabled ? undefined : toggleDropdown} 
        disabled={disabled} // Use disabled prop
        style={{
          opacity: disabled ? 0.5 : 1, 
        }}
      >
        <AntDesign name={showDropdown ? "close" : "plus"} size={24} color={Colors.white.main}/>

      </TouchableOpacity>

      {showDropdown && (
        <View 
          className='absolute top-11 left-0 px-5 py-4 rounded-[20px] bg-[#292929] border border-[#454545] w-[176px] z-[1000] elevation-2xl' 
          onStartShouldSetResponder={() => true}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <Pressable onPress={() => handleSelect(onPhotoSelect)} className='flex-row gap-x-2 items-center w-full'>
            {/* <Image source={Icons.gallery} className='h-5 w-5 mr-2' style={{ tintColor: '#8F8F8F' }} /> */}
            <PhotosIcon/>
            <Typography size={16} weight='400' color={Colors.white.light}>Photos</Typography>
          </Pressable>

          <Pressable onPress={() => handleSelect(onCameraSelect)} className='flex-row items-center  gap-x-2 w-full my-7'>
            <CameraIcon stroke={Colors.gray.medium2} width={20} height={20}/>
            {/* <Image source={Icons.camera} className='h-5 w-5 mr-2' style={{ tintColor: '#8F8F8F' }} /> */}
            <Typography size={16} weight='400' color={Colors.white.light}>Camera</Typography>
          </Pressable>

          <Pressable onPress={() => handleSelect(onFileSelect)} className='flex-row gap-x-2 items-center w-full'>
            <DocumentIcon width={20} height={20}/>
            {/* <Image source={Icons.fileUpload} className='h-5 w-5 mr-2' /> */}
            <Typography size={16} weight='400' color={Colors.white.light}>Files</Typography>
          </Pressable>
        </View>
      )}
    </View>
  );
};


export default ImageDropdownOption
