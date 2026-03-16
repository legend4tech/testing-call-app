import MessageDropdown from '@/components/chats/MessageDropdown';
import MessageStatusIndicator, { MessageStatus } from '@/components/chats/MessageStatusIndicator';
import Typography from '@/components/formatting/Typography';
import { CopyIcon } from '@/components/icons/CopyIcon';
import { DeleteIcon } from '@/components/icons/DeleteIcon';
import { EditIcon } from '@/components/icons/EditIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { ReplyIconNew } from '@/components/icons/ReplyIconNew';
import { SendIcon } from '@/components/icons/SendIcon';
import { chatDB } from '@/services/database/chatDatabase';
import { audioManager } from '@/utils/audioManager';
import { Ionicons } from '@expo/vector-icons';
import {
    Waveform,
    type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TouchableOpacity, View } from 'react-native';

interface AudioPlayerProps {
  msg: any;
  isCurrentUser?: boolean;
  status?: MessageStatus;
  onForward?: () => void;
  onDelete?: () => void;
  onReply?: () => void;
  onCopy?: () => void;
  onEdit?: () => void;
  onStatus?: () => void;
  onDownloadComplete?: (messageId: string, localPath: string) => void;
  currentUserId?: string;
  onLongPressStart?: (messageId: string, layout: { x: number; y: number; width: number; height: number }) => Promise<void> | void;
}

const PLAYBACK_SPEEDS = [1.0, 1.5, 2.0];

