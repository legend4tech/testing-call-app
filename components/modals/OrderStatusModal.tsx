import AppButton from '@/components/buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import { Colors } from '@/constants/Colors';
import { OrderStatus } from '@/hooks/orders/useUpdateOrderStatus';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface OrderStatusOption {
  value: OrderStatus;
  label: string;
  description?: string;
}

interface OrderStatusModalProps {
  visible: boolean;
  onClose: () => void;
  currentStatus: string;
  onSelectStatus: (status: OrderStatus) => void;
  isLoading?: boolean;
}

const OrderStatusModal: React.FC<OrderStatusModalProps> = ({
  visible,
  onClose,
  currentStatus,
  onSelectStatus,
  isLoading = false,
}) => {
  // Get the next available status based on current status
  const getNextStatus = (): OrderStatusOption | null => {
    // Define status flow
    if (currentStatus === 'payment_confirmed') {
      return {
        value: 'packaged',
        label: 'Packaged & out for delivery',
        description: 'Order has been packaged and is ready for delivery',
      };
    }
    
    if (currentStatus === 'packaged') {
      return {
        value: 'ready_for_delivery',
        label: 'Ready for Delivery',
        description: 'Order is ready to be delivered',
      };
    }
    
    if (currentStatus === 'ready_for_delivery') {
      return {
        value: 'delivered',
        label: 'Delivered',
        description: 'Customer has received the order',
      };
    }
    
    if (currentStatus === 'service_in_progress') {
      return {
        value: 'delivered',
        label: 'Delivered',
        description: 'Customer has received the order',
      };
    }
    
    // If already delivered or cancelled, no next status
    if (currentStatus === 'delivered' || currentStatus === 'cancelled') {
      return null;
    }
    
    return null;
  };

  const nextStatus = getNextStatus();

  const handleSelect = (status: OrderStatus) => {
    if (status === 'delivered') {
      // Confirmation will be handled in parent component
      onSelectStatus(status);
      onClose();
    } else {
      onSelectStatus(status);
      onClose();
    }
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      snapPoints={['50%']}
      backdropOpacity={0.5}
      showCloseButton={true}
    >
      <View style={styles.container}>
        <Typography size={20} weight="700" color={Colors.white.mediumLight} style={styles.title}>
          Order status
        </Typography>

        <View style={styles.optionsContainer}>
          {!nextStatus ? (
            <Typography 
              size={16} 
              weight="400" 
              color={Colors.gray.medium2}
              style={styles.noOptions}
            >
              No status updates available for this order
            </Typography>
          ) : (
            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => handleSelect(nextStatus.value)}
              disabled={isLoading}
            >
              <View style={styles.optionContent}>
                <Typography
                  size={16}
                  weight="600"
                  color={Colors.white.mediumLight}
                >
                  {nextStatus.label}
                </Typography>
                {nextStatus.description && (
                  <Typography
                    size={12}
                    weight="400"
                    color={Colors.gray.medium2}
                    style={styles.description}
                  >
                    {nextStatus.description}
                  </Typography>
                )}
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    backgroundColor: Colors.gray.light,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  optionContent: {
    gap: 4,
  },
  description: {
    marginTop: 4,
  },
  noOptions: {
    textAlign: 'center',
    marginTop: 20,
  },
});

export default OrderStatusModal;

