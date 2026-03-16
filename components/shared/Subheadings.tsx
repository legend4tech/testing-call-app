import { Colors } from '@/constants/Colors';
import React, { useRef } from 'react';
import { Pressable, View } from 'react-native';
import Typography from '@/components/formatting/Typography';

interface SubheadingsProps {
    title?: string;
    seeMoreText?: string;
    onSeeMore?: () => void;
}

const Subheadings = ({ title, seeMoreText, onSeeMore }: SubheadingsProps) => {
  const isProcessingRef = useRef(false);

  const handleSeeMore = () => {
    if (!onSeeMore) return;
    if (isProcessingRef.current) return;
    
    isProcessingRef.current = true;
    onSeeMore();
    
    setTimeout(() => {
      isProcessingRef.current = false;
    }, 500);
  };

  return (
    <View className="flex flex-row justify-between items-center">
        <Typography size={20} weight="700" color={Colors.white.mediumLight} style={{ fontFamily: "Nunito" }}>{title}</Typography>
        <Pressable onPress={handleSeeMore}>
            <Typography size={14} weight="600" color={Colors.gray.medium2} style={{ fontFamily: "Nunito" }}>{seeMoreText}</Typography>
        </Pressable>
    </View>
  )
}

export default Subheadings