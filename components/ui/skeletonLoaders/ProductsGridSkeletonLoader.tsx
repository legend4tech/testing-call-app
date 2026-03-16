import React from 'react';
import { View, StyleSheet } from 'react-native';
import ProductCardSkeleton from './ProductCardSkeleton';

interface ProductsGridSkeletonLoaderProps {
  count?: number;
  skeletonHeight?: number;
  showProfile?: boolean;
}

const ProductsGridSkeletonLoader: React.FC<ProductsGridSkeletonLoaderProps> = ({
  count = 4,
  skeletonHeight = 173,
  showProfile = true,
}) => {
  const skeletonItems = Array.from({ length: count }, (_, i) => i);

  // Split items into two columns
  const leftColumn = skeletonItems.filter((_, index) => index % 2 === 0);
  const rightColumn = skeletonItems.filter((_, index) => index % 2 === 1);

  return (
    <View style={styles.container}>
      <View style={styles.column}>
        {leftColumn.map((index) => (
          <View key={`left-${index}`} style={styles.item}>
            <ProductCardSkeleton
              width="w-full"
              customHeight={skeletonHeight}
              index={index}
              showProfile={showProfile}
            />
          </View>
        ))}
      </View>
      <View style={[styles.column, styles.rightColumn]}>
        {rightColumn.map((index) => (
          <View key={`right-${index}`} style={styles.item}>
            <ProductCardSkeleton
              width="w-full"
              customHeight={skeletonHeight}
              index={index}
              showProfile={showProfile}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  column: {
    flex: 1,
  },
  rightColumn: {
    marginLeft: 8,
  },
  item: {
    marginVertical: 8,
  },
});

export default ProductsGridSkeletonLoader;

