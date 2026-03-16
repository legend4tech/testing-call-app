import { Colors } from "@/constants/Colors";
import React, { useRef, useState } from "react";
import { Controller } from "react-hook-form";
import { KeyboardType, Platform, Pressable, StyleSheet, Text, TextInput, View, } from "react-native";

interface OTPFormFieldProps {
    control: any;
    name: string;
    placeholder: string;
    secureTextEntry?: boolean;
    otherStyles?: any;
    keyboardType?: KeyboardType;
    placeholderFontSize?: number;
    onSubmitEditing?:()=>void
    editable?:boolean
}

const OTPFormField = ({ control, name,editable, otherStyles,onSubmitEditing, placeholder, keyboardType, secureTextEntry, placeholderFontSize = 16, }: OTPFormFieldProps) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);

    return (
        <Controller
            control={control}
            name={name}
            render={({
                field: { value, onChange, onBlur },
                fieldState: { error },
            }) => (
                <View style={styles.fieldContainer}>
                    <View style={styles.inputWrapper}>
                        {!isFocused && !value && (
                            <Pressable style={[styles.placeholderContainer]} onPress={() => inputRef.current?.focus()}>
                                <Text style={[styles.placeholder, { fontSize: placeholderFontSize },]}>{placeholder}</Text>
                            </Pressable>
                        )}
                        <TextInput
                            ref={inputRef}
                            secureTextEntry={secureTextEntry}
                            style={[styles.input, otherStyles]}
                            value={value}
                            editable={editable}
                            onSubmitEditing={onSubmitEditing}
                            selectionColor={'#fff'}
                            onChangeText={onChange}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => { setIsFocused(false); onBlur(); }}
                            keyboardType={keyboardType ?? "default"}
                        />
                    </View>
                    {error && (<Text style={styles.errorMessage}>{error.message || "Error"}</Text>)}
                </View>
            )}
        />
    );
};

const styles = StyleSheet.create({
    fieldContainer: {
        marginBottom: 20,
    },
    inputWrapper: {
        position: "relative",
        width: "100%",
        justifyContent: "center",
        height: 56,
    },
    placeholderContainer: {
        position: "absolute",
        width: "100%",
        height: "100%",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1,
        top: -5
    },
    placeholder: {
        color: "#B5B5B5",
        letterSpacing: Platform.OS === 'ios' ? -7 : -3,
    },
    input: {
        backgroundColor: Colors.background.modal,
        color: "#fff",
        borderRadius: 200,
        paddingVertical: 16,
        paddingHorizontal: 20,
        fontSize: 16,
        fontWeight: "600",
              fontFamily: "Nunito-SemiBold",
        textAlign: 'center'
    },
    errorMessage: {
        color: "red",
        marginTop: 5,
    },
});

export default OTPFormField;
