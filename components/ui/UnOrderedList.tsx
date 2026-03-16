import React from 'react';
import { View, StyleSheet } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';

interface UnOrderedListProps {
  items: string[];
  bulletColor?: string;
  textColor?: string;
  fontSize?: number;
  spacing?: number;
}

const UnOrderedList: React.FC<UnOrderedListProps> = ({
  items,
  bulletColor = Colors.white.light,
  textColor = Colors.white.light,
  fontSize = 16,
  spacing = 12,
}) => {
  return (
    <View style={styles.container}>
      {items.map((item, index) => (
        <View key={index} style={[styles.itemContainer, { marginBottom: index < items.length - 1 ? spacing : 0 }]}>
          <View style={[styles.bullet, { backgroundColor: bulletColor }]} />
          <Typography size={fontSize} weight="400" color={textColor} style={styles.text}>
            {item}
          </Typography>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginRight: 12,
  },
  text: {
    flex: 1,
  },
});

export default UnOrderedList;

