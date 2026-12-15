import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AdminModulePlaceholder } from "./AdminModulePlaceholder";
import { RootStackParamList, RootStackScreenNames } from "../../types";

export const AdminSchoolSettings = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const items=["School profile","Academic years","Classes and sections","Fee configuration","Notification settings","Roles and permissions","Data and security settings"];
  return (
    <AdminModulePlaceholder
      title="School Settings"
      subtitle="Configure school-wide settings and master data"
      items={items}
    >
      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => navigation.navigate(RootStackScreenNames.CouponList)}
      >
        <Text>Coupons</Text>
      </TouchableOpacity>
    </AdminModulePlaceholder>
  );
}
