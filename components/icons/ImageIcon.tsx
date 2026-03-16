import React from 'react'
import { StyleSheet } from 'react-native'
import Svg, { Path, SvgProps } from 'react-native-svg'

const ImageIcon = ({stroke="#F7F7F7"}:SvgProps) => {
  return (
    <Svg width="21" height="21" viewBox="0 0 21 21" fill="none" >
<Path d="M18.5674 14.633L15.9591 8.54137C15.0758 6.4747 13.4508 6.39137 12.3591 8.35803L10.7841 11.1997C9.98409 12.6414 8.49242 12.7664 7.45909 11.4747L7.27575 11.2414C6.20075 9.89137 4.68409 10.058 3.90909 11.5997L2.47575 14.4747C1.46742 16.4747 2.92575 18.833 5.15909 18.833H15.7924C17.9591 18.833 19.4174 16.6247 18.5674 14.633Z" stroke={stroke} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<Path d="M6.30859 7.16699C7.68931 7.16699 8.80859 6.0477 8.80859 4.66699C8.80859 3.28628 7.68931 2.16699 6.30859 2.16699C4.92788 2.16699 3.80859 3.28628 3.80859 4.66699C3.80859 6.0477 4.92788 7.16699 6.30859 7.16699Z" stroke={stroke} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</Svg>

  )
}

export default ImageIcon

const styles = StyleSheet.create({})