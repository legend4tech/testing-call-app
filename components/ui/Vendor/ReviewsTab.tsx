import React, { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import EmptyReview from '@/components/icons/EmptyReview';
import Reviews from './Reviews';

interface ReviewsTabProps {
  // Data
  reviews?: any[];
  
  // Styling
  emptyStateMarginTop?: number;
  contentContainerStyle?: any;
  emptyStateText?: string;
}

const ReviewsTab: React.FC<ReviewsTabProps> = ({
  reviews = [],
  emptyStateMarginTop = 100,
  contentContainerStyle,
  emptyStateText = "No reviews yet. Check back soon.",
}) => {
  const hasReviews = useMemo(() => {
    if (Array.isArray(reviews)) {
      return reviews.length > 0;
    }
    // Handle case where reviews might be an object with a reviews array
    return reviews?.reviews && Array.isArray(reviews.reviews) && reviews.reviews.length > 0;
  }, [reviews]);

  const reviewsData = useMemo(() => {
    if (Array.isArray(reviews)) {
      return reviews;
    }
    return reviews?.reviews || [];
  }, [reviews]);

  return (
    <View style={{ flex: 1 }}>
      {hasReviews ? (
        <FlatList
          data={reviewsData}
          contentContainerStyle={[
            { paddingBottom: 100, paddingHorizontal: 16 },
            contentContainerStyle,
          ]}
          renderItem={({ item }) => <Reviews rev={item} />}
          keyExtractor={(item, index) => item?.id || `review-${index}`}
          showsVerticalScrollIndicator={false}
          refreshControl={undefined}
        />
      ) : (
        <View style={{ alignItems: 'center', marginTop: emptyStateMarginTop, gap: 12 }}>
          <EmptyReview />
          <Typography size={16} color="#F7F7F7">
            {emptyStateText}
          </Typography>
        </View>
      )}
    </View>
  );
};

export default React.memo(ReviewsTab);



