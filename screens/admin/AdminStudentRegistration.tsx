import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useConfirm } from "../../components/ConfirmProvider";
import { RootStackParamList, RootStackScreenNames } from "../../types";
import { Colors } from "../../theme";
import { DateTimePickerField } from "../../components/DateTimePickerField";
import { studentServices } from "../../services/studentServices";
import { ParentAccountOutcomeDialog } from "../../components/ParentAccountOutcomeDialog";
import { ParentAccountSetup } from "../../types";
import {
  getParentAccountFromError,
  isNonEmptyAlphabetsWithSpace,
  isValidIndianMobileNumber,
  isValidPhoneNo,
} from "../../utils";
import styles from "./admin.styles";

type Props = NativeStackScreenProps<
  RootStackParamList,
  RootStackScreenNames.AdminStudentRegistration
>;

type Option = { label: string; value: string };

type FormState = {
  admissionNo: string;
  name: string;
  aadhaar: string;
  fatherName: string;
  dob: string;
  doj: string;
  phoneNo: string;
  academicYearId: string;
  classNumber: string;
  sectionName: string;
  tie: string;
  belt: string;
  arrears: string;
  diary: string;
  couponCode: string;
  tcNo: string;
  parentName: string;
  parentPhone: string;
  parentRelationship: string;
};

const initialForm: FormState = {
  admissionNo: "",
  name: "",
  aadhaar: "",
  fatherName: "",
  dob: "",
  doj: "",
  phoneNo: "",
  academicYearId: "",
  classNumber: "",
  sectionName: "",
  tie: "0",
  belt: "0",
  arrears: "0",
  diary: "0",
  couponCode: "",
  tcNo: "",
  parentName: "",
  parentPhone: "",
  parentRelationship: "FATHER",
};

const getRoot = (response: any) => response?.data ?? response ?? {};

const getArray = (root: any, keys: string[]) => {
  for (const key of keys) {
    if (Array.isArray(root?.[key])) return root[key];
  }
  return [];
};

const toOption = (item: any, type: "year" | "class" | "section"): Option | null => {
  if (typeof item === "string" || typeof item === "number") {
    return { label: String(item), value: String(item) };
  }

  if (!item || typeof item !== "object") return null;

  const value =
    type === "year"
      ? item.id ?? item.academicYearId ?? item.value
      : type === "class"
        ? item.classNumber ?? item.classNo ?? item.value ?? item.id
        : item.sectionName ?? item.name ?? item.value ?? item.id;

  const label =
    type === "year"
      ? item.name ?? item.academicYearName ?? item.label ?? value
      : type === "class"
        ? item.displayName ?? item.className ?? item.name ?? value
        : item.sectionName ?? item.name ?? item.label ?? value;

  return value == null ? null : { label: String(label ?? value), value: String(value) };
};

const normalizeOptions = (response: any) => {
  const root = getRoot(response);

  return {
    years: getArray(root, ["academicYears", "academicYearOptions", "years"])
      .map((item) => toOption(item, "year"))
      .filter(Boolean) as Option[],
    classes: getArray(root, ["classes", "classOptions", "classNumbers"])
      .map((item) => toOption(item, "class"))
      .filter(Boolean) as Option[],
    sections: getArray(root, ["sections", "sectionOptions"])
      .map((item) => toOption(item, "section"))
      .filter(Boolean) as Option[],
  };
};

