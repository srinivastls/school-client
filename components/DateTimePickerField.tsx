import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { IconButton, Text, TextInput } from "react-native-paper";

export type PickerFormat = "DD/MM/YYYY" | "YYYY-MM-DD" | "YYYY-MM" | "HH:mm";
type PickerMode = "date" | "time";

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  format?: PickerFormat;
  mode?: PickerMode;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  allowClear?: boolean;
  style?: StyleProp<ViewStyle>;
};

const makeLocalDate = (year: number, month: number, day: number) => {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
};

const parseDate = (value: string): Date | null => {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (isoMatch) {
    return makeLocalDate(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      Number(isoMatch[3])
    );
  }

  const displayMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (displayMatch) {
    return makeLocalDate(
      Number(displayMatch[3]),
      Number(displayMatch[2]),
      Number(displayMatch[1])
    );
  }

  const monthMatch = /^(\d{4})-(\d{2})$/.exec(value);
  if (monthMatch) {
    return makeLocalDate(Number(monthMatch[1]), Number(monthMatch[2]), 1);
  }

  return null;
};

const formatDate = (date: Date, format: PickerFormat) => {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  if (format === "DD/MM/YYYY") return `${day}/${month}/${year}`;
  if (format === "YYYY-MM") return `${year}-${month}`;
  return `${year}-${month}-${day}`;
};

const parseTime = (value: string): Date | null => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return null;

  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date;
};

const formatTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;

export const DateTimePickerField = ({
  label,
  value,
  onChangeText,
  format = "YYYY-MM-DD",
  mode = "date",
  placeholder,
  disabled = false,
  error = false,
  allowClear = false,
  style,
}: Props) => {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerError, setPickerError] = useState("");
  const pickerFormat = mode === "time" ? "HH:mm" : format;
  const parsedValue =
    mode === "time" ? parseTime(value) : parseDate(value);
  const pickerValue = parsedValue ?? new Date();

  const handleDateChange = (selectedDate?: Date) => {
    if (!selectedDate) return;
    onChangeText(
      mode === "time"
        ? formatTime(selectedDate)
        : formatDate(selectedDate, pickerFormat)
    );
  };

  const openPicker = () => {
    if (disabled) return;
    setPickerError("");

    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: pickerValue,
        mode,
        onChange: (_, selectedDate) => handleDateChange(selectedDate),
        onError: () => {
          setPickerError("Could not open the date picker. Please try again.");
        },
      });
      return;
    }

    setPickerVisible(true);
  };

  if (Platform.OS === "web") {
    const inputType =
      mode === "time" ? "time" : format === "YYYY-MM" ? "month" : "date";
    const inputValue =
      mode === "time"
        ? value
        : format === "YYYY-MM"
          ? parsedValue
            ? formatDate(parsedValue, format)
            : ""
          : parsedValue
            ? formatDate(parsedValue, "YYYY-MM-DD")
            : "";

    return (
      <View style={style}>
        <Text style={styles.webLabel}>{label}</Text>
        {React.createElement("input", {
          type: inputType,
          value: inputValue,
          disabled,
          "aria-label": label,
          onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
            const selectedValue = event.target.value;
            if (!selectedValue) {
              if (allowClear) onChangeText("");
              return;
            }
            if (mode === "time" || format === "YYYY-MM") {
              onChangeText(selectedValue);
              return;
            }

            const selectedDate = parseDate(selectedValue);
            if (selectedDate) {
              onChangeText(formatDate(selectedDate, format));
            }
          },
          style: {
            boxSizing: "border-box",
            width: "100%",
            minHeight: 48,
            border: `1px solid ${error ? "#b3261e" : "#79747e"}`,
            borderRadius: 4,
            padding: "12px",
            backgroundColor: disabled ? "#f5f5f5" : "#ffffff",
            color: "#1c1b1f",
            fontSize: 16,
            fontFamily: "inherit",
          } as React.CSSProperties,
        })}
      </View>
    );
  }

  return (
    <View style={style}>
      <View style={styles.fieldRow}>
        <Pressable
          style={styles.fieldPressable}
          onPress={openPicker}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={`Opens ${mode === "time" ? "time" : "date"} picker`}
        >
          <View pointerEvents="none">
            <TextInput
              mode="outlined"
              label={label}
              value={
                mode === "time"
                  ? value
                  : parsedValue
                    ? formatDate(parsedValue, format)
                    : value
              }
              placeholder={placeholder}
              editable={false}
              showSoftInputOnFocus={false}
              disabled={disabled}
              error={error || !!pickerError}
              style={styles.fieldInput}
            />
          </View>
        </Pressable>
        {allowClear && value ? (
          <IconButton
            icon="close"
            size={18}
            disabled={disabled}
            accessibilityLabel={`Clear ${label}`}
            onPress={() => onChangeText("")}
          />
        ) : null}
        <IconButton
          icon={mode === "time" ? "clock-outline" : "calendar"}
          disabled={disabled}
          accessibilityLabel={`Open ${label} picker`}
          onPress={openPicker}
        />
      </View>
      {!!pickerError && (
        <Text style={styles.pickerError} accessibilityLiveRegion="polite">
          {pickerError}
        </Text>
      )}
      {pickerVisible && Platform.OS !== "android" && (
        <DateTimePicker
          value={pickerValue}
          mode={mode}
          onChange={(_, selectedDate) => {
            setPickerVisible(false);
            handleDateChange(selectedDate);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fieldPressable: {
    flex: 1,
  },
  fieldInput: {
    width: "100%",
  },
  pickerError: {
    color: "#b3261e",
    marginTop: 4,
  },
  webLabel: {
    marginBottom: 6,
  },
});
