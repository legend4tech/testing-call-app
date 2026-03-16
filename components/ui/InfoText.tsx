import React from 'react';
import { View, StyleSheet } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';

interface InfoTextProps {
  title: string;
  variant?: 'default' | 'error' | 'warning';
}

const InfoText: React.FC<InfoTextProps> = ({ title, variant = 'default' }) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'error':
        return Colors.error.main;
      case 'warning':
        return '#FFA500';
      default:
        return Colors.primary.light;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: getBackgroundColor() }]}>
      <Typography size={12} weight="600" color={Colors.white.main}>
        {title}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
});

export default InfoText;

