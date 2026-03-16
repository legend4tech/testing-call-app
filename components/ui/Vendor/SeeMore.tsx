import MapIcon from "@/assets/svgs/map.svg";

import Typography from "@/components/formatting/Typography";

import ClockFill from "@/components/icons/ClockFill";

import { LocationFill } from "@/components/icons/LocationFill";

import { TagFill } from "@/components/icons/TagFill";

import { Colors } from "@/constants/Colors";

import React from "react";

import { Pressable, StyleSheet, View } from "react-native";



const SeeMore = ({ item }: any) => {

  // Parse the location string into an array, with error handling

  // console.log("item",JSON.stringify(item, null, 2))

  let locations = [];

  try {

    if (item?.location) {

      locations = JSON.parse(item.location); // Converts "[\"Lagos\"]" to ["Lagos"]

    }

  } catch (error) {

    console.error("Error parsing location:", error);

  }

  // Helper function to convert 24-hour time to 12-hour AM/PM format
  const formatTime = (time24: string): string => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12.toString().padStart(2, "0")}:${minutes}${ampm}`;
  };

  // Get opening hours data
  const openingHours = item?.opening_hours;
  const scheduleSlots = openingHours?.schedule_slots || [];

  // Create a map of days to their schedule slots (array to support multiple slots per day)
  const dayScheduleMap: { [key: string]: { start_time: string; end_time: string }[] } = {};
  scheduleSlots.forEach((slot: any) => {
    const day = slot.day_of_week;
    if (!dayScheduleMap[day]) dayScheduleMap[day] = [];
    dayScheduleMap[day].push({
      start_time: slot.start_time,
      end_time: slot.end_time,
    });
  });

  // Define all days of the week in order
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];



  // Log the parsed locations for debugging (optional)





  return (

    <View className="mt-2 px-4">

      {/* Locations Section */}



      <View className="flex-row items-center">

        <TagFill />

        <Typography style={{ color: Colors.white.dark, marginLeft: 8 }} size={18} weight="500">

          Tags

        </Typography>

      </View>

      <View className="mt-3">

        <Typography style={{ color: Colors.white.dark }}>

          No tags available

        </Typography>

      </View>

      <View className="flex-row justify-between items-center mt-4">

        <View className="flex-row items-center">

          <LocationFill />

          <Typography

            style={{ color: Colors.white.dark, marginLeft: 8 }}

            size={18}

            weight="500"

          >

            Locations

          </Typography>

        </View>

        {/* Uncomment if you want to add a "See more" button */}

        {/* <Pressable>

          <Typography style={{ color: Colors.white.dark }} size={16} weight="600">

            See more

          </Typography>

        </Pressable> */}

      </View>

      <View className="mt-3 flex-row gap-x-5">

        {locations.length > 0 ? (

          locations.map((location: string, index: number) => (

            <View

              key={index}

              className="bg-[#141414] py-2 px-4 rounded-full"

            >

              <Typography color={ Colors.white.dark}>{location}</Typography>

            </View>

          ))

        ) : (

          <Typography style={{ color: Colors.white.dark }}>

            No locations available

          </Typography>

        )}

      </View>



      {/* Store Address Section */}

      <View className="flex-row items-center mt-4">

        <MapIcon opacity={0.7} />

        <Typography

          style={{ marginLeft: 8 }}

          size={18}

          weight="500"

          color={ Colors.white.dark}

        >

          Store address

        </Typography>

      </View>



      <Pressable className="mt-4">

        <Typography

          style={{ color: "#41A0FD", textDecorationLine: "underline" }}

          size={16}

          weight="400"

        >

          {item?.address || "No address available"}

        </Typography>

      </Pressable>

      <View className="flex-row items-center gap-x-2 mt-4">

        <ClockFill fill="#B5B5B5"/>

        <Typography size={18} weight="500" color={ Colors.white.dark}>Open hours</Typography>

      </View>

      <View className="mt-3">
        {daysOfWeek.map((day) => {
          const slots = dayScheduleMap[day] || [];
          const isClosed = slots.length === 0;
          // const hoursText = slots
          //   .map((s) => `${formatTime(s.start_time)} - ${formatTime(s.end_time)}`)
          //   .join(", ");

          return (
            <View key={day} className="mb-2 flex-row justify-between items-start gap-x-3">
              <Typography size={16} weight="400" style={{ color: Colors.white.dark }}>{day}</Typography>
              {isClosed ? (
                <Typography size={16} weight="400" style={{ color: "#FF0000" }}>Closed</Typography>
              ) : (
                <View style={{ alignItems: "flex-end" }}>
                  {slots.map((slot, index) => (
                    <Typography key={index} size={16} weight="400" style={{ color: Colors.white.dark, marginBottom: index < slots.length - 1 ? 4 : 0 }}>{`${formatTime(slot.start_time)} - ${formatTime(slot.end_time)}`}</Typography>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>

    </View>

  );

};



export default SeeMore;



const styles = StyleSheet.create({

  activeCat: {

    backgroundColor: "rgba(0, 108, 96, 0.6)",

    borderWidth: 1,

    borderColor: "#00B4A0",

  },

  inActiveCat: {

    backgroundColor: "#292929",

  },

});


