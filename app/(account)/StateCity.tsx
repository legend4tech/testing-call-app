import BackButton from "@/components/buttons/BackButton";
import Typography from "@/components/formatting/Typography";
import MainSearchBar from "@/components/ui/MainSearchBar";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { countryData } from "@/data/dummyData";
import { CountryN, State } from "@/helpers/types/types";
import { setObject } from "@/helpers/utils/appmmkvStorage";
import AntDesign from "@expo/vector-icons/AntDesign";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";

const tabs = ["State", "City"];

const CountryStateCity = () => {
  const goBack = () => router.back();
  const { country } = useLocalSearchParams();

  const [selectedCountry, setSelectedCountry] = useState<CountryN | null>(null);
  const [selectedState, setSelectedState] = useState<State | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("State");
  const [searchText, setSearchText] = useState<string>("");

  // useEffect(() => {
  //   if (country) {
  //     const foundCountry = countryData.find(
  //       c => c.country.toLowerCase() === country.toString().toLowerCase()
  //     )
  //     if (foundCountry) {
  //       setSelectedCountry(foundCountry)
  //     } else {
  //       router.back() // go back if country is invalid
  //     }
  //   } else {
  //     router.back() // go back if country is not provided
  //   }
  // }, [country])
  useEffect(() => {
    const foundCountry = countryData.find((c) => c.country === "Nigeria");
    if (foundCountry) {
      setSelectedCountry(foundCountry);
    }
  }, []);

  const getFilteredList = (): any[] => {
    switch (activeTab) {
      case "State":
        return selectedCountry
          ? selectedCountry.state.filter((s) =>
              s.name.toLowerCase().includes(searchText.toLowerCase())
            )
          : [];
      case "City":
        return selectedState
          ? selectedState.cities.filter((c) =>
              c.toLowerCase().includes(searchText.toLowerCase())
            )
          : [];
      default:
        return [];
    }
  };

  const handlePressItem = (item: any) => {
    if (activeTab === "State") {
      setSelectedState(item);
      setSelectedCity(null);
      setActiveTab("City");
    } else if (activeTab === "City") {
      setSelectedCity(item);

      if (selectedCountry && selectedState) {
        // Store state and city in MMKV
        setObject("selectedStateCity", {
          state: selectedState.name,
          city: item,
        });
        // Navigate back instead of replace
        router.back();
      }
    }
    setSearchText("");
  };

  const renderTabs = () => (
    <View className="flex-row items-center mt-5 mb-3">
      {tabs.map((val, index) => {
        const isActive = val.toLowerCase() === activeTab.toLowerCase();
        const lastChild = index === tabs.length - 1;

        return (
          <View key={val} className="flex-row items-center">
            <Typography
              size={18}
              weight="400"
              color={isActive ? Colors.white.light : Colors.white.dark}
            >
              {val}
            </Typography>
            {!lastChild && (
              <Typography
                size={18}
                weight="400"
                color={Colors.white.dark}
                style={{ marginHorizontal: 8 }}
              >
                {">"}
              </Typography>
            )}
          </View>
        );
      })}
    </View>
  );

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="py-3 flex-row items-center"
      onPress={() => handlePressItem(item)}
    >
      <Typography size={18} weight="400" color={Colors.white.dark}>
        {activeTab === "City" ? item : item.name}
      </Typography>
    </TouchableOpacity>
  );

  return (
    <Wrapper>
      <View className="h-full w-full py-[10px] flex-1 bg-primary">
        <BackButton handlePress={goBack} />
        {renderTabs()}

        <MainSearchBar
          placeholder={`Search ${activeTab}`}
          value={searchText}
          onSearch={setSearchText}
          searchable={true}
          sufixElement={
            <SearchIcon width={24} height={24} color={Colors.gray.medium} />
          }
        />

        <FlatList
          data={getFilteredList()}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          className="mt-2"
        />
      </View>
    </Wrapper>
  );
};

export default CountryStateCity;
