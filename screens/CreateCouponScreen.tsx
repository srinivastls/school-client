import React, { useState } from "react";
import { Snackbar } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
  CouponForm,
  CouponFormValues,
} from "../components/CouponForm";
import { Page } from "../components";
import { couponServices } from "../services";
import { Colors } from "../theme";
import { useConfirm } from "../components/ConfirmProvider";
import { RootStackParamList, RootStackScreenNames } from "../types";

const getErrorMessage = (error: unknown) => {
  const response = (error as {
    response?: { data?: { message?: string } };
  })?.response;
  return (
    response?.data?.message ?? "Unable to create coupon. Please try again."
  );
};

const CreateCouponScreenContent = () => {
  const { showAlert } = useConfirm();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (values: CouponFormValues) => {
    setSaving(true);
    setError("");
    try {
      await couponServices.createCoupon(values);
      await showAlert("Success", "Coupon created successfully.", "success");
      navigation.navigate(RootStackScreenNames.CouponList);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <CouponForm onSubmit={submit} saving={saving} />
      <Snackbar
        visible={Boolean(error)}
        onDismiss={() => setError("")}
        style={{ backgroundColor: Colors.errorBg }}
      >
        {error}
      </Snackbar>
    </Page>
  );
};

const CreateCouponScreen = () => (
  <CreateCouponScreenContent />
);

export { CreateCouponScreen };
