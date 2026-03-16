import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import { ScanIcon } from "@/components/icons/ScanIcon";
import CustomPhoneInput from "@/components/ui/CustomPhoneInput";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { Country } from "@/helpers/types/types";
import showToast from "@/helpers/utils/showToast";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Contacts from "expo-contacts";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import country_data from "../../data/country_data.json";

interface ExistingContactMatch {
  id: string;
  name: string;
  phoneNumber: string;
}

// Normalize phone number for comparison
const normalizeForComparison = (phone: string, countryCode: string): string => {
  if (!phone) return "";

  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // Remove leading zeros
  cleaned = cleaned.replace(/^0+/, "");

  // Remove country code if present (e.g., 234 for Nigeria)
  const codeWithoutPlus = countryCode.replace("+", "");
  if (cleaned.startsWith(codeWithoutPlus)) {
    cleaned = cleaned.slice(codeWithoutPlus.length);
  }

  return cleaned;
};

const AddContact = () => {
  const router = useRouter();
  const { control, watch } = useForm({
    defaultValues: {
      FirstName: "",
      LastName: "",
    },
  });

  const firstName = watch("FirstName");
  const lastName = watch("LastName");

  const [phone, setPhone] = useState("");
  const [rawPhone, setRawPhone] = useState("");
  const { country } = useLocalSearchParams();
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  // States for duplicate checking
  const [existingContact, setExistingContact] =
    useState<ExistingContactMatch | null>(null);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [allContacts, setAllContacts] = useState<Contacts.Contact[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // States for saving
  const [isSaving, setIsSaving] = useState(false);

  const goBack = () => router.back();

  const currentCountry = useMemo(() => {
    return selectedCountry || country_data[153]; // Default to Nigeria (index 153)
  }, [selectedCountry]);

  // Request permission and load contacts on mount
  useEffect(() => {
    const loadContacts = async () => {
      try {
        const { status } = await Contacts.requestPermissionsAsync();
        setHasPermission(status === "granted");

        if (status === "granted") {
          const { data } = await Contacts.getContactsAsync({
            fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
          });
          setAllContacts(data);
        }
      } catch (error) {
        console.error("Error loading contacts:", error);
      }
    };

    loadContacts();
  }, []);

  useEffect(() => {
    if (country) {
      const parsed = JSON.parse(country as string);
      setSelectedCountry(parsed);
    }
  }, [country]);

  // Check for existing contact when phone number changes (debounced)
  useEffect(() => {
    if (!rawPhone || rawPhone.length < 7 || !hasPermission) {
      setExistingContact(null);
      return;
    }

    const timeoutId = setTimeout(() => {
      setIsCheckingDuplicate(true);

      const normalizedInput = normalizeForComparison(
        rawPhone,
        currentCountry.code
      );

      // Search through all contacts
      let found: ExistingContactMatch | null = null;

      for (const contact of allContacts) {
        if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
          for (const phoneObj of contact.phoneNumbers) {
            if (phoneObj.number) {
              const normalizedExisting = normalizeForComparison(
                phoneObj.number,
                currentCountry.code
              );

              // Check if numbers match (comparing last 10 digits to handle various formats)
              const inputLast10 = normalizedInput.slice(-10);
              const existingLast10 = normalizedExisting.slice(-10);

              if (inputLast10.length >= 7 && inputLast10 === existingLast10) {
                found = {
                  id: (contact as any).id || String(Math.random()),
                  name: contact.name || "Unknown",
                  phoneNumber: phoneObj.number,
                };
                break;
              }
            }
          }
          if (found) break;
        }
      }

      setExistingContact(found);
      setIsCheckingDuplicate(false);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [rawPhone, allContacts, currentCountry.code, hasPermission]);

  // Handle phone input change
  const handlePhoneChange = useCallback((formatted: string, raw: string) => {
    setPhone(formatted);
    setRawPhone(raw);
  }, []);

  // Check if form is valid
  const isFormValid = useMemo(() => {
    const hasFirstName = firstName && firstName.trim().length > 0;
    const hasValidPhone = rawPhone && rawPhone.length >= 10;
    return hasFirstName && hasValidPhone;
  }, [firstName, rawPhone]);

  // Save contact to device
  const handleSaveContact = async () => {
    if (!isFormValid) return;

    // Check permission
    if (!hasPermission) {
      Alert.alert(
        "Permission Required",
        "KudiCall needs access to your contacts to save new contacts.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    // Warn if duplicate exists
    if (existingContact) {
      Alert.alert(
        "Contact Exists",
        `This number is already saved as "${existingContact.name}". Do you want to save it anyway as a new contact?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Save Anyway", onPress: () => saveContactToDevice() },
        ]
      );
      return;
    }

    await saveContactToDevice();
  };

  const saveContactToDevice = async () => {
    setIsSaving(true);

    try {
      // Format phone number with country code
      let fullPhoneNumber = rawPhone;
      if (!rawPhone.startsWith("0") && !rawPhone.startsWith("+")) {
        // Add country code if not starting with 0 or +
        fullPhoneNumber = `${currentCountry.code}${rawPhone}`;
      } else if (rawPhone.startsWith("0")) {
        // Replace leading 0 with country code
        fullPhoneNumber = `${currentCountry.code}${rawPhone.slice(1)}`;
      }

      const newContact: Partial<Contacts.Contact> = {
        [Contacts.Fields.FirstName]: firstName.trim(),
        [Contacts.Fields.LastName]: lastName?.trim() || "",
        [Contacts.Fields.PhoneNumbers]: [
          {
            number: fullPhoneNumber,
            label: "mobile",
          },
        ],
      };

      // Use presentFormAsync for native contact UI (better UX) or addContactAsync for direct save
      // Using addContactAsync for direct save without showing native UI
      const contactId = await Contacts.addContactAsync(
        newContact as Contacts.Contact
      );

      if (contactId) {
        showToast(
          "success",
          `Contact "${firstName}${lastName ? " " + lastName : ""}" saved successfully!`
        );

        // Go back after successful save
        router.back();
      } else {
        throw new Error("Failed to save contact");
      }
    } catch (error: any) {
      console.error("Error saving contact:", error);

      // If addContactAsync fails, try presentFormAsync as fallback
      if (
        error.message?.includes("not supported") ||
        error.code === "E_CONTACTS_UNAVAILABLE"
      ) {
        try {
          let fullPhoneNumber = rawPhone;
          if (rawPhone.startsWith("0")) {
            fullPhoneNumber = `${currentCountry.code}${rawPhone.slice(1)}`;
          } else if (!rawPhone.startsWith("+")) {
            fullPhoneNumber = `${currentCountry.code}${rawPhone}`;
          }

          await Contacts.presentFormAsync(null, {
            [Contacts.Fields.FirstName]: firstName.trim(),
            [Contacts.Fields.LastName]: lastName?.trim() || "",
            [Contacts.Fields.PhoneNumbers]: [
              {
                number: fullPhoneNumber,
                label: "mobile",
              },
            ],
          } as Contacts.Contact);

          router.back();
        } catch (fallbackError) {
          console.error("Fallback also failed:", fallbackError);
          showToast("error", "Failed to save contact. Please try again.");
        }
      } else {
        showToast("error", "Failed to save contact. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, height: "100%" }}
      >
        <Wrapper paddingH={12}>
          <View className="h-full w-full py-[10px] flex-1 bg-primary">
            {/* Header */}
            <View className="flex-row justify-between items-center px-0.5 mb-2">
              <View className="flex-row items-center">
                <BackButton handlePress={goBack} otherStyles="width: 10%" />
                <Typography
                  size={20}
                  weight="700"
                  style={{ marginLeft: 10, color: Colors.white.dark }}
                >
                  Add contact
                </Typography>
              </View>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: "/(call)/UserContactQRCode" })
                }
                className="h-10 w-10 rounded-full flex-row justify-center items-center"
              >
                <ScanIcon />
              </TouchableOpacity>
            </View>

            {/* First Name */}
            <FormField
              control={control}
              name="FirstName"
              placeholder="Enter first name"
              label="First name"
              keyboardType="default"
              viewStyle={{ marginTop: 20 }}
            />

            {/* Last Name */}
            <FormField
              control={control}
              name="LastName"
              placeholder="Enter last name"
              label="Last name"
              keyboardType="default"
              viewStyle={{ marginTop: 20 }}
            />

            {/* Phone Number */}
            <View className="mt-5">
              <Typography
                size={16}
                weight="500"
                color={Colors.gray.medium}
                style={{ marginBottom: 8 }}
              >
                Phone number
              </Typography>
              <CustomPhoneInput
                onSelectCountry={() =>
                  router.push({
                    pathname: "/(auth)/CountryList",
                    params: { type: "contact" },
                  })
                }
                country={currentCountry}
                value={phone}
                onChangeText={handlePhoneChange}
              />

              {/* Existing Contact Warning (WhatsApp style) */}
              {isCheckingDuplicate && rawPhone.length >= 7 && (
                <View className="flex-row items-center mt-2 px-1">
                  <ActivityIndicator size="small" color={Colors.gray.medium} />
                  <Typography
                    size={13}
                    weight="400"
                    color={Colors.gray.medium}
                    style={{ marginLeft: 8 }}
                  >
                    Checking...
                  </Typography>
                </View>
              )}

              {existingContact && !isCheckingDuplicate && (
                <View
                  className="mt-3 p-3 rounded-xl"
                  style={{
                    backgroundColor: "rgba(255, 165, 0, 0.15)",
                    borderWidth: 1,
                    borderColor: "rgba(255, 165, 0, 0.3)",
                  }}
                >
                  <View className="flex-row items-center">
                    <Typography size={14} weight="500" color="#FFA500">
                      ⚠️ This number is already saved as
                    </Typography>
                  </View>
                  <Typography
                    size={16}
                    weight="600"
                    color="#FFA500"
                    style={{ marginTop: 4 }}
                  >
                    &quot;{existingContact.name}&quot;
                  </Typography>
                  <Typography
                    size={12}
                    weight="400"
                    color="rgba(255, 165, 0, 0.7)"
                    style={{ marginTop: 2 }}
                  >
                    {existingContact.phoneNumber}
                  </Typography>
                </View>
              )}
            </View>
          </View>

          {/* Save Button */}
          <AppButton
            title={isSaving ? "Saving..." : "Save"}
            disabled={!isFormValid || isSaving}
            handlePress={handleSaveContact}
            style={{ marginBottom: 12 }}
          />
        </Wrapper>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

export default AddContact;
