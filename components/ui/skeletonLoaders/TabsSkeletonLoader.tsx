import React from 'react';
import { View, StyleSheet } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import { TabSkeletonLoader } from './TabSkeletonLoader';

interface TabsSkeletonLoaderProps {
  showAllTab?: boolean;
  tabCount?: number;
}

const TabsSkeletonLoader: React.FC<TabsSkeletonLoaderProps> = ({
  showAllTab = true,
  tabCount = 3,
}) => {
  return (
    <View style={styles.container}>
      {showAllTab && (
        <View style={styles.allTabContainer}>
          <View style={styles.allTabInner}>
            <Typography
              style={{
                fontSize: 14,
                fontWeight: '500',
                color: Colors.gray.medium2,
                textTransform: 'capitalize',
              }}
            >
              All
            </Typography>
          </View>
        </View>
      )}
      {Array.from({ length: tabCount }).map((_, index) => (
        <View key={index}>
          <TabSkeletonLoader />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  allTabContainer: {
    marginRight: 16,
    backgroundColor: '#1C1C1C',
    borderRadius: 300,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  allTabInner: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TabsSkeletonLoader;

