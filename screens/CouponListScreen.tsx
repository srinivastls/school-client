import React, { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button, Dialog, IconButton, Portal, Snackbar, TextInput } from "react-native-paper";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
  CouponForm,
  CouponFormValues,
} from "../components/CouponForm";
import { Page } from "../components";
import { useConfirm } from "../components/ConfirmProvider";
import { couponServices, studentServices } from "../services";
import { Colors, Metrics } from "../theme";
import { nativePickerStyles } from "../theme/dropdownStyles";
import {
  Coupon,
  CouponDiscountType,
  CouponStatus,
  RootStackParamList,
  RootStackScreenNames,
} from "../types";
import { formatToIndianAmount } from "../utils";
import { Picker } from "@react-native-picker/picker";

type Filter = "ALL" | string;

const getErrorMessage = (error: unknown, fallback: string) => {
  const value = error as {
    response?: { status?: number; data?: { message?: string } };
  };
  return value.response?.data?.message ?? fallback;
};

const StatusBadge = ({ status }: { status: CouponStatus }) => (
  <View
    style={[
      styles.badge,
      status === CouponStatus.ACTIVE ? styles.activeBadge : styles.appliedBadge,
    ]}
    accessible
    accessibilityLabel={`Status ${status}`}
  >
    <Text style={styles.badgeText}>{status}</Text>
  </View>
);

const formatDiscount = (coupon: Coupon) =>
  coupon.discountType === CouponDiscountType.PERCENT
    ? `${coupon.discount}%`
    : formatToIndianAmount(Number(coupon.discount));

