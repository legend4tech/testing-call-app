import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

interface VendorInputheaderProps{
    iconleft: any;
    iconRight?: any;
    title: string;
    actions?: React.ReactNode;
    marginBottom?: any
}

const VendorInputheader:React.FC<VendorInputheaderProps> = ({iconleft,title, marginBottom, actions, iconRight}) => {
  return (
    <View className='flex-row justify-between'>
        <View style={[styles.iconLabelContainer, {marginBottom: marginBottom}]}>
            <Image source={iconleft} style={{ width: 24, height: 24 }} />
            <Typography size={18} weight="500" color={Colors.white.dark}>{title}</Typography>
        </View>
        {actions || <Image source={iconRight} style={{ width: 24, height: 24 }}/>}
    </View>
  )
}

export default VendorInputheader

const styles = StyleSheet.create({
    iconLabelContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
	},
})