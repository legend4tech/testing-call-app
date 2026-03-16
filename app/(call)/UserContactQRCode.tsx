import BackButton from '@/components/buttons/BackButton'
import Typography from '@/components/formatting/Typography'
import { ShareIcon } from '@/components/icons/ShareIcon'
import ScanNotificationModal from '@/components/modals/ScanNotificationModal'
import { SwipeableTabs } from '@/components/ui/SwipeableTabs'
import UserQrCode from '@/components/ui/UserQrCode'
import UserQrCodeScanner, { UserQrCodeScannerRef } from '@/components/ui/UserQrCodeScanner'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import { router } from 'expo-router'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { TouchableOpacity, View } from 'react-native'

const tabs = [
    {id: 1, label: 'My code', key: 'my_code'},
    {id: 2, label: 'Scan code', key: 'scan_code'}, 
]

const UserContactQRCode = () => {
  const goBack = () => router.back()
  const [active, setActive] = useState(1)
  const [showScanPrompt, setShowScanPrompt] = useState(false)

  const scannerRef = useRef<UserQrCodeScannerRef>(null);

  const handleStartScanning = () => {
    scannerRef.current?.startScanning();
  };

  const handleStopScanning = () => {
    scannerRef.current?.stopScanning();
  };

  const handleCodeScanned = (value: string | undefined) => {

  };

  const renderTabScene = useCallback((tabId: number) => {
    switch(tabId) {
        case 1:
            return <UserQrCode/>
        case 2:
            return <UserQrCodeScanner ref={scannerRef} onCodeScanned={handleCodeScanned} onImageUpload={()=>router.push('/(call)/UserUploadQRCode')}/>
        default:
            return null;
    }
  }, []);

  useEffect(() => {
    if (active === 2) {
        setShowScanPrompt(true)
    } else {
        setShowScanPrompt(false)
    }
  }, [active]) 

  return (
    <Wrapper paddingH={0}>
        <View className="h-full py-[10px] flex-1 bg-primary">
            <View className="flex-row px-3 justify-between items-center mb-2">
                <View className="flex-row items-center">
                    <BackButton handlePress={goBack} otherStyles="width: 10%" />
                    <Typography size={20} weight="700" style={{ marginLeft: 10, color: Colors.white.dark }}>QR code</Typography>
                </View>
                {active === 1 && <TouchableOpacity className='h-10 w-10 rounded-full flex-row justify-center items-center'>
                    <ShareIcon/>
                </TouchableOpacity>}
            </View>

                <SwipeableTabs
                    tabs={tabs}
                    renderScene={renderTabScene}
                    showSeeMore={false}
                    activeColor={Colors.white.mediumLight}
                    inactiveColor="#8F8F8F"
                    indicatorColor="#ECECEC"
                    height="100vh"
                    onTabChange={setActive}
                    activeTab={active}
                />
        </View>

        <ScanNotificationModal visible={showScanPrompt} onClose={() => {setShowScanPrompt(false);handleStopScanning()}} startScanning={() => { setShowScanPrompt(false); handleStartScanning(); }} />
    </Wrapper>
  )
}

export default UserContactQRCode