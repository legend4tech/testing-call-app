import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import { Image, Keyboard, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native'
import { CameraIcon } from '../icons/CameraIcon'
import { ContactIcon } from '../icons/ContactIcon'
import { DocumentIcon } from '../icons/DocumentIcon'
import { ImageUpload } from '../icons/ImageUpload'
import { LocationIcon } from '../icons/Location'
import { ShopIconNew } from '../icons/ShopIconNew'
import { WalletIcon } from '../icons/Wallets'

interface AttachOption {
  id: string
  label: string
  icon: React.ReactNode
  gradientColors: [string, string]
  action: string
}

export interface StoreSubOption {
  id: string
  label: string
  action: 'instant_product' | 'my_store' | 'other_store' | 'create_store'
  imageUrl?: string | null
}

interface AttachModalProps {
  visible: boolean
  onClose: () => void
  onSelect: (option: AttachOption) => void
  inline?: boolean
  storeOptions?: StoreSubOption[]
  onStoreOptionSelect?: (option: StoreSubOption) => void
}

const AttachModal: React.FC<AttachModalProps> = ({
  visible,
  onClose,
  onSelect,
  inline = false,
  storeOptions = [],
  onStoreOptionSelect,
}) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0)
  const [showStoreDropdown, setShowStoreDropdown] = useState(false)

  useEffect(() => {
    const onShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height)
    )
    const onChange = Platform.OS === 'ios'
      ? Keyboard.addListener('keyboardWillChangeFrame', (e) => setKeyboardHeight(e.endCoordinates.height))
      : null
    const onHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0)
    )

    return () => {
      onShow.remove()
      onHide.remove()
      onChange && onChange.remove()
    }
  }, [])
  
  const allAttachOptions: AttachOption[] = [
    {
      id: '1',
      label: 'Gallery',
      icon: <ImageUpload color={"#FFFFFF"}/>,
      gradientColors: ['#292929', '#454545'], 
      action: 'gallery'
    },
    {
      id: '2',
      label: 'Location',
      icon: <LocationIcon color='#FFFFFF' width={24} height={24} />,
      gradientColors: ['#031A30', '#013365'], 
      action: 'location'
    },
    {
      id: '3',
      label: 'Store',
      icon: <ShopIconNew color='#FFFFFF'/>,
      gradientColors: ['#160330', '#300165'],
      action: 'store'
    },
    {
      id: '4',
      label: 'Contact',
      icon: <ContactIcon/>,
      gradientColors: ['#B418AC', '#DC66F9'], 
      action: 'contact'
    },
    {
      id: '5',
      label: 'Camera',
      icon: <CameraIcon/>,
      gradientColors: ['#006C60', '#00B4A0'], 
      action: 'camera'
    },
    // {
    //   id: '6',
    //   label: 'Audio',
    //   icon: <AudioIcon/>,
    //   gradientColors: ['#0B5297', '#1288FC'], 
    //   action: 'audio'
    // },
    {
      id: '7',
      label: 'Document',
      icon: <DocumentIcon/>,
      gradientColors: ['#B45007', '#D37A39'], 
      action: 'document'
    },
    {
      id: '8',
      label: 'Wallet',
      icon: <WalletIcon/>,
      gradientColors: ['#031A30', '#013365'], 
      action: 'wallet'
    }
  ]

  const attachOptions = allAttachOptions

  const getStoreSubOptionIcon = (action: StoreSubOption['action']) => {
    switch (action) {
      case 'instant_product':
        return 'flash-outline'
      case 'my_store':
      case 'other_store':
        return 'storefront-outline'
      case 'create_store':
        return 'add-circle-outline'
      default:
        return 'storefront-outline'
    }
  }

  const handleSelect = (option: AttachOption) => {
    if (option.action === 'store' && storeOptions.length > 0 && onStoreOptionSelect) {
      setShowStoreDropdown((prev) => !prev)
      return
    }
    if (option.action === 'store' && storeOptions.length === 0) {
      onSelect(option)
      onClose()
      return
    }
    onSelect(option)
    onClose()
  }

  const handleStoreOptionPress = (option: StoreSubOption) => {
    onStoreOptionSelect?.(option)
    setShowStoreDropdown(false)
    onClose()
  }

  const renderDropdownItemIcon = (subOption: StoreSubOption) => {
    if (subOption.imageUrl) {
      return (
        <Image
          source={{ uri: subOption.imageUrl }}
          style={styles.storeDropdownImage}
        />
      )
    }
    return (
      <Ionicons
        name={getStoreSubOptionIcon(subOption.action) as any}
        size={18}
        color={Colors.white.mediumLight}
        style={styles.storeDropdownIcon}
      />
    )
  }

  const renderOptionsGrid = () => (
    <View style={styles.optionsGrid}>
      {attachOptions.map((option) => (
        <View key={option.id} style={styles.optionItem}>
          <TouchableOpacity
            onPress={() => handleSelect(option)}
            activeOpacity={0.7}
            style={styles.optionTouchable}
          >
            <LinearGradient
              colors={option.gradientColors}
              style={styles.iconContainer}
              start={{ x: 1, y: 1 }}
              end={{ x: 0, y: 0 }}
              pointerEvents="none"
            >
              {option.icon}
            </LinearGradient>
            <Typography
              size={12}
              weight="400"
              color={Colors.white.mediumLight}
              style={styles.optionLabel}
            >
              {option.label}
            </Typography>
          </TouchableOpacity>
          {option.action === 'store' && showStoreDropdown && storeOptions.length > 0 && (
            <View style={styles.storeDropdown}>
              {storeOptions.map((subOption) => (
                <TouchableOpacity
                  key={subOption.id}
                  style={styles.storeDropdownItem}
                  onPress={() => handleStoreOptionPress(subOption)}
                  activeOpacity={0.7}
                >
                  <View style={styles.storeDropdownIconWrapper}>
                    {renderDropdownItemIcon(subOption)}
                  </View>
                  <Typography size={14} weight="500" color={Colors.white.mediumLight}>
                    {subOption.label}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      ))}
    </View>
  )

  if (inline && visible) {
    return (
      <View style={styles.inlinePanel} pointerEvents="auto">
        <View style={styles.modalContainer}>
          {renderOptionsGrid()}
        </View>
      </View>
    )
  }
  
  // Return null if inline but not visible
  if (inline && !visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[styles.modalContainer, { marginBottom: keyboardHeight }]}>
          {renderOptionsGrid()}
        </View>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  inlineOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.0)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    zIndex: 100,
    elevation: 100,
  },
  inlinePanel: {
    width: '100%',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 8,
  },
  modalContainer: {
    backgroundColor: 'transparent',
    borderRadius: 0,
    padding: 0,
    width: '100%',
    maxWidth: "100%",
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    padding: 4,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
  },
  optionItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  optionTouchable: {
    alignItems: 'center',
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  storeDropdownIconWrapper: {
    width: 24,
    height: 24,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeDropdownImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  storeDropdown: {
    position: 'absolute',
    top: '100%',
    left: '50%',
    marginLeft: -90,
    marginTop: 4,
    backgroundColor: Colors.background.modal,
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 100,
  },
  storeDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  storeDropdownIcon: {
    width: 18,
    height: 18,
  },
  optionLabel: {
    textAlign: 'center',
  },
})

export default AttachModal