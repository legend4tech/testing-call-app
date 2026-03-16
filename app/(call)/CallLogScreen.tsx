import Typography from '@/components/formatting/Typography'
import { TrashIcon } from '@/components/icons/TrashIcon'
import { DeleteModal } from '@/components/modals/DeleteModal'
import AppTabs from '@/components/ui/AppTabs'
import { CallLogsList } from '@/components/ui/CallLogsList'
import { SwipeableTabs } from '@/components/ui/SwipeableTabs'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import React, { useCallback, useState } from 'react'
import { Dimensions, TouchableOpacity, View } from 'react-native'


const tabList = [
    { label: "All", value: 1, },
    // { label: "Paused", value: 2, },
    { label: "Missed", value: 2, },
    { label: "Incoming", value: 3, },
    { label: "Outgoing", value: 4, },
];

const tabs = [
    { id: 1, label: "All", key: "All" },
    // { id: 2, label: "Paused", key: "Paused" },
    { id: 2, label: "Missed", key: "Missed" },
    { id: 3, label: "Incoming", key: "Incoming" },
    { id: 4, label: "Outgoing", key: "Outgoing" },
]
const CallLogScreen = () => {

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [active, setActive] = useState(1)
    const { height } = Dimensions.get("window")
    const renderTabScene = useCallback((tabId: number) => {
        switch (tabId) {
            case 1:
                // All call logs - use CallLogsList component (no limit, shows all)
                return (
                    <View className='flex-1 px-4'>
                        <CallLogsList filterType="all" />
                    </View>
                );
            case 2:
                // Missed calls - filter for incoming calls with 0 duration
                return (
                    <View className='flex-1 px-4'>
                        <CallLogsList 
                            filterType="missed"
                            emptyState={
                                <View className="mt-4 justify-center items-center flex-1">
                                    <Typography size={16} style={{ marginTop: 15, color: Colors.gray.medium }}>
                                        No missed calls
                                    </Typography>
                                </View>
                            }
                        />
                    </View>
                );
            case 3:
                // Incoming calls
                return (
                    <View className='flex-1 px-4'>
                        <CallLogsList 
                            filterType="incoming"
                            emptyState={
                                <View className="mt-4 justify-center items-center flex-1">
                                    <Typography size={16} style={{ marginTop: 15, color: Colors.gray.medium }}>
                                        No incoming calls
                                    </Typography>
                                </View>
                            }
                        />
                    </View>
                );
            case 4:
                // Outgoing calls
                return (
                    <View className='flex-1 px-4'>
                        <CallLogsList 
                            filterType="outgoing"
                            emptyState={
                                <View className="mt-4 justify-center items-center flex-1">
                                    <Typography size={16} style={{ marginTop: 15, color: Colors.gray.medium }}>
                                        No outgoing calls
                                    </Typography>
                                </View>
                            }
                        />
                    </View>
                );

            default:
                return null;
        }
    }, []);
    return (
        <Wrapper paddingH={0} useBottomSafeArea={false}>
            <View className=" w-full px-4">
                <View className="flex-row mb-4 justify-between items-center px-0.5">
                    <TopHeader title='Call log' otherStyle={{ paddingHorizontal: 0 }} />
                    <TouchableOpacity onPress={() => setShowDeleteModal(true)} className='h-10 w-10 rounded-full flex-row justify-center items-center'>
                        <TrashIcon width={24} height={24} />
                    </TouchableOpacity>
                </View>




            </View>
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
            <DeleteModal visible={showDeleteModal} onDelete={() => { }} onClose={() => setShowDeleteModal(false)} />
        </Wrapper>
    )
}

export default CallLogScreen

