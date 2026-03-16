import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import { Naira } from '@/components/icons/Naira';
import AppTabs from '@/components/ui/AppTabs';
import { SwipeableTabs } from '@/components/ui/SwipeableTabs';
import TopHeader from '@/components/ui/TopHeader';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dimensions, View } from 'react-native';

const CreditOrBankConfirmPayment = () => {
    const { height } = Dimensions.get("window")
    const tabList = [
        { label: "Credit Card", value: 1, },
        { label: " Bank transfer", value: 2, },

      
      ];
      const tabs = [
        { id: 1, label: "Credit Card", key: "Credit Card" },
        { id: 2, label: "Bank transfer", key: "Bank transfer" },

      ]
    const [active, setActive] = useState(1)
    const {control} = useForm()
    const renderTabScene = useCallback((tabId: number) => {
        switch (tabId) {
          case 1:
            return (
              <View style={{ flex: 1, width: '100%',paddingHorizontal:16 }}>           
            <Typography style={{ marginTop: 16 }} size={18} weight='400' >By clicking pay now, your card will be debited</Typography>
            <View style={{ marginTop: 16 }}>

            <FormField prefixText={<Naira/>} control={control} name='amount' placeholder='Enter amount'  />
            </View>
              </View>
            );
          case 2:
            return (
    
              <View className="mt-4 justify-center items-center flex-1">
               
              </View>
            );
       
    
          default:
            return null;
        }
      }, []);
  return (
    <Wrapper paddingH={0}>
        <TopHeader title='Confirm payment'/>
     <View className="px-0" style={{ flexGrow: 1 }}>
          <SwipeableTabs
            tabs={tabs}
            activeTab={active}
            onTabChange={(tabId) => setActive(tabId)} 
            customTab={
              <View className='pb-2'>
                <AppTabs tabList={tabList} selectedTab={active} contentContainerStyle={{ paddingHorizontal: 6 }} setSelectedTab={(val) => setActive(val)} />
              </View>

            }
            tabStyle={true}
            renderScene={renderTabScene}

            tabBarStyle="0"
            sceneContainerStyle={{
              paddingHorizontal: 0, 
              paddingBottom: 0,
              marginBottom: 0,
             
              flex: 1
            }}
            activeColor={Colors.white.mediumLight}
            inactiveColor="#8F8F8F"
            indicatorColor="#ECECEC"
            getTabHeight={(tabId: number) => {
              switch (tabId) {
                case 1:
                case 2:
                  return height;
                default:
                  return 280;
              }
            }}
            defaultHeight={height}
          />
        </View>
    </Wrapper>
  )
}

export default CreditOrBankConfirmPayment

