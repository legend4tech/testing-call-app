import React from 'react'
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native'
import GradientBackground from '../bgElement/GradientBackground'
import Typography, { TypographyProps } from '@/components/formatting/Typography'


interface GradientBtnProps {
  title: string
  weight?: TypographyProps['weight']
  size?: TypographyProps['size']
  color?: TypographyProps['color']
  disabled?: boolean
  handlePress?: () => void
  otherStyles?: any
  isLoading?: boolean
}
const GradientBtn = ({title, weight, size, color, disabled, handlePress, otherStyles, isLoading}: GradientBtnProps) => {
  const buttonOpacity = disabled ? 0.5 : 1
  const currentcolors: [string, string, ...string[]] = disabled
  ? ['#6A6A6A', '#6A6A6A']
  : ['#0B5297', '#1288FC']
  const textColor = disabled ? '#454545' : color
  return (
    <TouchableOpacity
        onPress={handlePress} 
        style={{ opacity: buttonOpacity }} 
        disabled={disabled} 
        activeOpacity={0.6}
        className='w-full flex items-center justify-center'
      >
      <GradientBackground style={{...otherStyles, ...styles.button}} colors={currentcolors} locations={[0.15, 0.8596]}>
          {
            isLoading ? <ActivityIndicator color={textColor}/> : (
            <Typography weight={weight} size={size} color={textColor}>
              {title}
            </Typography>
            )
          }
      </GradientBackground>
    </TouchableOpacity>
  )
}

const styles  = StyleSheet.create({
  button: {
    borderRadius: 300,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    height: 59
  }
})
export default GradientBtn