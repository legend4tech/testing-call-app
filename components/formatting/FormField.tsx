
import { Colors } from "@/constants/Colors";
import React from "react";
import { Control, Controller, RegisterOptions } from "react-hook-form";
import {
    KeyboardType,
    StyleSheet,
    TextInput,
    TextInputProps,
    View
} from "react-native";
import Typography from "./Typography";

// Define the component's props to ensure type safety.
// These props allow the component to be flexible and reusable.
interface FormFieldProps extends TextInputProps {
  control?: Control<any>;
  name: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters' | undefined;
  onDispatch?: (value: string) => void;
  label?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  otherStyles?: any;
  trigger?: (name: string) => void;
  keyboardType?: KeyboardType;
  maxLength?: number;
  viewStyle?: any;
  textIcon?: React.ReactNode;
  disable?: boolean;
  surfixText?: React.ReactNode;
  onPress?: () => void;
  prefixText?: React.ReactNode;
  backgroundColor?: string;
  placeholderTextColor?: string;
  rules?: RegisterOptions;
}

const FormField = ({
  control,
  name,
  label,
  disable,
  trigger,
  placeholder,
  secureTextEntry,
  otherStyles,
  keyboardType,
  maxLength,
  onDispatch,
  onPress,
  viewStyle,
  surfixText,
  prefixText,
  autoCapitalize,
  backgroundColor = "#141414",
  placeholderTextColor = "rgba(236, 236, 236, .2)",
  rules,
  textIcon,
  ...rest
}: FormFieldProps) => {
  const [customError, setCustomError] = React.useState<string | null>(null);

  return (
    <View style={viewStyle}>
      {/* Container for the optional label and icon at the top of the field. */}
      <View className="flex-row gap-x-2 items-center" style={{ marginBottom: 8 }}>
        {textIcon && textIcon}
        {label && (
          <Typography
            size={16}
            weight="500"
            color={Colors.gray.medium}
          >
            {label}
          </Typography>
        )}
      </View>

      {/* Controller from react-hook-form, which connects the input to the form state. */}
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({
          field: { value, onChange, onBlur },
          fieldState: { error },
        }) => {
          const maxLengthRule = rules?.maxLength;
          const maxLengthValue = typeof maxLengthRule === 'object' ? maxLengthRule.value : maxLengthRule;


          return (
            <>
              {/* Main input container with styling for the text input. */}
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor,
                    borderColor: "transparent"
                  },
                ]}
              >
                {prefixText && (
                  <Typography
                    size={20}
                    weight="500"
                    color={Colors.gray.medium}
                    style={{ marginRight: 10 }}
                  >
                    {prefixText}
                  </Typography>
                )}

                <TextInput
                  placeholder={placeholder}
                  autoCapitalize={autoCapitalize}
                  placeholderTextColor={placeholderTextColor}
                  secureTextEntry={secureTextEntry}
                  style={[styles.input, otherStyles]}
                  value={value}
                  editable={!disable}
                  selectionColor="#fff"
                  onPress={onPress}
                  
                  onChangeText={(text) => {
                    // Check if the input exceeds the max length
                    if (maxLengthValue && text.length > maxLengthValue) {
                      // 4. Set the custom error message
                      setCustomError((rules?.maxLength as any)?.message || "Maximum length exceeded.");
                      // Do not update the form's value
                      return;
                    } else {
                      // Clear the custom error if the input is valid again
                      setCustomError(null);
                      // Update the form's value
                      onChange(text);
                      onDispatch?.(text);
                    }
                  }}


                  // onBlur={onBlur}
                  onBlur={() => {
                    onBlur();
                    // Also trigger validation on blur
                    if (trigger) {
                      trigger(name);
                    }
                  }}
                  keyboardType={keyboardType || "default"}

                  {...rest}
                />
                {surfixText && (
                  <Typography
                    size={16}
                    weight="500"
                    color={Colors.gray.medium}
                  >
                    {surfixText}
                  </Typography>
                )}
              </View>

              {/* Display the validation error message if an error exists. */}
              {error && <Typography color="#F04438" size={16} weight="500" style={styles.errorMessage}>{error.message}</Typography>}


              {customError && (
                <Typography color="#F04438" size={16} weight="500" style={styles.errorMessage}>{customError}</Typography>
              )}

            </>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    borderRadius: 200,
    // paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
  },
  input: {
    color: "#fff",
    fontWeight: "600",
    flex: 1,
    height: 56,
    fontSize: 16,
    fontFamily: "Nunito-SemiBold",
  },
  errorMessage: {

    marginTop: 5,


  },
});

export default FormField;
