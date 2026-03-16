import Arrow from "@/assets/svgs/arrow-double.svg"
import Delivered from "@/assets/svgs/delivered.svg"
import Dolar from "@/assets/svgs/dolar.svg"
import Download from "@/assets/svgs/download.svg"
import Info from "@/assets/svgs/info-circle.svg"
import NairaIcon from "@/assets/svgs/n.svg"
import CompassGauge from "@/components/CompassGauge"
import Typography from "@/components/formatting/Typography"
import GoodFeedback from "@/components/icons/GoodFeedback"
import GroupClockIcon from "@/components/icons/GroupClockIcon"
import { Naira } from "@/components/icons/Naira"
import { BottomSheetModal } from "@/components/ui/CustomBottomSheet"
import Dropdown from "@/components/ui/Dropdown"
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from "@/components/ui/Wrapper"
import { Colors } from "@/constants/Colors"
import { barData, lineData, revenueData, topSelling } from "@/data/dummyData"
import { Ionicons } from "@expo/vector-icons"


import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import { BarChart, LineChart as GiftedLine, PieChart } from 'react-native-gifted-charts'


interface ItemType {
  item: {
    title: string;
    amount: string;
    percent: string
  }
}
const data = [
  { title: "Revenue", amount: "300,000,000", percent: "+15% this week" },
  { title: "Orders completed", amount: "406", percent: "+1% this week" },
  { title: "Avg. Response Time", amount: "1:30m", percent: "+2% this week" },
  { title: "Avg. Rating", amount: "4.2", percent: "+2% this week" },
]
const itemIcons: Record<string, any> = { "Revenue": NairaIcon, "Orders completed": Delivered,"Avg. Response Time":GroupClockIcon,"Avg. Rating":GoodFeedback }

const pieChartData = [
  { value: 25, color: '#DC6803', text: '25%' },
  { value: 25, color: '#0D5FB0', text: '25%' },
  { value: 25, color: '#007E70', text: '25%' },
  { value: 13, color: '#039855', text: '13%' },
  { value: 12, color: '#303030', text: '12%' },
]
interface durationType {
  month: string; year: number;
}
const responseStats = {
  averageResponseMinutes: 8.7,
  targetMinutes: 10,
};

// Percentage of target
const percent = Math.min(
  responseStats.averageResponseMinutes / responseStats.targetMinutes,
  1
);

// Needle position: map 0–100% → 0–180° (half gauge)
const needleDeg = percent * 180;