const AudioPlayer: React.FC<AudioPlayerProps> = ({ msg, isCurrentUser, status, onForward, onDelete, onReply, onCopy, onEdit, onStatus, onDownloadComplete, currentUserId, onLongPressStart }) => {
  // Generate stable ID for this audio player based only on message ID (no random component)
  // This ensures the same message always has the same player ID, preventing duplicates
  const playerId = useMemo(() => {
    const msgId = msg._id || msg.id || msg?.messageData?.id;
    return `audio-${msgId}`;
  }, [msg]);

  // Determine if message is from current user
  const isUser = isCurrentUser !== undefined
    ? isCurrentUser
    : (msg.sender === 'user' || msg.user?._id === '1');

  // Check if message is forwarded
  const isForwarded = (msg as any).is_forwarded || (msg as any).messageData?.is_forwarded;

  // Dropdown state
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<View>(null);
  const [containerLayout, setContainerLayout] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  // Generate menu items - all 6 options matching the design
  const menuItems = useMemo(() => {
    const items: any[] = [];
    
    // Reply - available for all messages
    if (onReply) {
      items.push({
        text: 'Reply',
        iconComponent: ReplyIconNew, // Custom SVG reply icon
        onPress: () => {
          onReply();
          setShowDropdown(false);
        },
      });
    }
    
    // Forward - available for all messages
    if (onForward) {
      items.push({
        text: 'Forward',
        iconComponent: SendIcon, // Use SendIcon from GiftedChat input
        onPress: () => {
          onForward();
          setShowDropdown(false);
        },
      });
    }
    
    // Status - show message status with special styling
    if (onStatus) {
      items.push({
        text: 'Status',
        icon: 'information-circle-outline',
        isStatus: true,
        onPress: () => {
          onStatus();
          setShowDropdown(false);
        },
      });
    }
    
    // Copy - available for audio messages (can copy audio link/info)
    if (onCopy) {
      items.push({
        text: 'Copy',
        iconComponent: CopyIcon, // Use CopyIcon SVG
        onPress: () => {
          onCopy();
          setShowDropdown(false);
        },
      });
    }
    
    // Edit - available for current user's messages
    if (onEdit) {
      items.push({
        text: 'Edit',
        iconComponent: EditIcon, // Use EditIcon SVG with #F7F7F7 color
        onPress: () => {
          onEdit();
          setShowDropdown(false);
        },
      });
    }
    
    // Delete - available for all messages
    if (onDelete) {
      items.push({
        text: 'Delete',
        iconComponent: DeleteIcon, // Use DeleteIcon SVG with #F7F7F7 color
        isDestructive: true,
        onPress: () => {
          onDelete();
          setShowDropdown(false);
        },
      });
    }
    
    return items;
  }, [onForward, onDelete, onReply, onCopy, onEdit, onStatus]);

  // Handle long press
  const handleLongPress = useCallback(async () => {
    // Haptic feedback on long press (WhatsApp-like)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    console.log('🎯 AudioPlayer long-press triggered');
    console.log('🎯 Menu items:', menuItems.length);
    
    if (containerRef.current) {
      containerRef.current.measureInWindow(async (x, y, width, height) => {
        console.log('🎯 Measured layout:', { x, y, width, height });
        const layout = { x, y, width, height };
        const messageId = msg._id || msg.id || msg?.messageData?.id;
        
        // Call onLongPressStart callback to scroll message up if needed
        let offset = 0;
        if (onLongPressStart) {
          // Calculate scroll offset before scrolling
          const { height: SCREEN_HEIGHT } = require('react-native').Dimensions.get('window');
          const dropdownHeight = 300;
          const spaceNeeded = layout.height + dropdownHeight + 120;
          const availableSpace = SCREEN_HEIGHT - layout.y;
          
          if (availableSpace < spaceNeeded) {
            offset = spaceNeeded - availableSpace + 80;
          }
          
          await onLongPressStart(String(messageId), layout);
        }
        
        // Set scroll offset for animation
        setScrollOffset(offset);
        
        // Set layout and show dropdown after scrolling (if any)
        setContainerLayout(layout);
        setShowDropdown(true);
        console.log('🎯 Dropdown should be visible now');
      });
    } else {
      console.log('🎯 No container ref, showing dropdown anyway');
      setScrollOffset(0);
      setShowDropdown(true);
    }
  }, [menuItems, msg, onLongPressStart]);

  // Extract audio metadata - handle both string format and duration_seconds (number)
  const duration = useMemo(() => {
    // Try string format from message data
    const durationStr = msg.data?.duration || msg.duration || msg?.messageData?.duration;
    if (durationStr && typeof durationStr === 'string' && durationStr !== '0:00') {
      return durationStr;
    }
    
    // Try duration_seconds (number) and convert to string format
    const durationSeconds = msg.data?.duration_seconds || 
                           msg.duration_seconds || 
                           msg?.messageData?.duration_seconds;
    if (durationSeconds && typeof durationSeconds === 'number' && durationSeconds > 0) {
      const minutes = Math.floor(durationSeconds / 60);
      const seconds = Math.floor(durationSeconds % 60);
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // Fallback: Return '0:00' if no duration available (will be updated when audio loads)
    return '0:00';
  }, [msg]);
  const isMp3 = msg.data?.isMp3 || msg?.messageData?.isMp3 || false;

  // Resolve audio source - prioritize local path for better performance
  // For sent messages, preserve original recording file path for waveform
  const sourceUri = useMemo(() => {
    const localPath = msg.data?.local_file_path ||
      msg.local_file_path ||
      msg?.messageData?.local_file_path;
    
    const originalFileUrl = isUser && msg.data?.file_url && 
      msg.data.file_url.startsWith('file://') ? msg.data.file_url : null;
    
    const remoteUrl = msg.data?.file_url ||
      msg.file_url ||
      msg?.messageData?.file_url;

    // Priority: local_file_path > original recording file > remote URL
    const uri = localPath || originalFileUrl || remoteUrl || '';
    return uri;
  }, [msg, isUser]);

  // Audio playback state
  const soundRef = useRef<Audio.Sound | null>(null);
  const justStartedPlayingRef = useRef<number | null>(null); // Track when playback just started
  const statusCheckIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0); // Index in PLAYBACK_SPEEDS array
  const [hasError, setHasError] = useState(false);
  const [position, setPosition] = useState(0);
  const [durationMs, setDurationMs] = useState<number | undefined>(undefined);

  // Local file path for playback and waveform
  const [localFilePath, setLocalFilePath] = useState<string | null>(() => {
    // Initialize from message data if available
    const cachedPath = msg.data?.local_file_path ||
      msg.local_file_path ||
      msg?.messageData?.local_file_path;
    
    // For sent messages, also check if original recording file exists
    const originalFile = isUser && msg.data?.file_url && 
      msg.data.file_url.startsWith('file://') ? msg.data.file_url : null;
    
    return cachedPath || originalFile || null;
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);

  // Waveform ref (for visualization only, not playback)
  const waveformRef = useRef<IWaveformRef>(null);

  // Download remote audio file to local storage (WhatsApp-style: user-initiated)
  const downloadAudioFile = useCallback(async (remoteUrl: string, messageId: string) => {
    try {
      setIsDownloading(true);

      // Create audio directory if it doesn't exist
      const audioDir = `${FileSystem.documentDirectory}audio/`;
      const dirInfo = await FileSystem.getInfoAsync(audioDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(audioDir, { intermediates: true });
      }

      // Download file
      const fileName = `${messageId}.m4a`;
      const localUri = `${audioDir}${fileName}`;

      // Check if file already exists
      const existingFile = await FileSystem.getInfoAsync(localUri);
      if (existingFile.exists) {
        console.log('✅ Audio file already exists locally:', localUri);
        setLocalFilePath(localUri);
        setHasDownloaded(true);
        
        // Update database if needed
        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.setLocalPath(messageId, currentUserId, localUri);
          } catch (dbError) {
            console.warn('⚠️ Failed to update database with local path:', dbError);
          }
        }
        
        // Notify parent component
        if (onDownloadComplete) {
          onDownloadComplete(messageId, localUri);
        }
        
        return localUri;
      }

      console.log('📥 Downloading audio file:', remoteUrl);
      const downloadResult = await FileSystem.downloadAsync(remoteUrl, localUri);

      if (downloadResult.status === 200) {
        console.log('✅ Audio downloaded successfully:', downloadResult.uri);
        setLocalFilePath(downloadResult.uri);
        setHasDownloaded(true);
        
        // Save to database
        if (currentUserId) {
          try {
            await chatDB.initialize();
            await chatDB.setLocalPath(messageId, currentUserId, downloadResult.uri);
            console.log('💾 Local path saved to database');
          } catch (dbError) {
            console.error('❌ Failed to save local path to database:', dbError);
          }
        }
        
        // Notify parent component
        if (onDownloadComplete) {
          onDownloadComplete(messageId, downloadResult.uri);
        }
        
        return downloadResult.uri;
      } else {
        console.error('❌ Download failed with status:', downloadResult.status);
        Alert.alert('Download Failed', 'Could not download audio file. Please try again.');
        return null;
      }
    } catch (error) {
      console.error('❌ Error downloading audio:', error);
      Alert.alert('Download Failed', 'Could not download audio file. Please check your connection and try again.');
      return null;
    } finally {
      setIsDownloading(false);
    }
  }, [currentUserId, onDownloadComplete]);

  // Handle download button press (WhatsApp-style: user-initiated download)
  const handleDownload = useCallback(async () => {
    const remoteUrl = msg.data?.file_url ||
      msg.file_url ||
      msg?.messageData?.file_url;
      const messageId = msg._id || msg.id || msg?.messageData?.id;

    if (!remoteUrl || !messageId) {
      Alert.alert('Error', 'Audio file URL not available');
      return;
    }

    if (localFilePath) {
      // Already downloaded
      return;
    }

    await downloadAudioFile(remoteUrl, messageId);
  }, [msg, localFilePath, downloadAudioFile]);

  // Check if local file exists when component mounts
  useEffect(() => {
    const checkLocalFile = async () => {
      if (localFilePath) {
        // Verify file still exists
        const fileInfo = await FileSystem.getInfoAsync(localFilePath);
        if (fileInfo.exists) {
          setHasDownloaded(true);
        } else {
          // File was deleted, clear the path
          setLocalFilePath(null);
          setHasDownloaded(false);
        }
      } else {
        // Check if we have a local path in message data but file doesn't exist
        const msgLocalPath = msg.data?.local_file_path ||
          msg.local_file_path ||
          msg?.messageData?.local_file_path;
        
        // For sent messages, also check original recording file
        const originalFile = isUser && msg.data?.file_url && 
          msg.data.file_url.startsWith('file://') ? msg.data.file_url : null;
        
        // Try cached path first
        if (msgLocalPath) {
          const fileInfo = await FileSystem.getInfoAsync(msgLocalPath);
          if (fileInfo.exists) {
            setLocalFilePath(msgLocalPath);
            setHasDownloaded(true);
            return;
          }
        }
        
        // Try original file for sent messages
        if (originalFile) {
          const fileInfo = await FileSystem.getInfoAsync(originalFile);
          if (fileInfo.exists) {
            setLocalFilePath(originalFile);
            setHasDownloaded(true);
          }
        }
      }
    };

    checkLocalFile();
  }, [msg, localFilePath, isUser]);

  // Load audio metadata (duration) on mount if we have a local file or sourceUri
  // This allows us to show duration without requiring user to click play
  useEffect(() => {
    const loadDuration = async () => {
      // Only load if we don't already have durationMs and we have a source
      if (durationMs || !sourceUri) return;
      
      // Prefer local file for faster loading
      const audioUri = localFilePath || sourceUri;
      if (!audioUri) return;
      
      try {
        console.log('📊 [AudioPlayer] Loading duration metadata for:', audioUri.substring(0, 100));
        
        // Create sound object without playing to get metadata
        const { sound, status } = await Audio.Sound.createAsync(
          { uri: audioUri },
          { shouldPlay: false }
        );
        
        if (status.isLoaded && status.durationMillis) {
          console.log('✅ [AudioPlayer] Duration loaded from metadata:', status.durationMillis);
          setDurationMs(status.durationMillis);
        }
        
        // Immediately unload to free resources (we only needed the metadata)
        await sound.unloadAsync();
      } catch (error) {
        console.warn('⚠️ [AudioPlayer] Failed to load duration metadata:', error);
        // Don't set error state - this is just for metadata, not critical
      }
    };
    
    loadDuration();
  }, [sourceUri, localFilePath, durationMs]);

  // Cleanup audio on unmount
  const unloadSound = useCallback(async () => {
    // Clear status check interval
    if (statusCheckIntervalRef.current) {
      clearInterval(statusCheckIntervalRef.current);
      statusCheckIntervalRef.current = null;
    }
    
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync();
      } catch (e) {
        console.warn('Error unloading sound:', e);
      }
      soundRef.current = null;
    }
    justStartedPlayingRef.current = null;
    setIsPlaying(false);
    setPosition(0);
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup: unload sound and clear from audioManager when component unmounts
      unloadSound();
      // Clear from audioManager to prevent duplicate instances
      audioManager.clearCurrent(playerId);
    };
  }, [unloadSound, playerId]);

  // Callback for audioManager to stop this player externally
  const handleExternalStop = useCallback(async () => {
    setIsPlaying(false);
    console.log(`🎵 [${playerId}] Stopped by audioManager`);
  }, [playerId]);

  // Handle play/pause
  const onPlayPause = useCallback(async () => {
    console.log('🎵 onPlayPause called. sourceUri:', sourceUri);
    console.log('🎵 hasError:', hasError, 'isLoading:', isLoading);

    if (!sourceUri || hasError) {
      if (!sourceUri) {
        console.warn('❌ No audio source available');
        Alert.alert('Error', 'No audio file available to play.');
      }
      return;
    }

    try {
      setIsLoading(true);
      setHasError(false);

      // If already loaded, toggle play/pause
      if (soundRef.current) {
        console.log('🎵 Sound already loaded, toggling play/pause');
        const status = await soundRef.current.getStatusAsync();
        console.log('🎵 Current status:', status);

        if (status.isLoaded) {
          // Update duration if available from status
          if (status.durationMillis && !durationMs) {
            setDurationMs(status.durationMillis);
            console.log('✅ Duration updated from loaded sound:', status.durationMillis);
          }
          if (status.isPlaying) {
            console.log('🎵 Pausing audio');
            // Clear status check interval when pausing
            if (statusCheckIntervalRef.current) {
              clearInterval(statusCheckIntervalRef.current);
              statusCheckIntervalRef.current = null;
            }
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
            justStartedPlayingRef.current = null;
            // Clear from audioManager when user pauses
            audioManager.clearCurrent(playerId);
          } else {
            console.log('🎵 Resuming audio');
            
            // Check if audio has finished - if so, reset to start
            if (status.didJustFinish || 
                (status.positionMillis !== undefined && 
                 status.durationMillis !== undefined && 
                 status.positionMillis >= status.durationMillis - 100)) {
              console.log('🎵 Audio finished, resetting to start');
              await soundRef.current.setPositionAsync(0);
              setPosition(0);
            }
            
            // Set up playback status updates (in case handler was lost)
            soundRef.current.setOnPlaybackStatusUpdate((st) => {
              if (!st.isLoaded) return;

              if (st.positionMillis !== undefined) {
                setPosition(st.positionMillis / 1000);
              }
              if (st.durationMillis !== undefined) {
                setDurationMs(st.durationMillis);
              }
              
              // Check if playback actually stopped (either finished or paused)
              if (!st.isPlaying && isPlaying) {
                // Audio stopped playing - reset state
                console.log('🎵 Audio stopped playing (resume path), resetting state');
                setIsPlaying(false);
                justStartedPlayingRef.current = null;
                
                // If it finished (at the end), reset position
                if (st.didJustFinish || 
                    (st.positionMillis !== undefined && 
                     st.durationMillis !== undefined &&
                     st.positionMillis >= st.durationMillis - 100)) {
                  console.log('🎵 Playback finished (resume path), resetting position');
                  // Clear status check interval
                  if (statusCheckIntervalRef.current) {
                    clearInterval(statusCheckIntervalRef.current);
                    statusCheckIntervalRef.current = null;
                  }
                  setPosition(0);
                  soundRef.current?.setPositionAsync(0).catch((e: any) => {
                    console.warn('Failed to reset position:', e);
                  });
                  // Clear from audioManager when playback finishes
                  audioManager.clearCurrent(playerId);
                }
              }
              
              // Handle didJustFinish event
              if (st.didJustFinish && st.isPlaying === false) {
                // Ignore finish events that happen within 200ms of starting playback
                const timeSinceStart = justStartedPlayingRef.current 
                  ? Date.now() - justStartedPlayingRef.current 
                  : Infinity;
                
                if (timeSinceStart < 200) {
                  console.log('🎵 Ignoring immediate finish event (likely stale)');
                  return;
                }
                
                // Double-check: make sure position is actually at/near the end
                const isAtEnd = st.positionMillis !== undefined && 
                               st.durationMillis !== undefined &&
                               st.positionMillis >= st.durationMillis - 100;
                
                if (isAtEnd) {
                  console.log('🎵 Playback finished (resume path)');
                  // Clear status check interval
                  if (statusCheckIntervalRef.current) {
                    clearInterval(statusCheckIntervalRef.current);
                    statusCheckIntervalRef.current = null;
                  }
                  setIsPlaying(false);
                  setPosition(0);
                  soundRef.current?.setPositionAsync(0).catch((e: any) => {
                    console.warn('Failed to reset position:', e);
                  });
                  justStartedPlayingRef.current = null;
                  // Clear from audioManager when playback finishes
                  audioManager.clearCurrent(playerId);
                }
              }
            });
            
            // Register with audioManager before playing (will stop others)
            await audioManager.playAudio(playerId, soundRef.current, handleExternalStop);
            await soundRef.current.playAsync();
            setIsPlaying(true);
            // Mark that we just started playing (ignore finish events for 200ms)
            justStartedPlayingRef.current = Date.now();
            
            // Set up periodic status check for resume path
            if (statusCheckIntervalRef.current) {
              clearInterval(statusCheckIntervalRef.current);
            }
            statusCheckIntervalRef.current = setInterval(async () => {
              if (soundRef.current && isPlaying) {
                try {
                  const status = await soundRef.current.getStatusAsync();
                  if (status.isLoaded) {
                    // If audio is not playing but we think it should be, reset state
                    if (!status.isPlaying && isPlaying) {
                      console.log('🎵 Status check (resume): Audio not playing but state says it is, resetting');
                      setIsPlaying(false);
                      setPosition(0);
                      justStartedPlayingRef.current = null;
                      audioManager.clearCurrent(playerId);
                      
                      // Reset position if at end
                      if (status.positionMillis !== undefined && 
                          status.durationMillis !== undefined &&
                          status.positionMillis >= status.durationMillis - 100) {
                        await soundRef.current.setPositionAsync(0);
                      }
                    }
                    
                    // Update position from status
                    if (status.positionMillis !== undefined) {
                      setPosition(status.positionMillis / 1000);
                    }
                  }
                } catch (error) {
                  console.warn('Error checking playback status (resume):', error);
                }
              }
            }, 500); // Check every 500ms
          }
          setIsLoading(false);
          return;
        }
      }

      // Load and play - prioritize local file for instant playback
      const loadStartTime = Date.now();
      const audioUri = localFilePath || sourceUri; // Use local file if available
      const isRemoteFile = audioUri.startsWith('http');
      console.log('🎵 Loading NEW audio from:', isRemoteFile ? 'REMOTE SERVER' : 'LOCAL STORAGE');
      console.log('🎵 Full URI:', audioUri);
      console.log('🎵 Audio type:', isRemoteFile ? `Remote (${audioUri.split('.').pop()})` : 'Local file');

      // For remote files, test if URL is accessible first
      if (isRemoteFile) {
        try {
          console.log('🔍 Testing if remote URL is accessible...');
          const testResponse = await fetch(audioUri, { method: 'HEAD' });
          console.log('🔍 URL test response:', testResponse.status, testResponse.statusText);

          if (!testResponse.ok) {
            throw new Error(`File not accessible: ${testResponse.status} ${testResponse.statusText}`);
          }
          console.log('✅ URL is accessible');
        } catch (fetchError: any) {
          console.error('❌ URL accessibility test failed:', fetchError);
          throw new Error(`Cannot access audio file: ${fetchError.message}`);
        }
      }

      // Configure audio mode for playback

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        interruptionModeAndroid: 1, // DO_NOT_MIX
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        interruptionModeIOS: 1, // DO_NOT_MIX
        playsInSilentModeIOS: true,
      });


      // Add timeout for remote files to prevent indefinite loading
      let loadPromise = Audio.Sound.createAsync(
        { uri: audioUri }, // Use local file if available
        {
          shouldPlay: false, // Don't auto-play yet
          rate: PLAYBACK_SPEEDS[currentSpeed],
        }
      );

      // Create timeout promise (30 seconds for remote files)
      let timeoutPromise: Promise<never> | null = null;
      if (isRemoteFile) {
        timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Audio download timeout (30s)')), 30000)
        );
      }

      const { sound, status } = await (timeoutPromise
        ? Promise.race([loadPromise, timeoutPromise])
        : loadPromise) as any;

      const loadTime = Date.now() - loadStartTime;
      console.log(`✅ Sound created in ${loadTime}ms`);
      console.log('✅ Sound status:', status);

      if (isRemoteFile) {
        console.log(`📥 Remote audio loaded successfully in ${(loadTime / 1000).toFixed(1)}s`);
      }

      soundRef.current = sound;

      if (status.isLoaded && status.durationMillis) {
        setDurationMs(status.durationMillis);
        console.log('✅ Duration set:', status.durationMillis);
      }

      // Register with audioManager BEFORE starting playback (will stop others)
      await audioManager.playAudio(playerId, sound, handleExternalStop);

      // Now start playback
      await sound.playAsync();
      setIsPlaying(true);
      setIsLoading(false);
      // Mark that we just started playing (ignore finish events for 200ms)
      justStartedPlayingRef.current = Date.now();
      
      // Set up periodic status check to catch cases where status updates might be missed
      if (statusCheckIntervalRef.current) {
        clearInterval(statusCheckIntervalRef.current);
      }
      statusCheckIntervalRef.current = setInterval(async () => {
        if (soundRef.current && isPlaying) {
          try {
            const status = await soundRef.current.getStatusAsync();
            if (status.isLoaded) {
              // If audio is not playing but we think it should be, reset state
              if (!status.isPlaying && isPlaying) {
                console.log('🎵 Status check: Audio not playing but state says it is, resetting');
                setIsPlaying(false);
                setPosition(0);
                justStartedPlayingRef.current = null;
                audioManager.clearCurrent(playerId);
                
                // Reset position if at end
                if (status.positionMillis !== undefined && 
                    status.durationMillis !== undefined &&
                    status.positionMillis >= status.durationMillis - 100) {
                  await soundRef.current.setPositionAsync(0);
                }
              }
              
              // Update position from status
              if (status.positionMillis !== undefined) {
                setPosition(status.positionMillis / 1000);
              }
            }
          } catch (error) {
            console.warn('Error checking playback status:', error);
          }
        }
      }, 500); // Check every 500ms

      // Set up playback status updates
      sound.setOnPlaybackStatusUpdate((st: any) => {
        if (!st.isLoaded) return;

        if (st.positionMillis !== undefined) {
          setPosition(st.positionMillis / 1000);
        }
        if (st.durationMillis !== undefined) {
          setDurationMs(st.durationMillis);
        }
        
        // Check if playback actually stopped (either finished or paused)
        if (!st.isPlaying && isPlaying) {
          // Audio stopped playing - reset state
          console.log('🎵 Audio stopped playing, resetting state');
          setIsPlaying(false);
          justStartedPlayingRef.current = null;
          
          // If it finished (at the end), reset position
          if (st.didJustFinish || 
              (st.positionMillis !== undefined && 
               st.durationMillis !== undefined &&
               st.positionMillis >= st.durationMillis - 100)) {
            console.log('🎵 Playback finished, resetting position');
            // Clear status check interval
            if (statusCheckIntervalRef.current) {
              clearInterval(statusCheckIntervalRef.current);
              statusCheckIntervalRef.current = null;
            }
            setPosition(0);
            soundRef.current?.setPositionAsync(0).catch((e: any) => {
              console.warn('Failed to reset position:', e);
            });
            // Clear from audioManager when playback finishes
            audioManager.clearCurrent(playerId);
          }
        }
        
        // Handle didJustFinish event
        if (st.didJustFinish) {
          // Ignore finish events that happen within 200ms of starting playback
          const timeSinceStart = justStartedPlayingRef.current 
            ? Date.now() - justStartedPlayingRef.current 
            : Infinity;
          
          if (timeSinceStart < 200) {
            console.log('🎵 Ignoring immediate finish event (likely stale)');
            return;
          }
          
          // Double-check: make sure position is actually at/near the end
          const isAtEnd = st.positionMillis !== undefined && 
                         st.durationMillis !== undefined &&
                         st.positionMillis >= st.durationMillis - 100;
          
          if (isAtEnd) {
            console.log('🎵 Playback finished via didJustFinish');
            // Clear status check interval
            if (statusCheckIntervalRef.current) {
              clearInterval(statusCheckIntervalRef.current);
              statusCheckIntervalRef.current = null;
            }
          setIsPlaying(false);
          setPosition(0);
            soundRef.current?.setPositionAsync(0).catch((e: any) => {
              console.warn('Failed to reset position:', e);
            });
            justStartedPlayingRef.current = null;
          // Clear from audioManager when playback finishes
          audioManager.clearCurrent(playerId);
          }
        }
      });

      console.log('✅ Audio loaded and playing successfully');
    } catch (error: any) {
      const isRemote = (localFilePath || sourceUri).startsWith('http');



      setHasError(true);
      setIsPlaying(false);
      setIsLoading(false);

      // Provide specific error messages based on error type
      let errorMessage = 'Failed to play audio';
      let errorDetails = error?.message || 'Unknown error';

      if (isRemote) {
        if (error?.message?.includes('Network') || error?.message?.includes('network')) {
          errorMessage = 'Network Error';
          errorDetails = 'Cannot download audio file. Check your internet connection.';
        } else if (error?.message?.includes('404') || error?.message?.includes('not found')) {
          errorMessage = 'File Not Found';
          errorDetails = 'Audio file not available on server.';
        } else if (error?.message?.includes('timeout') || error?.message?.includes('Timeout')) {
          errorMessage = 'Download Timeout';
          errorDetails = 'Audio file is taking too long to download.';
        } else if (error?.message?.includes('CORS')) {
          errorMessage = 'Access Denied';
          errorDetails = 'Cannot access audio file from server (CORS issue).';
        } else {
          errorDetails = `Remote file error: ${error?.message || 'Unknown'}`;
        }
      }

      // Show user-friendly error
      Alert.alert(
        errorMessage,
        errorDetails,
        [{ text: 'OK' }]
      );
    }
  }, [sourceUri, hasError, currentSpeed, playerId, handleExternalStop]);

  // Handle playback speed change
  const onSpeedChange = useCallback(async () => {
    const nextSpeedIndex = (currentSpeed + 1) % PLAYBACK_SPEEDS.length;
    const nextSpeed = PLAYBACK_SPEEDS[nextSpeedIndex];

    setCurrentSpeed(nextSpeedIndex);
    console.log(`🎵 Speed changed to ${nextSpeed}x`);

    // Update playback rate if audio is currently loaded
    if (soundRef.current) {
      try {
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          await soundRef.current.setRateAsync(
            nextSpeed,
            true // shouldCorrectPitch - maintains pitch while changing speed
          );
          console.log(`✅ Playback speed applied: ${nextSpeed}x`);
        }
      } catch (error) {
        console.warn('Failed to change playback speed:', error);
      }
    }

    // Note: When audio starts playing, the speed will be applied automatically
    // via the currentSpeed state in onPlayPause
  }, [currentSpeed]);

  // Get play button icon and color
  const getPlayButtonIcon = () => {
    if (isLoading) return 'hourglass-outline';
    if (hasError) return 'alert-circle-outline';
    return isPlaying ? 'pause-circle' : 'play-circle';
  };

  const getPlayButtonColor = () => {
    if (hasError) return '#FF3B30';
    if (!sourceUri) return '#9CA3AF';
    return isUser ? '#fff' : '#8F8F8F';
  };

  return (
    <View 
      ref={containerRef}
      style={[
        styles.container,
        // When dropdown is visible, hide the original audio player (we'll show a copy above blur)
        showDropdown && {
          opacity: 0,
        }
      ]}
      onLayout={(e) => {
        const { x, y, width, height } = e.nativeEvent.layout;
        // Try to get absolute position
        if (containerRef.current) {
          containerRef.current.measureInWindow((absX, absY, absWidth, absHeight) => {
            setContainerLayout({ x: absX, y: absY, width: absWidth, height: absHeight });
          });
        } else {
          setContainerLayout({ x, y, width, height });
        }
      }}
    >
      <TouchableOpacity
        activeOpacity={1}
        onLongPress={handleLongPress}
        delayLongPress={500}
        style={{ flex: 1 }}
      >
        {/* Forwarded indicator - WhatsApp style */}
        {isForwarded && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingHorizontal: 12 }}>
            <Ionicons name="arrow-redo" size={12} color={isUser ? 'rgba(255, 255, 255, 0.7)' : '#8F8F8F'} />
            <Typography
              size={11}
              weight="500"
              color={isUser ? 'rgba(255, 255, 255, 0.7)' : '#8F8F8F'}
              style={{ marginLeft: 4 }}
            >
              Forwarded
            </Typography>
          </View>
        )}

      <View style={styles.topRow}>
        {/* Download button (WhatsApp-style) - show until first download is done */}
        {(!hasDownloaded || !localFilePath) && sourceUri && sourceUri.startsWith('http') && (
          <TouchableOpacity
            style={styles.downloadContainer}
            onPress={handleDownload}
            disabled={isDownloading}
            onLongPress={(e) => {
              e.stopPropagation();
              handleLongPress();
            }}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color={isUser ? '#fff' : '#8F8F8F'} />
            ) : (
              <Ionicons
                name="download-outline"
                size={24}
                color={isUser ? '#fff' : '#8F8F8F'}
              />
            )}
          </TouchableOpacity>
        )}
        
        {/* Play button - only show when download is not needed */}
        {(localFilePath || hasDownloaded || !sourceUri || !sourceUri.startsWith('http')) && (
        <TouchableOpacity
          style={styles.playContainer}
          onPress={onPlayPause}
          disabled={!sourceUri || isLoading}
            activeOpacity={0.7}
            onLongPress={(e) => {
              e.stopPropagation();
              handleLongPress();
            }}
        >
            <View style={[styles.playButtonCircle, !isUser && styles.playButtonCircleNoBg]}>
          {isLoading ? (
                <ActivityIndicator size="small" color={isUser ? "#141414" : "#8F8F8F"} />
          ) : (
                <>
                  {isPlaying ? (
                    <Ionicons name="pause" size={10} color={isUser ? "#141414" : "#8F8F8F"} />
                  ) : (
                    <PlayIcon width={10} height={10} color={isUser ? "#141414" : "#8F8F8F"} />
                  )}
                </>
          )}
            </View>
        </TouchableOpacity>
        )}

        <View style={[styles.waveWrapper, { flex: 1, marginHorizontal: 8 }]}>
          {sourceUri ? (
                <Waveform
                  mode="static"
                  ref={waveformRef}
                  path={localFilePath || sourceUri}
                  candleSpace={2}
                  candleWidth={4}
              waveColor={isUser ? '#fff' : '#1288FC'}
                  scrubColor="transparent"
              containerStyle={styles.waveformLibraryContainer}
            />
          ) : (
            <View style={styles.waveformPlaceholder}>
              <Typography size={12} weight='400' color={isUser ? '#fff' : '#8F8F8F'}>
                {isDownloading ? 'Loading...' : 'No audio available'}
              </Typography>
            </View>
          )}
              </View>

        <TouchableOpacity onPress={onSpeedChange} disabled={!sourceUri} style={styles.speedButton}>
          <Typography size={18} weight='400' color={isUser ? '#fff' : '#8F8F8F'}>
            {PLAYBACK_SPEEDS[currentSpeed].toFixed(1)}x
          </Typography>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        <Typography size={14} weight='500' color={isUser ? '#8F8F8F' : '#8F8F8F'}>
          {isPlaying || position > 0
            ? `${Math.floor(position / 60)}:${Math.floor(position % 60).toString().padStart(2, '0')}`
            : durationMs && durationMs > 0
              ? `${Math.floor(durationMs / 60000)}:${Math.floor((durationMs % 60000) / 1000).toString().padStart(2, '0')}`
              : duration}
        </Typography>
        <View style={styles.timeContainer}>
          <Typography size={14} weight='500' color={isUser ? "#A0CFFE" : "#8F8F8F"}>
            {msg?.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })
              : 'Invalid Date'}
          </Typography>
          {isUser && status && (
            <View style={[styles.checkmark, { paddingRight: 8 }]}>
              <MessageStatusIndicator status={status} size={14} />
            </View>
          )}
        </View>
      </View>
      </TouchableOpacity>
      
      {/* Render dropdown INSIDE the AudioPlayer container - it will slide from the component */}
      {menuItems.length > 0 && (
        <MessageDropdown
          visible={showDropdown}
          onClose={() => {
            console.log('🎯 Closing dropdown');
            setShowDropdown(false);
            setScrollOffset(0);
          }}
          options={menuItems}
          isCurrentUser={isUser}
          messageLayout={containerLayout || undefined}
          scrollOffset={scrollOffset}
          audioPlayerContent={
            // Render a copy of the audio player content to display above blur
            // Match the exact structure and styling of the original
            <View style={{ width: '100%', height: '100%' }}>
              {/* Forwarded indicator - WhatsApp style */}
              {isForwarded && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingHorizontal: 12 }}>
                  <Ionicons name="arrow-redo" size={12} color={isUser ? 'rgba(255, 255, 255, 0.7)' : '#8F8F8F'} />
                  <Typography
                    size={11}
                    weight="500"
                    color={isUser ? 'rgba(255, 255, 255, 0.7)' : '#8F8F8F'}
                    style={{ marginLeft: 4 }}
                  >
                    Forwarded
                  </Typography>
                </View>
              )}

              <View style={styles.topRow}>
                {/* Download button */}
                {(!hasDownloaded || !localFilePath) && sourceUri && sourceUri.startsWith('http') && (
                  <TouchableOpacity
                    style={styles.downloadContainer}
                    onPress={handleDownload}
                    disabled={isDownloading}
                  >
                    {isDownloading ? (
                      <ActivityIndicator size="small" color={isUser ? '#fff' : '#8F8F8F'} />
          ) : (
            <Ionicons
                        name="download-outline"
                        size={24}
                        color={isUser ? '#fff' : '#8F8F8F'}
            />
          )}
        </TouchableOpacity>
                )}
                
                {/* Play button */}
                {(localFilePath || hasDownloaded || !sourceUri || !sourceUri.startsWith('http')) && (
                  <TouchableOpacity
                    style={styles.playContainer}
                    onPress={onPlayPause}
                    disabled={!sourceUri || isLoading}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.playButtonCircle, !isUser && styles.playButtonCircleNoBg]}>
                      {isLoading ? (
                        <ActivityIndicator size="small" color={isUser ? "#141414" : "#8F8F8F"} />
                      ) : (
                        <>
                          {isPlaying ? (
                            <Ionicons name="pause" size={10} color={isUser ? "#141414" : "#8F8F8F"} />
                          ) : (
                            <PlayIcon width={10} height={10} color={isUser ? "#141414" : "#8F8F8F"} />
                          )}
                        </>
                      )}
                    </View>
                  </TouchableOpacity>
                )}

                <View style={[styles.waveWrapper, { flex: 1, marginHorizontal: 8 }]}>
                  {sourceUri ? (
                  <Waveform
                    mode="static"
                      ref={waveformRef}
                    path={localFilePath || sourceUri}
                    candleSpace={2}
                    candleWidth={4}
                    waveColor={isUser ? '#fff' : '#1288FC'}
                    scrubColor="transparent"
                      containerStyle={styles.waveformLibraryContainer}
                  />
          ) : (
            <View style={styles.waveformPlaceholder}>
              <Typography size={12} weight='400' color={isUser ? '#fff' : '#8F8F8F'}>
                {isDownloading ? 'Loading...' : 'No audio available'}
              </Typography>
            </View>
          )}
        </View>

                <TouchableOpacity onPress={onSpeedChange} disabled={!sourceUri} style={styles.speedButton}>
          <Typography size={18} weight='400' color={isUser ? '#fff' : '#8F8F8F'}>
            {PLAYBACK_SPEEDS[currentSpeed].toFixed(1)}x
          </Typography>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        <Typography size={14} weight='500' color={isUser ? '#fff' : '#8F8F8F'}>
          {isPlaying || position > 0
            ? `${Math.floor(position / 60)}:${Math.floor(position % 60).toString().padStart(2, '0')}`
            : durationMs && durationMs > 0
              ? `${Math.floor(durationMs / 60000)}:${Math.floor((durationMs % 60000) / 1000).toString().padStart(2, '0')}`
            : duration}
        </Typography>
        <View style={styles.timeContainer}>
                  <Typography size={14} weight='500' color={isUser ? "#A0CFFE" : "#8F8F8F"}>
            {msg?.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })
              : 'Invalid Date'}
          </Typography>
          {isUser && status && (
                    <View style={[styles.checkmark, { paddingRight: 8 }]}>
              <MessageStatusIndicator status={status} size={14} />
            </View>
          )}
        </View>
      </View>
            </View>
          }
        />
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 0,
    minWidth: 200,
    width: '100%', // Fill available space in parent (which is constrained to 80%)
    position: 'relative',
    overflow: 'visible', // Allow dropdown to overflow container bounds
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  downloadContainer: {
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
    height: 32,
  },
  playContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 32,
    height: 32,
  },
  playButtonCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#A0CFFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonCircleNoBg: {
    backgroundColor: 'transparent',
  },
  speedButton: {
    paddingRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    height: 32,
  },
  waveWrapper: {
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
    paddingTop: 0,
    paddingBottom: 0,
  },
  waveformContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformBase: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformPlayed: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformPlaceholder: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveformLibraryContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkmark: {
    marginLeft: 8,
  },
});

export default AudioPlayer;