const CouponListScreenContent = () => {
  const { confirm, showAlert } = useConfirm();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<Filter>("ALL");
  const [typeFilter, setTypeFilter] = useState<Filter>("ALL");
  const [classFilter, setClassFilter] = useState<Filter>("ALL");
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);

  const query = useQuery({
    queryKey: ["coupons"],
    queryFn: couponServices.getAllCoupons,
  });
  const coupons = query.data?.coupons ?? [];
  const classes = useMemo(
    () => Array.from(new Set(coupons.map((coupon) => coupon.classNumber))).sort(),
    [coupons]
  );

  const filteredCoupons = useMemo(() => {
    const term = search.trim().toLowerCase();
    return coupons.filter((coupon) => {
      return (
        (!term || coupon.code.toLowerCase().includes(term)) &&
        (statusFilter === "ALL" || coupon.status === statusFilter) &&
        (typeFilter === "ALL" || coupon.discountType === typeFilter) &&
        (classFilter === "ALL" || coupon.classNumber === classFilter)
      );
    });
  }, [classFilter, coupons, search, statusFilter, typeFilter]);

  const closeForm = () => {
    if (!saving) {
      setEditing(null);
      setShowCreate(false);
    }
  };

  const save = async (values: CouponFormValues, currentCode?: string) => {
    setSaving(true);
    try {
      if (currentCode) {
        await couponServices.updateCoupon({
          currentCode,
          code: values.code,
          discount: values.discount,
          discountType: values.discountType,
          classNumber: values.classNumber,
          academicYearId: values.academicYearId,
        });
        setMessage("Coupon updated successfully.");
      } else {
        await couponServices.createCoupon(values);
        setMessage("Coupon created successfully.");
      }
      setMessageIsError(false);
      closeForm();
      await query.refetch();
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Unable to save coupon. Please try again.")
      );
      setMessageIsError(true);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (coupon: Coupon) => {
    if (coupon.status !== CouponStatus.ACTIVE) return;
    const confirmed = await confirm({
      title: "Deactivate coupon",
      message: `Deactivate coupon ${coupon.code}?`,
      confirmText: "Deactivate",
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await couponServices.editCouponStatus({
        code: coupon.code,
        status: CouponStatus.APPLIED,
      });
      setMessage("Coupon deactivated successfully.");
      setMessageIsError(false);
      await query.refetch();
    } catch (error) {
      setMessage(getErrorMessage(error, "Unable to change coupon status."));
      setMessageIsError(true);
    }
  };

  const remove = async (coupon: Coupon) => {
    const confirmed = await confirm({
      title: "Delete coupon",
      message: `Delete coupon ${coupon.code}? This action cannot be undone.`,
      confirmText: "Delete",
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await couponServices.deleteCoupon({ code: coupon.code });
      setMessage("Coupon deleted successfully.");
      setMessageIsError(false);
      await query.refetch();
    } catch (error) {
      const value = error as { response?: { status?: number } };
      setMessage(
        value.response?.status === 409
          ? "This coupon cannot be deleted because it is assigned to a student."
          : getErrorMessage(error, "Unable to delete coupon.")
      );
      setMessageIsError(true);
    }
  };

  const openStudent = async (coupon: Coupon) => {
    try {
      const student = await studentServices.getStudentByCoupon({ code: coupon.code });
      navigation.navigate(RootStackScreenNames.StudentDetails, {
        // StudentDetails has historically accepted this API response shape.
        // @ts-ignore
        student,
      });
    } catch (error) {
      setMessage(getErrorMessage(error, "Unable to load student details."));
      setMessageIsError(true);
    }
  };

  return (
    <Page isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()}>
      <View style={styles.header}>
        <Text style={styles.title}>Coupons</Text>
        <Button mode="contained" onPress={() => setShowCreate(true)}>
          Create coupon
        </Button>
      </View>
      <TextInput
        label="Search coupon code"
        mode="outlined"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
        accessibilityLabel="Search coupon code"
      />
      <View style={styles.filters}>
        <FilterPicker label="Status" value={statusFilter} onChange={setStatusFilter} options={["ALL", CouponStatus.ACTIVE, CouponStatus.APPLIED]} />
        <FilterPicker label="Type" value={typeFilter} onChange={setTypeFilter} options={["ALL", CouponDiscountType.AMOUNT, CouponDiscountType.PERCENT]} />
        <FilterPicker label="Class" value={classFilter} onChange={setClassFilter} options={["ALL", ...classes]} />
      </View>
      {filteredCoupons.length === 0 ? (
        <Text style={styles.empty}>No coupons found.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={[styles.row, styles.tableHeader]}>
              {["Coupon code", "Discount", "Type", "Class", "Created", "Status", "Actions"].map((heading) => (
                <Text key={heading} style={[styles.cell, styles.heading]}>{heading}</Text>
              ))}
            </View>
            {filteredCoupons.map((coupon) => (
              <View style={styles.row} key={coupon.id || coupon.code}>
                <Text style={styles.cell}>{coupon.code}</Text>
                <Text style={styles.cell}>{formatDiscount(coupon)}</Text>
                <Text style={styles.cell}>{coupon.discountType}</Text>
                <Text style={styles.cell}>Class {coupon.classNumber}</Text>
                <Text style={styles.cell}>{coupon.createdAt}</Text>
                <View style={styles.cell}><StatusBadge status={coupon.status} /></View>
                <View style={[styles.cell, styles.actions]}>
                  <IconButton icon="pencil" size={18} onPress={() => setEditing(coupon)} accessibilityLabel={`Edit ${coupon.code}`} />
                  {coupon.status === CouponStatus.ACTIVE && (
                    <IconButton icon="close-circle-outline" size={18} onPress={() => void changeStatus(coupon)} accessibilityLabel={`Deactivate ${coupon.code}`} />
                  )}
                  <IconButton icon="delete-outline" size={18} onPress={() => void remove(coupon)} accessibilityLabel={`Delete ${coupon.code}`} />
                  {coupon.status === CouponStatus.APPLIED && (
                    <TouchableOpacity onPress={() => void openStudent(coupon)} accessibilityRole="button">
                      <Text style={styles.link}>Student</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <Portal>
        <Dialog visible={showCreate || editing !== null} onDismiss={closeForm}>
          <Dialog.Title>{editing ? "Edit coupon" : "Create coupon"}</Dialog.Title>
          <CouponForm
            initialCoupon={editing ?? undefined}
            onSubmit={save}
            onCancel={closeForm}
            saving={saving}
          />
        </Dialog>
      </Portal>
      <Snackbar
        visible={Boolean(message)}
        onDismiss={() => setMessage("")}
        style={{ backgroundColor: messageIsError ? Colors.errorBg : Colors.successBg }}
      >
        {message}
      </Snackbar>
    </Page>
  );
};

const CouponListScreen = () => (
  <CouponListScreenContent />
);

type FilterPickerProps = {
  label: string;
  value: Filter;
  options: string[];
  onChange: (value: string) => void;
};

const FilterPicker = ({ label, value, options, onChange }: FilterPickerProps) => (
  <View style={[styles.filter, nativePickerStyles.container]}>
    <Text style={styles.filterLabel}>{label}</Text>
    <Picker selectedValue={value} onValueChange={onChange} style={nativePickerStyles.control} dropdownIconColor={Colors.brandPrimary} accessibilityLabel={`${label} filter`}>
      {options.map((option) => <Picker.Item key={option} label={option === "ALL" ? "All" : option} value={option} />)}
    </Picker>
  </View>
);

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Metrics.x3, gap: Metrics.x2 },
  title: { fontSize: 24, fontWeight: "700" },
  search: { marginBottom: Metrics.x2 },
  filters: { gap: Metrics.x2, marginBottom: Metrics.x3 },
  filter: { borderWidth: 1, borderColor: Colors.border, borderRadius: 12, backgroundColor: Colors.background, minWidth: 180, overflow: "hidden" },
  filterLabel: { color: Colors.subtext, paddingHorizontal: Metrics.x2, paddingTop: Metrics.x1 },
  row: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: Colors.border, minHeight: 58 },
  tableHeader: { backgroundColor: Colors.surface },
  cell: { width: 130, paddingHorizontal: Metrics.x2, paddingVertical: Metrics.x1 },
  heading: { fontWeight: "700" },
  actions: { width: 210, flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  badge: { borderRadius: 12, paddingHorizontal: Metrics.x2, paddingVertical: Metrics.x1 },
  activeBadge: { backgroundColor: Colors.successBg },
  appliedBadge: { backgroundColor: Colors.warningBg },
  badgeText: { fontSize: 12, fontWeight: "700" },
  link: { color: Colors.brandPrimary, textDecorationLine: "underline", paddingHorizontal: Metrics.x1 },
  empty: { textAlign: "center", marginTop: Metrics.x5, color: Colors.subtext },
});

export { CouponListScreen, StatusBadge };