export  const AdminStudentRegistration = ({ navigation }: Props) => {
  const [form, setForm] = useState<FormState>(initialForm);
  const [years, setYears] = useState<Option[]>([]);
  const [classes, setClasses] = useState<Option[]>([]);
  const [sections, setSections] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parentAccountOutcome, setParentAccountOutcome] =
    useState<ParentAccountSetup | null>(null);
  const { showAlert, showError } = useConfirm();

  const update = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const response = await studentServices.getRegistrationOptions();
        const options = normalizeOptions(response);

        setYears(options.years);
        setClasses(options.classes);
        setSections(options.sections);

        setForm((current) => ({
          ...current,
          academicYearId:
            current.academicYearId || (options.years.length === 1 ? options.years[0].value : ""),
          classNumber:
            current.classNumber || (options.classes.length === 1 ? options.classes[0].value : ""),
          sectionName:
            current.sectionName || (options.sections.length === 1 ? options.sections[0].value : ""),
        }));
      } catch (requestError) {
        await showError(
          requestError,
          "Unable to load registration options."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    void loadOptions();
  }, [showError]);

  const submit = async () => {
    const required: Array<keyof FormState> = [
      "admissionNo",
      "name",
      "fatherName",
      "dob",
      "doj",
      "phoneNo",
      "parentName",
      "parentPhone",
      "academicYearId",
      "classNumber",
      "sectionName",
    ];

    if (required.some((key) => !form[key].trim())) {
      await showAlert("Missing details", "Complete all required fields.", "error");
      return;
    }

    if (!isNonEmptyAlphabetsWithSpace(form.parentName.trim())) {
      await showAlert("Invalid parent name", "Enter a valid parent/guardian name.", "error");
      return;
    }

    if (!isValidIndianMobileNumber(form.parentPhone.trim())) {
      await showAlert(
        "Invalid parent mobile number",
        "Enter a valid 10-digit Indian mobile number.",
        "error"
      );
      return;
    }

    if (!isValidPhoneNo(form.phoneNo.trim())) {
      await showAlert("Invalid student phone number", "Enter a valid 10-digit phone number.", "error");
      return;
    }

    if (!["FATHER", "MOTHER", "GUARDIAN"].includes(form.parentRelationship)) {
      await showAlert("Invalid relationship", "Select a parent/guardian relationship.", "error");
      return;
    }

    try {
      setSaving(true);

      const response = await studentServices.createStudent({
        ...form,
        tie: Number(form.tie) || 0,
        belt: Number(form.belt) || 0,
        arrears: Number(form.arrears) || 0,
        diary: Number(form.diary) || 0,
        siblings: [],
      } as any);

      if (response.parentAccount) {
        setParentAccountOutcome(response.parentAccount);
      } else {
        await showAlert("Success", "Student created successfully.", "success");
        navigation.goBack();
      }
    } catch (requestError) {
      await showError(
        requestError,
        "Unable to create student."
      );
      const parentAccount = getParentAccountFromError(requestError);
      if (parentAccount) {
        setParentAccountOutcome(parentAccount);
      }
    } finally {
      setSaving(false);
    }
  };

  const renderOptions = (
    label: string,
    options: Option[],
    value: string,
    onChange: (value: string) => void
  ) => (
    <View style={styles.registrationField}>
      <Text style={styles.registrationLabel}>{label}</Text>
      {options.length ? (
        <View style={styles.optionWrap}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={[styles.option, value === option.value && styles.optionSelected]}
            >
              <Text style={[styles.optionText, value === option.value && styles.optionTextSelected]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Text style={styles.helper}>No options returned; use the text field below.</Text>
      )}
    </View>
  );

  const renderInput = (key: keyof FormState, label: string, placeholder?: string) => (
    <View style={styles.registrationField} key={key}>
      <Text style={styles.registrationLabel}>{label}</Text>
      <TextInput
        value={form[key]}
        onChangeText={(value) =>
          update(
            key,
            key === "parentPhone"
              ? value.replace(/\D/g, "").slice(0, 10)
              : value
          )
        }
        placeholder={placeholder ?? label}
        placeholderTextColor={Colors.subtext}
        keyboardType={key === "parentPhone" || key === "phoneNo" ? "phone-pad" : "default"}
        maxLength={key === "parentPhone" || key === "phoneNo" ? 10 : undefined}
        accessibilityLabel={label}
        style={styles.registrationInput}
      />
    </View>
  );

  const renderDateInput = (key: "dob" | "doj", label: string) => (
    <View style={styles.registrationField} key={key}>
      <DateTimePickerField
        label={label}
        value={form[key]}
        onChangeText={(value) => update(key, value)}
        format="YYYY-MM-DD"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.registrationContainer}>
        <Text style={styles.registrationTitle}>Add Student</Text>
        <Text style={styles.registrationSubtitle}>Create a student record from the admin portal.</Text>

        {loadingOptions ? (
          <ActivityIndicator color={Colors.brandPrimary} />
        ) : (
          <>
            {renderOptions("Academic year", years, form.academicYearId, (value) =>
              update("academicYearId", value)
            )}
            {renderOptions("Class", classes, form.classNumber, (value) =>
              update("classNumber", value)
            )}
            {renderOptions("Section", sections, form.sectionName, (value) =>
              update("sectionName", value)
            )}
          </>
        )}

        {renderInput("admissionNo", "Admission number")}
        {renderInput("name", "Student name")}
        {renderInput("aadhaar", "Aadhaar")}
        {renderInput("fatherName", "Father name")}
        {renderDateInput("dob", "Date of birth")}
        {renderDateInput("doj", "Date of joining")}
        {renderInput("phoneNo", "Student phone number")}
        {renderInput("parentName", "Parent / guardian name")}
        {renderInput("parentPhone", "Parent / guardian mobile number")}
        {renderInput("tie", "Tie amount")}
        {renderInput("belt", "Belt amount")}
        {renderInput("arrears", "Arrears amount")}
        {renderInput("diary", "Diary amount")}
        {renderInput("couponCode", "Coupon code")}
        {renderInput("tcNo", "Transfer certificate number")}
        {renderOptions(
          "Parent / guardian relationship",
          [
            { label: "Father", value: "FATHER" },
            { label: "Mother", value: "MOTHER" },
            { label: "Guardian", value: "GUARDIAN" },
          ],
          form.parentRelationship,
          (value) => update("parentRelationship", value)
        )}

        <Pressable style={styles.submitButton} onPress={submit} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={Colors.textOnPrimary} />
          ) : (
            <Text style={styles.submitText}>Create student</Text>
          )}
        </Pressable>
      </ScrollView>
      <ParentAccountOutcomeDialog
        account={parentAccountOutcome}
        onDismiss={() => {
          setParentAccountOutcome(null);
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
}

