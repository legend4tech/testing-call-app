import Typography from '@/components/formatting/Typography'
import { Colors } from '@/constants/Colors'
import React, { useState } from 'react'
import { Modal, Pressable, TouchableOpacity, View } from 'react-native'

export interface DropdownOption {
  id: string | number
  label: string
  action: string
  color?: string
  destructive?: boolean
  icon?: React.ReactNode // Add optional icon support
}

interface DropdownMenuProps {
  options: DropdownOption[]
  onSelect: (option: DropdownOption) => void
  trigger?: React.ReactNode // Make trigger optional
  position?: {
    top?: number
    right?: number
    left?: number
  }
  visible?: boolean // Add external visibility control
  onClose?: () => void // Add onClose callback
}
 
const DropdownMenu: React.FC<DropdownMenuProps> = ({ 
  options, 
  onSelect, 
  trigger, 
  position = { top: 70, right: 20 },
  visible,
  onClose
}) => {
  const [showDropdown, setShowDropdown] = useState(false)

  // Use external visible state if provided, otherwise use internal state
  const isVisible = visible !== undefined ? visible : showDropdown

  const handleSelect = (option: DropdownOption) => {
    onSelect(option)
    if (visible === undefined) {
      setShowDropdown(false)
    }
    onClose?.()
  }

  const handleClose = () => {
    if (visible === undefined) {
      setShowDropdown(false)
    }
    onClose?.()
  }

  const TriggerComponent = trigger && React.isValidElement(trigger)
    ? React.cloneElement(trigger as React.ReactElement<{ onPress?: () => void }>, {
        onPress: () => {
          if (visible === undefined) {
            setShowDropdown(true)
          }
        }
      })
    : trigger

  return (
    <>
      {trigger && TriggerComponent}
      
      <Modal
        visible={isVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleClose}
      >
        <Pressable 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.1)' }}
          onPress={handleClose}
        >
          <View style={{
            position: 'absolute',
            top: position.top,
            right: position.right,
            left: position.left,
            backgroundColor: Colors.background.modal,
            borderRadius: 12,
            paddingVertical: 8,
            minWidth: 150,
            shadowColor: Colors.background.modal,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 5,
          }}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={option.id}
                onPress={() => handleSelect(option)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {option.icon && (
                  <View style={{ maxWidth: 20, marginRight: 12 }}>
                    {option.icon}
                  </View>
                )}
                <Typography 
                  size={16} 
                  weight="500" 
                  color={
                    option.color || 
                    (option.destructive ? '#FF6B6B' : Colors.white.mediumLight)
                  }
                >
                  {option.label}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  )
}

export default DropdownMenu