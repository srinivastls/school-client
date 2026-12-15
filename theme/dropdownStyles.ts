import { StyleSheet } from "react-native";

import { Colors, Metrics } from ".";

export const dropDownPickerStyles = StyleSheet.create({
  field: {
    minHeight: 52,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.background,
    paddingHorizontal: Metrics.x3,
  },
  menu: {
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.background,
    marginTop: Metrics.x1,
  },
  text: {
    color: Colors.text,
    fontSize: 15,
  },
  placeholder: {
    color: Colors.subtext,
    fontSize: 15,
  },
  listItem: {
    minHeight: 48,
    paddingHorizontal: Metrics.x3,
  },
  selectedItem: {
    backgroundColor: Colors.brandPrimaryBg,
  },
  selectedItemText: {
    color: Colors.brandPrimary,
    fontWeight: "700",
  },
});

export const nativePickerStyles = StyleSheet.create({
  container: {
    borderColor: Colors.border,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: Colors.background,
    overflow: "hidden",
  },
  control: {
    color: Colors.text,
    backgroundColor: Colors.background,
  },
});
