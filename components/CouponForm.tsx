import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, HelperText, TextInput } from "react-native-paper";
import { Picker } from "@react-native-picker/picker";
import { academicYearServices, classServices } from "../services";
import {
  AcademicYear,
  Class,
  Coupon,
  CouponDiscountType,
  CreateCouponRequest,
} from "../types";
import { Colors, Metrics } from "../theme";
import { nativePickerStyles } from "../theme/dropdownStyles";

export type CouponFormValues = CreateCouponRequest;

type CouponFormProps = {
  initialCoupon?: Coupon;
  onSubmit: (
    values: CouponFormValues,
    currentCode?: string
  ) => Promise<void>;
  onCancel?: () => void;
  saving?: boolean;
};

type FormErrors = Partial<Record<keyof CouponFormValues, string>>;

const CouponForm = ({
  initialCoupon,
  onSubmit,
  onCancel,
  saving = false,
}: CouponFormProps) => {
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [yearsLoading, setYearsLoading] = useState(true);
  const [classesLoading, setClassesLoading] = useState(false);
  const [yearsError, setYearsError] = useState("");
  const [classesError, setClassesError] = useState("");
  const [yearsRetry, setYearsRetry] = useState(0);
  const [classesRetry, setClassesRetry] = useState(0);
  const [values, setValues] = useState<CouponFormValues>({
    code: initialCoupon?.code ?? "",
    discount: initialCoupon?.discount ?? "",
    discountType:
      initialCoupon?.discountType ?? CouponDiscountType.AMOUNT,
    classNumber: initialCoupon?.classNumber ?? "",
    academicYearId: initialCoupon?.academicYearId ?? "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    let active = true;
    setYearsLoading(true);
    setYearsError("");
    academicYearServices
      .getAcademicYears()
      .then((response) => {
        if (!active) return;
        const availableYears = response.academicYears ?? [];
        setYears(availableYears);
        if (availableYears.length > 0) {
          setValues((current) => ({
            ...current,
            academicYearId:
              current.academicYearId ||
              availableYears.find((year) => year.isCurrent)?.id ||
              availableYears[0].id,
          }));
        }
      })
      .catch((error: any) => {
        if (!active) return;
        console.error("Failed to load coupon academic years:", error);
        setYears([]);
        setYearsError(
          error?.response?.data?.message ??
            error?.message ??
            "Unable to load academic years. Please try again."
        );
      })
      .finally(() => {
        if (active) setYearsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [yearsRetry]);

  useEffect(() => {
    if (!values.academicYearId) {
      setClasses([]);
      setClassesError("");
      setClassesLoading(false);
      return;
    }

    let active = true;
    setClassesLoading(true);
    setClassesError("");
    classServices
      .getClassesByAcademicYear(values.academicYearId)
      .then((response) => {
        if (active) setClasses(response.classes ?? []);
      })
      .catch((error: any) => {
        if (!active) return;
        console.error("Failed to load coupon classes:", error);
        setClasses([]);
        setClassesError(
          error?.response?.data?.message ??
            error?.message ??
            "Unable to load classes. Please try again."
        );
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [values.academicYearId, classesRetry]);

  useEffect(() => {
    if (
      values.classNumber &&
      classes.length > 0 &&
      !classes.some(
        (classDetails) =>
          String(classDetails.classNumber) === values.classNumber
      )
    ) {
      setValues((current) => ({ ...current, classNumber: "" }));
    }
  }, [classes, values.classNumber]);

  const update = <K extends keyof CouponFormValues>(
    key: K,
    value: CouponFormValues[K]
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const code = values.code.trim();
    const discount = values.discount.trim();
    const numericDiscount = Number(discount);

    if (!code) nextErrors.code = "Coupon code is required.";
    if (!discount || !Number.isFinite(numericDiscount) || numericDiscount <= 0) {
      nextErrors.discount = "Discount must be a number greater than zero.";
    } else if (
      values.discountType === CouponDiscountType.PERCENT &&
      numericDiscount > 100
    ) {
      nextErrors.discount = "Percentage discount cannot exceed 100.";
    }
    if (!values.classNumber) nextErrors.classNumber = "Class is required.";
    if (!values.academicYearId) {
      nextErrors.academicYearId = "Academic year is required.";
    }

    return nextErrors;
  };

  const submit = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await onSubmit(
      { ...values, code: values.code.trim(), discount: values.discount.trim() },
      initialCoupon?.code
    );
  };

  const typeLabel = useMemo(
    () =>
      values.discountType === CouponDiscountType.PERCENT
        ? "Percentage"
        : "Amount",
    [values.discountType]
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
    >
      <TextInput
        label="Coupon code"
        mode="outlined"
        value={values.code}
        autoCapitalize="characters"
        autoFocus={!initialCoupon}
        onChangeText={(text) => update("code", text)}
        error={Boolean(errors.code)}
        accessibilityLabel="Coupon code"
      />
      <HelperText type="error" visible={Boolean(errors.code)}>
        {errors.code}
      </HelperText>

      <Text style={styles.label}>Discount type</Text>
      <View style={[styles.pickerContainer, nativePickerStyles.container]}>
        <Picker
          selectedValue={values.discountType}
          onValueChange={(value: CouponDiscountType) =>
            update("discountType", value)
          }
          style={nativePickerStyles.control}
          dropdownIconColor={Colors.brandPrimary}
          accessibilityLabel="Discount type"
        >
          <Picker.Item label="Amount" value={CouponDiscountType.AMOUNT} />
          <Picker.Item
            label="Percentage"
            value={CouponDiscountType.PERCENT}
          />
        </Picker>
      </View>

      <TextInput
        label={`Discount value (${typeLabel})`}
        mode="outlined"
        value={values.discount}
        keyboardType="decimal-pad"
        onChangeText={(text) => update("discount", text)}
        error={Boolean(errors.discount)}
        accessibilityLabel="Discount value"
      />
      <HelperText type="error" visible={Boolean(errors.discount)}>
        {errors.discount}
      </HelperText>

      <Text style={styles.label}>Academic year</Text>
      <View style={[styles.pickerContainer, nativePickerStyles.container]}>
        <Picker
          selectedValue={values.academicYearId}
          onValueChange={(value: string) => {
            update("academicYearId", value);
            update("classNumber", "");
          }}
          style={nativePickerStyles.control}
          dropdownIconColor={Colors.brandPrimary}
          enabled={!yearsLoading}
          accessibilityLabel="Academic year"
        >
          <Picker.Item label={yearsLoading ? "Loading..." : "Select year"} value="" />
          {years.map((year) => (
            <Picker.Item key={year.id} label={year.name} value={year.id} />
          ))}
        </Picker>
      </View>
      {yearsError ? (
        <View>
          <HelperText type="error" visible>
            {yearsError}
          </HelperText>
          <Button
            compact
            onPress={() => setYearsRetry((attempt) => attempt + 1)}
          >
            Retry
          </Button>
        </View>
      ) : null}
      <HelperText type="error" visible={Boolean(errors.academicYearId)}>
        {errors.academicYearId}
      </HelperText>

      <Text style={styles.label}>Class</Text>
      <View style={[styles.pickerContainer, nativePickerStyles.container]}>
        <Picker
          selectedValue={values.classNumber}
          onValueChange={(value: string) => update("classNumber", value)}
          style={nativePickerStyles.control}
          dropdownIconColor={Colors.brandPrimary}
          enabled={!classesLoading && Boolean(values.academicYearId)}
          accessibilityLabel="Class"
        >
          <Picker.Item
            label={classesLoading ? "Loading..." : "Select class"}
            value=""
          />
          {classes.map((classDetails) => (
            <Picker.Item
              key={classDetails.id}
              label={`Class ${classDetails.classNumber}`}
              value={String(classDetails.classNumber)}
            />
          ))}
        </Picker>
      </View>
      {classesError ? (
        <View>
          <HelperText type="error" visible>
            {classesError}
          </HelperText>
          <Button
            compact
            onPress={() => setClassesRetry((attempt) => attempt + 1)}
          >
            Retry
          </Button>
        </View>
      ) : null}
      <HelperText type="error" visible={Boolean(errors.classNumber)}>
        {errors.classNumber}
      </HelperText>

      <View style={styles.actions}>
        {onCancel && (
          <Button onPress={onCancel} disabled={saving}>
            Cancel
          </Button>
        )}
        <Button
          mode="contained"
          onPress={submit}
          loading={saving}
          disabled={saving || Boolean(yearsError || classesError)}
          accessibilityLabel={initialCoupon ? "Update coupon" : "Create coupon"}
        >
          {initialCoupon ? "Update coupon" : "Create coupon"}
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Metrics.x4,
    gap: Metrics.x1,
  },
  label: {
    color: Colors.subtext,
    marginTop: Metrics.x2,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.background,
    minHeight: 52,
    justifyContent: "center",
    overflow: "hidden",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Metrics.x2,
    marginTop: Metrics.x4,
    marginBottom: Metrics.x2,
  },
});

export { CouponForm };
