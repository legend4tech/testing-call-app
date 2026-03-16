import Typography from '@/components/formatting/Typography';
import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { useCall } from '@/contexts/CallContext';
import { RootState } from '@/redux/store';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { ImageBackground, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

const PersistentCallBar = () => {
  const { callActive, callDuration, isConnected, callMetadata } = useCall();
  const { displayParticipantName, otherParticipant, channel_id, token, callStatus } = useSelector((state: RootState) => state.call);
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // Format call duration as MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get participant name
  const participantName = displayParticipantName || 
    otherParticipant?.name || 
    otherParticipant?.full_name || 
    'Call in progress';

  // Don't render if no active call
  if (!channel_id) {
    return null;
  }
  
  // CRITICAL: Never show PersistentCallBar on CallInProgress screen
  const isOnCallInProgress = pathname.includes('CallInProgress');
  if (isOnCallInProgress) {
    return null;
  }
  
  // Only show if call is in ringing or answered state (not null/ended)
  if (callStatus !== 'ringing' && callStatus !== 'answered') {
    return null;
  }
  
  // Check if user is on other call-related screens
  const isOnCallRequest = pathname.includes('CallRequest');
  const isOnIncomingCall = pathname.includes('IncomingCall');
  
  // Show PersistentCallBar ONLY when user leaves the call screens:
  // - If call is ringing: show when NOT on CallRequest or IncomingCall
  // - If call is answered: show when NOT on any call screen (already checked CallInProgress above)
  if (callStatus === 'ringing' && (isOnCallRequest || isOnIncomingCall)) {
    return null; // Hide when on CallRequest or IncomingCall during ringing
  }
  
  // Show the bar when user has left the call screens

  const handlePress = () => {
    // Get channel_id and token from Redux or callMetadata
    const callChannelId = channel_id || callMetadata?.channelId;
    const callToken = token || callMetadata?.token;

    console.log('📞 PersistentCallBar navigation:', {
      channel_id: callChannelId,
      hasToken: !!callToken,
      fromRedux: { channel_id, token },
      fromMetadata: { channelId: callMetadata?.channelId, token: callMetadata?.token },
    });

    if (!callChannelId) {
      console.error('❌ Missing channel_id. Cannot navigate to CallInProgress.');
      return;
    }

    // Navigate to CallInProgress screen with required params
    router.push({
      pathname: '/(buy)/CallInProgress',
      params: {
        channel_id: callChannelId,
        ...(callToken && { token: callToken }),
        // Pass participant data if available
        ...(otherParticipant && {
          callData: JSON.stringify({
            participant_profiles: [
              {
                user_id: otherParticipant.user_id,
                name: otherParticipant.name,
                full_name: otherParticipant.full_name,
                profile_image_url: otherParticipant.profile_image_url,
              }
            ]
          })
        }),
      },
    });
  };

  return (
    <ImageBackground 
      source={images.callBg}
      style={[
        styles.container,
        { 
          paddingTop: insets.top,
        }
      ]}
      resizeMode="cover"
    >
      <TouchableOpacity 
        onPress={handlePress}
        activeOpacity={0.7}
        style={styles.content}
      >
        <View style={styles.centerSection}>
      
          <View style={styles.textContainer}>
            <Typography 
              size={14} 
              weight="600" 
              color={Colors.white.main}
              numberOfLines={1}
            >
              {participantName}
            </Typography>
            <Typography 
              size={12} 
              weight="400" 
              color={Colors.gray.medium}
            >
              {isConnected ? formatDuration(callDuration) : 'Connecting...'}
            </Typography>
          </View>
        </View>
    
      </TouchableOpacity>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    // backgroundColor removed - using image background instead
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    position: 'relative',
  },
  centerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 12,
  },
  textContainer: {
    alignItems: 'center',
  },
  chevron: {
    position: 'absolute',
    right: 16,
  },
});

export default PersistentCallBar;