const Analytics = () => {
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, value: 0 });
  const [aboutVisible, setAboutVisible] = useState(false)
  const [durationVisible, setDurationVisible] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [exportTypeVisible, setExportVisible] = useState<boolean>(false);


  const [chartVisible, setChartVisible] = useState(true)
  const [callVolume, setCallVolume] = useState(false)
  const [duration, setDuration] = useState<durationType>({ month: "April", year: 2025 })
  const weekandmonth = [{ id: 1, value: " This week", label: " This week" }, { id: 1, value: "This month", label: " This month" }]
  const handleUpdate = function (item: durationType) {
    setDuration(item)
    setDurationVisible(false)
  }
  const handleSelect = function () {
    console.log("selecte")
  }
  const memoizedPieChart = useMemo(() => {
    return (
      <View className="mx-auto ">
        <PieChart
          strokeColor="none"
          donut
          radius={78}
          // Adjusted innerRadius to maintain the donut shape
          innerRadius={45}
          data={pieChartData}
          innerCircleColor="#141414"
          textBackgroundColor="transparent"
          textColor="#fff"
          textSize={10.11}
          innerCircleBorderColor={'transparent'}
          showValuesAsLabels={true}
          showText

          innerCircleBorderWidth={0}
          // innerRadius={65}
          showTextBackground={true}
        />
      </View>
    );
  }, [pieChartData])
  const memoizedCallChart = useMemo(() => {
    return (
      <View className="mx-auto w-[350px] mt-4 overflow-hidden">
        <GiftedLine
          data={lineData}
          hideDataPoints={false}
          xAxisLabelTextStyle={{ color: 'gray' }}
          yAxisTextStyle={{ color: '#8F8F8F' }}
          color="#007E70"
          curved={true}

          isAnimated
          thickness={3}
          hideRules={false}
          showVerticalLines={true}
          rulesType={'solid'}
          rulesColor={'#292929'}
          rulesThickness={1}
          verticalLinesColor={"#292929"}
          noOfSections={5}
          dataPointsColor={'green'}

        />
      </View>
    );
  }, [lineData])
  const memoizedRevenueChart = useMemo(() => {
    return (

      <GiftedLine
        data={revenueData}
        hideDataPoints={false}
        xAxisLabelTextStyle={{ color: 'gray' }}
        yAxisTextStyle={{ color: '#8F8F8F' }}
        color="#007E70"
        curved={true}
        thickness={3}
        isAnimated
        onPress={(dataPoint: any) => {
          setTooltipPos({
            x: dataPoint.x,
            y: dataPoint.y,
            visible: true,
            value: dataPoint.value,
          });
        }}

        hideRules={true}
        showVerticalLines={true}
        rulesType={'solid'}
        rulesColor={'#292929'}
        rulesThickness={1}
        verticalLinesColor={"#292929"}
        noOfSections={4}
        dataPointsColor={'green'}
        areaChart={true}
        startOpacity={0.3}
        endOpacity={0.2}
        startFillColor={'#006C60'}
        endFillColor={'#006C60'}
        height={142}
      />

    );
  }, [revenueData])
  const memoizedOrderChart = useMemo(() => {
    return (
      <BarChart
        data={barData}
        barWidth={8}
        spacing={29}
        yAxisExtraHeight={20}
        initialSpacing={0}
        roundedTop
        height={165}
        roundedBottom
        hideRules
        xAxisThickness={0}
        yAxisThickness={0}
        yAxisTextStyle={{ color: 'gray' }}
        noOfSections={3}
        isAnimated
        maxValue={75}
      />
    );
  }, [barData])
  const memoizedResponseChart = useMemo(() => {
    return (

      <CompassGauge
        size={250}
        ringWidth={35}

        segments={[
          { startDeg: 0, endDeg: needleDeg, color: "#007D6A" },
          { startDeg: needleDeg, endDeg: 180, color: "#0A59C7" },
        ]}
        // FIX: Increase the separatorDeg to create a visible gap.
        separatorDeg={2}
        needleDeg={needleDeg}
      />
    );
  }, [responseStats])

  const memoizedLegend = useMemo(() => {
    return pieChartData.reverse()
      .map((item, i) => (
        <View key={item.color} className="flex-row gap-x-1 items-center">

          <View style={{ backgroundColor: item.color, width: 9, height: 9, borderRadius: 5 }} />
          <Typography size={12}>{pieChartData?.length - i}</Typography>
        </View>
      ))
  }, [pieChartData])
  const RenderItem = function ({ item }: any) {
    const changeColor = item.change.startsWith('+') ? '#22C55E' : '#EF4444';
    return <View className=" flex-row items-center justify-between w-full mb-3">
      <View className="w-[23%]">
        <Typography color="#F7F7F7" weight="500" numberOfLines={1} size={16}>{item.productName}</Typography>
        <View className="flex-row items-center">
          <Naira width={15} height={15} color="#8F8F8F" />
          <Typography color="#8F8F8F" size={16}>{item.amount}</Typography>
        </View>
      </View>
      <Typography color={Colors.white.main} size={16}>{item.quantity}</Typography>
      <Typography color={Colors.white.main} size={16}>{item.revenue}</Typography>
      <Typography color={changeColor} size={16}>{item.change}</Typography>
    </View>
  }



  const getAllMonths = () => {
    const months = [];
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const allMonthNames = [
      'Jan', 'Feb', 'Mar', 'April', 'May', 'June',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    for (let i = 0; i < 12; i++) {
      months.push({
        month: allMonthNames[i],
        year: currentYear
      });
    }
    return months;
  };

  const monthsData = getAllMonths();

  const renderItem = function ({ item }: ItemType) {
    const Icon = itemIcons[item.title];
    return (
      <View
        className={`mb-5 pt-4 px-4 rounded-[12px] `}
        style={{ marginRight: 16, height: 160, width: 240, backgroundColor: item.title === "Revenue" ? "#0B5297" :item.title==="Avg. Response Time"?"#7B0B97":item.title==="Avg. Rating"?"#970B76": "#330B97", }}
      >
        <View className="flex-row gap-x-2 items-center">
          <Icon />
          <Typography size={20} color="#DADADA" weight="500">{item.title}</Typography>
        </View>
        <View style={{ margin: "auto" }}>
          <Typography size={28} weight="800" style={{textAlign:"center"}}>{item.title==="Revenue"&& <Naira width={18} height={18} strokeWidth={1.5}/>}{""}{item.amount}</Typography>
          <Typography size={15} weight="600" style={{ textAlign: "center" }}>{item.percent}</Typography>
        </View>
      </View>
    );
  }

  return (
    <Wrapper paddingH={0}>
      <View className="flex-row justify-between px-[16px]">
        <TopHeader title='Analytics' otherStyle={{ paddingHorizontal: 0 }} />
        <View className="flex-row gap-x-6 items-center">
          <Pressable onPress={() => setAboutVisible(true)}>

            <Info />
          </Pressable>
          <Pressable onPress={() => setExportVisible(true)}>

            <Download />
          </Pressable>
        </View>
      </View>



      <ScrollView contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }} showsVerticalScrollIndicator={false}>

        {openDropdown && (
          <Pressable onPress={() => setOpenDropdown(null)} style={[
            StyleSheet.absoluteFill,

            { zIndex: 1,}
          ]}
          >
            <View style={{ flex: 1, }} />
          </Pressable>
        )}

        <TouchableOpacity className="flex-row items-center mt-4 gap-x-2 px-[16px]" onPress={() => setDurationVisible(true)}>
          <Typography size={16} color="#ECECEC" weight="600">{duration.month} {duration.year}</Typography>
          <Ionicons name="chevron-down" color="#fff" size={25} />
        </TouchableOpacity>
        <View className="flex-row justify-between my-6  px-[16px]">
          <Typography color="#ECECEC" size={20} weight="700">Summary</Typography>
          <TouchableOpacity onPress={() => setChartVisible((prev) => (!prev))}>

            <Typography color="#6A6A6A" size={16}>{chartVisible ? "Hide chart" : "Show chart"}</Typography>
          </TouchableOpacity>
        </View>

        <View >
          <FlatList data={data} renderItem={renderItem} contentContainerStyle={{ flexGrow: 0, paddingHorizontal: 16 }} horizontal pagingEnabled />
        </View>
        {chartVisible && <>
          <View style={[styles.chartContainer, { paddingTop: 9 }]} className=" relative  px-[16px]  pr-[16px] pl-[16px] pb-[20px] mx-[16px]">
            <View className="justify-between flex-row">

              <View className="pb-4">
                <Typography size={16} style={{ marginBottom: 1 }} color="#B5B5B5">Revenue</Typography>
                <Typography size={18} color={Colors.white.mediumLight} weight="700"><Naira strokeWidth={1.8} width={15} height={15} style={{ paddingBottom: 9 }} />300,000,000</Typography>
              </View>

              <View className="absolute right-[-6px] top-[-16px] ">

                <Dropdown containerStyle="bg-[#0E0E0E]" showRadioBtn={false} btnStyle="px-2" bgStyle={"transparent"} isOpen={openDropdown === 'revenue'} setIsOpen={() => setOpenDropdown(openDropdown === 'revenue' ? null : 'revenue')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />
              </View>
            </View>
            {memoizedRevenueChart}

            <View className="flex-row items-center gap-x-1">
              <View className="h-3 w-3 rounded-full bg-[#006C60]" />
              <Typography color="#8F8F8F">Total calls</Typography>
            </View>
          </View>

          <View style={[styles.chartContainer, { marginTop: 20, marginHorizontal: 16, padding: 16 }]} className="relative" >
            <View className="flex-row justify-between items-center">
              <View>

                <Typography size={16} color="#B5B5B5">Orders & Fufilment</Typography>
                <Typography size={18} color={Colors.white.main} weight="700">4,050 <Typography color={Colors.white.medium2}>Orders</Typography> </Typography>

              </View>
              <View className="absolute right-[-6px] top-[-16px] ">

                <Dropdown bgStyle={"transparent"} containerStyle="bg-[#0E0E0E]" btnStyle="px-2" showRadioBtn={false} isOpen={openDropdown === 'Orders'} setIsOpen={() => setOpenDropdown(openDropdown === 'Orders' ? null : 'Orders')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />
              </View>

            </View>
            {memoizedOrderChart}
            <View className="flex-row mt-2 items-center gap-x-20 ml-[2rem]">
              <View className="flex-row items-center gap-x-1">
                <View className="w-3 h-3 rounded-full bg-[#0D5FB0]" />
                <Typography>Orders</Typography>
              </View>
              <View className="flex-row items-center gap-x-1">
                <View className="w-3 h-3 rounded-full bg-[#007E70]" />
                <Typography>Delivered</Typography>
              </View>
            </View>
          </View>
          <View style={[styles.chartContainer, { marginTop: 20, marginHorizontal: 16, padding: 16 }]} className="relative">
            <View className="flex-row justify-between items-center">
              <View>
                <Pressable className="flex-row gap-x-1 items-center" onPress={() => setCallVolume((prev) => (!prev))}>

                  <Typography size={16} color="#B5B5B5">{callVolume ? " Call volume" : "Chat volume"}</Typography>
                  <Ionicons name="chevron-forward" size={20} color="#8F8F8F" /></Pressable>
                <Typography size={18} weight="700" style={{ marginLeft: 4 }} color={Colors.white.main}>{callVolume ? "3,098" : "390"}</Typography>
              </View>
              <View className="absolute right-[-6px] top-[-16px] ">

                <Dropdown containerStyle="bg-[#0E0E0E]" bgStyle={"transparent"} btnStyle="px-2" showRadioBtn={false} isOpen={openDropdown === 'Call'} setIsOpen={() => setOpenDropdown(openDropdown === 'Call' ? null : 'Call')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />
              </View>
            </View>
            {memoizedCallChart}

          </View>
          <ScrollView horizontal contentContainerStyle={{ paddingHorizontal: 16, }} >
          

            <View style={[styles.chartContainer, { marginTop: 20, gap: 12, width: 242, justifyContent: "center", height: 264, padding: 16, zIndex: 80 }]} className="relative">
              <View className="flex-row justify-between items-center">
                <View>

                  <Typography size={16} color="#B5B5B5">Avg. Rating</Typography>
                  <Typography size={18} weight="700" color={Colors.white.main}>4.3</Typography>
                </View>
                <View className="absolute z-50 right-[-12px] top-[-16px]">

                  <Dropdown containerStyle="bg-[#0E0E0E]" bgStyle={"transparent"} btnStyle="px-2" showRadioBtn={false} isOpen={openDropdown === 'AvgRating'} setIsOpen={() => setOpenDropdown(openDropdown === 'AvgRating' ? null : 'AvgRating')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />
                </View>

              </View>


              {memoizedPieChart}

              <View
                style={{
                  width: '100%',
                  flexDirection: 'row',
                  justifyContent: 'space-evenly',

                }}>

                {memoizedLegend}
              </View>
            </View>
            <View style={[styles.chartContainer, { marginTop: 20, width: 252, height: 264, marginHorizontal: 16 }]} className="relative">
              <View className="flex-row justify-between items-center pl-[16px] pt-[14px]" >
                <View >

                  <Typography size={16} color="#B5B5B5">Response Time</Typography>
                  <Typography size={18} weight="700" color={Colors.white.main}>3m</Typography>
                </View>
                <View className="absolute right-[7px] top-[-16px] pt-[14px]" >

                  <Dropdown containerStyle="bg-[#0E0E0E]" bgStyle={"transparent"} btnStyle="px-2" showRadioBtn={false} isOpen={openDropdown === 'responseTime'} setIsOpen={() => setOpenDropdown(openDropdown === 'responseTime' ? null : 'responseTime')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />
                </View>

              </View>
              <View className="absolute items-stretch top-28 left-0 right-0 z-40 ">
                {memoizedResponseChart}
              </View>

            </View>
          </ScrollView>
        </>}

        <View className="mx-[16px]">

          <View className="justify-between items-center flex-row mt-4 ">
            <Typography size={20} weight="700" >Top selling products</Typography>
            <Dropdown containerStyle="bg-[#0E0E0E]" bgStyle={"transparent"} btnStyle="px-2" showRadioBtn={false} isOpen={openDropdown === 'topSelling'} setIsOpen={() => setOpenDropdown(openDropdown === 'topSelling' ? null : 'topSelling')} placeholderColor='#8F8F8F' handleSelect={handleSelect} options={weekandmonth} placeholder=" This Week" />

          </View>
          <View className="flex-row justify-between  mt-3  flex-1">
            <Typography size={16} color="#8F8F8F" >Products</Typography>
            <View className="flex-row gap-x-1 items-center ">
              <Arrow />
              <Typography size={16} color="#8F8F8F" >Qty sold</Typography>
            </View>
            <View className="flex-row gap-x-1 items-center ">
              <Arrow />
              <Typography size={16} color="#8F8F8F">Revenue</Typography>
            </View>
            <Typography size={16} color="#8F8F8F" >Change</Typography>
          </View>
          {topSelling.map((item: any, idx: number) => <RenderItem key={idx} item={item} />)}
        </View>
      </ScrollView>
      <BottomSheetModal visible={aboutVisible} snapPoints={["40%"]} backdropOpacity={0.5} onClose={() => setAboutVisible(false)}>
        <Typography size={18} weight="700">About Analytics</Typography>
        <Dolar style={{ margin: "auto", marginBottom: 22, marginTop: 22 }} />
        <Typography size={16} >Analytics gives you a detailed view of your store’s performance. Track your sales, response time, order fulfilment rate, and customer ratings.  Use this data to grow smarter and serve better.</Typography>
      </BottomSheetModal>
      <BottomSheetModal visible={durationVisible} scrollable={true} snapPoints={["40%"]} backdropOpacity={0.5} onClose={() => setDurationVisible(false)}>

        <View className="pb-24">

          {monthsData.map((item) => <TouchableOpacity onPress={() => handleUpdate(item)} className="justify-center items-center" key={item.month}>

            <Typography style={{ fontSize: 18, padding: 10 }}>
              {item.month} {"  "}{item.year}
            </Typography>
          </TouchableOpacity>)}
        </View>
      </BottomSheetModal>
      <BottomSheetModal visible={exportTypeVisible} backdropOpacity={0.5} snapPoints={["25%"]} onClose={() => setExportVisible(false)}>
        <View className="px-2">

          <Typography weight="700" size={18}>Select export style</Typography>
          <TouchableOpacity>

            <Typography style={{ marginBottom: 14, marginTop: 19 }} size={16}>CSV</Typography>
          </TouchableOpacity>
          <TouchableOpacity>

            <Typography size={16} >PDF</Typography>
          </TouchableOpacity>
        </View>
      </BottomSheetModal>
    </Wrapper>

  )


}
export default Analytics

const styles = StyleSheet.create({
  chartContainer: {
    backgroundColor: '#141414',
    borderRadius: 12,
  },
  hchartContainer: {
    backgroundColor: '#141414',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    height: 200
  },

})
