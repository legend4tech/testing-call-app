import { TouchableOpacity, View } from "react-native";
import React, { useState, useCallback, useMemo } from "react";
import Wrapper from "@/components/ui/Wrapper";
import TopHeader from "@/components/ui/TopHeader";
import { ScanIcon } from "@/components/icons/ScanIcon";
import MainSearchBar from "@/components/ui/MainSearchBar";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { Colors } from "@/constants/Colors";
import GroupUser from "@/components/icons/GroupUser";
import { router } from "expo-router";
import Typography from "@/components/formatting/Typography";
import UserAdd from "@/components/icons/UserAdd";
import { SwipeableTabs } from "@/components/ui/SwipeableTabs";
import UserContacts from "@/components/ui/UserContacts";
import AppButton from "@/components/buttons/AppButton";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import useNavigateToChat from "@/hooks/chat/useNavigateToChat";
import { SelectedContact } from "@/helpers/types/types";

const tabs = [
  { id: 1, label: "My contacts", key: "My contacts" },
  { id: 2, label: "My customers", key: "My customers" },
];
const NewChat = () => {
  const [searchText, setSearchText] = useState("");
  const [active, setActive] = useState(1);
  const [selectedContacts, setSelectedContacts] = useState<SelectedContact[]>(
    []
  );
  const insets = useSafeAreaInsets();
  const { navigateToChat } = useNavigateToChat();

  // Extract just IDs for UserContacts checkbox rendering
  const selectedContactIds = useMemo(
    () => selectedContacts.map((c) => c.user_id),
    [selectedContacts]
  );

  const otherOptions = [
    {
      text: "Create group",
      icons: <GroupUser size={20} color="#F7F7F7" />,
      action: () => {
        router.push("/(chats)/CreateGroupChat");
      },
    },
    {
      text: "New contact",
      icons: <UserAdd />,
      action: () => {
        router.push("/(call)/AddContact");
      },
    },
  ];
  const handleContactSelect = useCallback((contact: any) => {
    const contactId = contact.user_id || contact.id;

    setSelectedContacts((prev) => {
      const isAlreadySelected = prev.some((c) => c.user_id === contactId);

      if (isAlreadySelected) {
        // Deselect if already selected
        return prev.filter((c) => c.user_id !== contactId);
      } else {
        // Select if not selected - store the full contact object
        const newContact: SelectedContact = {
          user_id: contactId,
          name: contact.name || contact.first_name || "User",
          first_name: contact.first_name,
          last_name: contact.last_name,
          profile_image_url: contact.profile_image_url || contact.image_url,
          image_url: contact.image_url,
          phone: contact.phone,
        };
        return [...prev, newContact];
      }
    });
  }, []);
  const actionBtn = useMemo(() => {
    if (selectedContacts.length === 1) {
      const contact = selectedContacts[0];

      return {
        text: "Send message",
        onPress: () => {
          // Use the reusable hook to navigate with proper conversation handling
          navigateToChat(contact, { replace: true });
          setSelectedContacts([]);
        },
        disabled: false,
      };
    } else if (selectedContacts.length > 1) {
      return {
        text: "Create group",
        onPress: () => {
          // Navigate to CreateGroupChat with selected contacts
          router.push({
            pathname: "/(chats)/CreateGroupChat",
            params: {
              selectedContacts: JSON.stringify(selectedContacts),
            },
          });
        },
        disabled: false,
      };
    }
    return {
      text: "Send message",
      onPress: () => {},
      disabled: true,
    };
  }, [selectedContacts, navigateToChat]);

  const renderTabScene = useCallback(
    (tabId: number) => {
      switch (tabId) {
        case 1:
          return (
            <UserContacts
              showCheckbox={true}
              selectedContacts={selectedContactIds}
              onSelectItem={handleContactSelect}
              searchQuery={searchText}
            />
          );
        case 2:
          return <Typography>uu</Typography>;

        default:
          return null;
      }
    },
    [selectedContactIds, handleContactSelect, searchText]
  );
  return (
    <Wrapper paddingH={0}>
      <View className="px-4">
        <TopHeader
          title="New chat"
          otherStyle={{ paddingHorizontal: 0 }}
          actionBtn={
            <TouchableOpacity>
              <ScanIcon />
            </TouchableOpacity>
          }
        />
        <MainSearchBar
          placeholder="Search by name, number, or user id"
          searchable={true}
          value={searchText}
          onSearch={setSearchText}
          sufixElement={
            <SearchIcon width={24} height={24} color={Colors.gray.medium} />
          }
        />
        <View className="my-4 gap-4">
          {otherOptions.map((option) => (
            <TouchableOpacity
              className="flex-row items-center gap-x-2"
              onPress={option.action}
              key={option.text}
            >
              {option.icons}
              <Typography weight="500" size={18}>
                {option.text}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View className="pb-5 pt-0">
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
      <View
        style={{
          position: "absolute",
          right: 20,
          left: 20,
          flexDirection: "row",
          justifyContent: "space-between",
          bottom: insets.bottom,
        }}
      >
        <AppButton
          title={actionBtn.text}
          handlePress={actionBtn.onPress}
          disabled={actionBtn.disabled}
          style={{ width: "100%" }}
        />
      </View>
    </Wrapper>
  );
};

export default NewChat;
