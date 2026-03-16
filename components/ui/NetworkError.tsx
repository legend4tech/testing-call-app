import React from 'react';

import { StyleSheet, TouchableOpacity, View } from 'react-native';

import Typography from '@/components/formatting/Typography';

import { Colors } from '@/constants/Colors';

import { detectNetworkError, NetworkErrorInfo } from '@/helpers/utils/networkError';

import { AntDesign } from '@expo/vector-icons';

interface NetworkErrorProps {

  error: any;

  onRetry?: () => void;

  style?: any;

  compact?: boolean;

}

const NetworkError: React.FC<NetworkErrorProps> = ({ 

  error, 

  onRetry, 

  style,

  compact = false 

}) => {

  if (!error) return null;

  const errorInfo: NetworkErrorInfo = detectNetworkError(error);

  if (compact) {

    return (

      <View style={[styles.compactContainer, style]}>

        <Typography 

          size={14} 

          weight="400" 

          style={styles.compactText}

        >

          {errorInfo.message}

        </Typography>

        {onRetry && (

          <TouchableOpacity onPress={onRetry} style={styles.retryButton}>

            <AntDesign name="reload" size={16} color={Colors.primary.main} />

            <Typography size={14} weight="500" style={styles.retryText}>

              Retry

            </Typography>

          </TouchableOpacity>

        )}

      </View>

    );

  }

  return (

    <View style={[styles.container, style]}>

      <View style={styles.content}>

        <View style={styles.iconContainer}>

          {errorInfo.type === 'offline' && (

            <Typography size={48}>📡</Typography>

          )}

          {errorInfo.type === 'timeout' && (

            <Typography size={48}>⏱️</Typography>

          )}

          {errorInfo.type === 'slow' && (

            <Typography size={48}>🐌</Typography>

          )}

          {(errorInfo.type === 'server' || errorInfo.type === 'unknown') && (

            <Typography size={48}>⚠️</Typography>

          )}

        </View>

        

        <Typography 

          size={18} 

          weight="600" 

          style={styles.title}

        >

          {errorInfo.type === 'offline' && 'No Internet Connection'}

          {errorInfo.type === 'timeout' && 'Connection Timeout'}

          {errorInfo.type === 'slow' && 'Slow Connection'}

          {errorInfo.type === 'server' && 'Server Error'}

          {errorInfo.type === 'unknown' && 'Error Loading Data'}

        </Typography>

        

        <Typography 

          size={14} 

          weight="400" 

          style={styles.message}

        >

          {errorInfo.message}

        </Typography>

        {onRetry && errorInfo.canRetry && (

          <TouchableOpacity 

            onPress={onRetry} 

            style={styles.retryButton}

            activeOpacity={0.7}

          >

            <AntDesign name="reload" size={20} color={Colors.white.main} />

            <Typography size={16} weight="600" style={styles.retryText}>

              Try Again

            </Typography>

          </TouchableOpacity>

        )}

      </View>

    </View>

  );

};

const styles = StyleSheet.create({

  container: {

    flex: 1,

    justifyContent: 'center',

    alignItems: 'center',

    padding: 24,

    backgroundColor: Colors.primary.main,

    minHeight: 300,

  },

  content: {

    alignItems: 'center',

    maxWidth: 300,

  },

  iconContainer: {

    marginBottom: 16,

  },

  title: {

    color: Colors.white.main,

    textAlign: 'center',

    marginBottom: 8,

  },

  message: {

    color: Colors.white.mediumLight,

    textAlign: 'center',

    marginBottom: 24,

    lineHeight: 20,

  },

  retryButton: {

    flexDirection: 'row',

    alignItems: 'center',



    paddingHorizontal: 24,

    paddingVertical: 12,

    borderRadius: 8,

    gap: 8,

  },

  retryText: {

    color: Colors.white.main,

  },

  compactContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',



    padding: 12,

    borderRadius: 8,

    marginVertical: 8,

  },

  compactText: {



    flex: 1,

    marginRight: 12,

  },

});

export default NetworkError;


