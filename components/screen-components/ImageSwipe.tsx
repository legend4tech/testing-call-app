import React from 'react';
import { View, Image, Dimensions, StyleSheet } from 'react-native';
import Swiper from 'react-native-deck-swiper';

const { width } = Dimensions.get('window');

type ImageType = {
  uri: string;
};

type Props = {
  images: ImageType[];
};

const ImageSwipe = ({ images }: Props) => {
  return (
  <View style={{ flex: 1 }}>
      <Swiper
        cards={images}
        renderCard={(card) => (
          <View style={styles.card}>
            <Image source={{ uri: card.uri }} style={styles.image} />
          </View>
        )}
        cardIndex={0}
        backgroundColor="transparent"
        stackSize={3}
        infinite
        showSecondCard
          horizontalSwipe={true}
  verticalSwipe={false}    // disables vertical swipes
  disableTopSwipe
        stackSeparation={-10} // tighter stack effect
        disableBottomSwipe
      
     
       
  onSwipedLeft={(idx) => console.log("left swipe", idx)}
  onSwipedRight={(idx) => console.log("right swipe", idx)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width * 0.9,
    alignSelf: 'center',
    marginTop: 16,
  },
  card: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1e1e1e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default ImageSwipe;
