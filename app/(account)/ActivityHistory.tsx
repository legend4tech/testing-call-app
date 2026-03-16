import ActiveUser from "@/assets/svgs/active-user 1.svg"
import Strike from "@/assets/svgs/strike.svg"
import Support from "@/assets/svgs/support.svg"
import Suspended from "@/assets/svgs/suspended 1.svg"
import Typography from '@/components/formatting/Typography'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Ionicons } from "@expo/vector-icons"
import React from 'react'
import { StyleSheet, View } from 'react-native'
const ActivityHistory = () => {
      return (
            <Wrapper>
                  <TopHeader title='Strike history' otherStyle={{paddingHorizontal:0}}/>

                  <View className="flex-row gap-x-4 items-center mt-4">
                        <ActiveUser />
                        <View>

                              <Typography size={16}>Account reactivated</Typography>
                              <View className="flex-row items-center gap-x-2">
                                    <Typography color="#6A6A6A">31 April, 2024  </Typography>

                                    <Ionicons name="ellipse" size={8} color="#6A6A6A" />
                                    <Typography color="#6A6A6A">13:23</Typography>
                              </View>

                        </View>
                  </View>

                  <View className="flex-row gap-x-4 items-center mt-9">
                        <Support />
                        <View>

                              <Typography size={16}>Call with support</Typography>
                              <View className="flex-row items-center gap-x-2">
                                    <Typography color="#6A6A6A">31 April, 2024  </Typography>

                                    <Ionicons name="ellipse" size={8} color="#6A6A6A" />
                                    <Typography color="#6A6A6A">13:23</Typography>
                              </View>

                        </View>
                  </View>
                  <View className="flex-row gap-x-4 items-center mt-9">
                        <Suspended />
                        <View>

                              <Typography size={16}>Account suspended</Typography>
                              <View className="flex-row items-center gap-x-2">
                                    <Typography color="#6A6A6A">31 April, 2024  </Typography>

                                    <Ionicons name="ellipse" size={8} color="#6A6A6A" />
                                    <Typography color="#6A6A6A">13:23</Typography>
                              </View>

                        </View>
                  </View>
                  <View className="flex-row gap-x-4 items-center mt-9">
                        <Strike width={30} height={30} />
                        <View>

                              <Typography size={16}>Call with Ofiaku</Typography>
                              <View className="flex-row items-center gap-x-2">
                                    <Typography color="#6A6A6A">31 April, 2024  </Typography>

                                    <Ionicons name="ellipse" size={8} color="#6A6A6A" />
                                    <Typography color="#6A6A6A">13:23</Typography>
                              </View>

                        </View>
                  </View>
                  <View className="flex-row gap-x-4 items-center mt-9">
                        <Strike width={30} height={30} />
                        <View>

                              <Typography size={16}>Call with oma’s kitchen</Typography>
                              <View className="flex-row items-center gap-x-2">
                                    <Typography color="#6A6A6A">31 April, 2024  </Typography>

                                    <Ionicons name="ellipse" size={8} color="#6A6A6A" />
                                    <Typography color="#6A6A6A">13:23</Typography>
                              </View>

                        </View>
                  </View>
            </Wrapper>
      )
}

export default ActivityHistory

const styles = StyleSheet.create({})