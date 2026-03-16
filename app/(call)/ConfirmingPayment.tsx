import Typography from '@/components/formatting/Typography'
import Wrapper from '@/components/ui/Wrapper'
import React from 'react'
import { StyleSheet } from 'react-native'

const ConfirmingPayment = () => {
  return (
    <Wrapper>

      <Typography size={16} weight='500' >We’re confirming your payment</Typography>
    </Wrapper>
  )
}

export default ConfirmingPayment

const styles = StyleSheet.create({})