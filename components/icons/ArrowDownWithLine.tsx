import React from 'react'
import { StyleSheet } from 'react-native'
import Svg, { Path, SvgProps } from 'react-native-svg'

const ArrowDownWithLine = ({...props}:SvgProps) => {
  return (
  <Svg width="20" height="20" viewBox="0 0 20 20" fill="none" >
<Path d="M4.16663 14.5827L15.8333 2.91602" stroke="#F7F7F7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
<Path d="M4.16663 6.02344V14.5818H12.725" stroke="#F7F7F7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
<Path d="M2.91663 18.334H17.0833" stroke="#F7F7F7" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
</Svg>

  )
}

export default ArrowDownWithLine

const styles = StyleSheet.create({})