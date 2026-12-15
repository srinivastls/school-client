import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Avatar,
  Button,
  Card,
  Divider,
  Text,
  TouchableRipple,
} from "react-native-paper";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types";
import { RootStackScreenNames } from "../../types";
import { Colors, Metrics } from "../../theme";
import { DateTimePickerField } from "../../components/DateTimePickerField";
import {
  type FeeBreakdown,
  type MonetaryValue,
  type ParentAttendanceResponse,
  type ParentChild,
  type ParentFeesResponse,
  parentServices,
} from "../../services/parentServices";
import {
  formatParentAmount,
  formatParentDate,
  getDateRangeError,
  getParentErrorMessage,
  getPaymentAmounts,
  runLatestRequest,
} from "./parentPortalUtils";

type ChildRoute = RouteProp<
  RootStackParamList,
  RootStackScreenNames.ParentChildDetails
>;

type ChildNavigation = NativeStackNavigationProp<
  RootStackParamList,
  RootStackScreenNames.ParentChildDetails
>;

type ParentChildDetailsProps = {
  child?: ParentChild;
  embedded?: boolean;
  parentName?: string;
};

const FEE_CATEGORIES: Array<[keyof Omit<FeeBreakdown, "total">, string]> = [
  ["tuition", "Tuition"],
  ["textbook", "Textbooks"],
  ["notebook", "Notebooks"],
  ["diary", "Diary"],
  ["tie", "Tie"],
  ["belt", "Belt"],
  ["arrears", "Arrears"],
];

const ATTENDANCE_STATUSES = [
  ["PRESENT", "Present"],
  ["ABSENT", "Absent"],
  ["LATE", "Late"],
  ["HALF_DAY", "Half day"],
  ["HOLIDAY", "Holiday"],
] as const;

const formatRelationship = (relationship: string): string => (
  relationship.charAt(0) + relationship.slice(1).toLowerCase()
);

const ParentChildDetailsScreen = ({
  child: selectedChild,
  embedded = false,
  parentName,
}: ParentChildDetailsProps) => {
  const route = useRoute<ChildRoute>();
  const navigation = useNavigation<ChildNavigation>();
  const child = selectedChild ?? route.params?.child;
  const childId = child?.id ?? "";
  const section = embedded ? "overview" : route.params?.section ?? "overview";

  const [attendance, setAttendance] = useState<{
    childId: string;
    data: ParentAttendanceResponse;
  } | null>(null);
  const [fees, setFees] = useState<{
    childId: string;
    data: ParentFeesResponse;
  } | null>(null);
  const [attendanceError, setAttendanceError] = useState("");
  const [feesError, setFeesError] = useState("");
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [feesLoading, setFeesLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dateError, setDateError] = useState("");
  const attendanceRequest = useRef(0);
  const feesRequest = useRef(0);
  const appliedDates = useRef<{ fromDate?: string; toDate?: string }>({});

  const loadAttendance = useCallback(async (
    studentId: string,
    dates: { fromDate?: string; toDate?: string } = {}
  ) => {
    const requestId = ++attendanceRequest.current;
    setAttendance(null);
    setAttendanceError("");
    setAttendanceLoading(true);

    await runLatestRequest(
      () => parentServices.getChildAttendance(studentId, dates),
      requestId,
      (id) => attendanceRequest.current === id,
      {
        onSuccess: (data) => setAttendance({ childId: studentId, data }),
        onError: (error) => {
          setAttendance(null);
          setAttendanceError(getParentErrorMessage(error, "Unable to load attendance."));
        },
        onFinally: () => setAttendanceLoading(false),
      }
    );
  }, []);

  const loadFees = useCallback(async (studentId: string) => {
    const requestId = ++feesRequest.current;
    setFees(null);
    setFeesError("");
    setFeesLoading(true);

    await runLatestRequest(
      () => parentServices.getChildFees(studentId),
      requestId,
      (id) => feesRequest.current === id,
      {
        onSuccess: (data) => setFees({ childId: studentId, data }),
        onError: (error) => {
          setFees(null);
          setFeesError(getParentErrorMessage(error, "Unable to load fee history."));
        },
        onFinally: () => setFeesLoading(false),
      }
    );
  }, []);

  useEffect(() => {
    setAttendance(null);
    setFees(null);
    setAttendanceError("");
    setFeesError("");
    setDateError("");
    setFromDate("");
    setToDate("");
    appliedDates.current = {};

    if (!childId) return undefined;
    if (section === "attendance") void loadAttendance(childId);
    if (section === "fees") void loadFees(childId);

    return () => {
      attendanceRequest.current += 1;
      feesRequest.current += 1;
    };
  }, [childId, section, loadAttendance, loadFees]);

  const applyAttendanceFilters = () => {
    const from = fromDate.trim();
    const to = toDate.trim();
    const error = getDateRangeError(from, to);
    if (error) {
      attendanceRequest.current += 1;
      setAttendance(null);
      setAttendanceError("");
      setAttendanceLoading(false);
      setDateError(error);
      return;
    }

    setDateError("");
    appliedDates.current = {
      ...(from ? { fromDate: from } : {}),
      ...(to ? { toDate: to } : {}),
    };
    void loadAttendance(childId, appliedDates.current);
  };

  const openInvoice = (
    payment: ParentFeesResponse["payments"][number],
    index: number
  ) => {
    const categories = getPaymentAmounts(payment);
    const remainingBalance = payment.remainingBalance ?? payment.pendingAmount ?? "0";

    navigation.navigate(RootStackScreenNames.Invoice, {
      student: {
        id: child?.id,
        name: child?.name,
        admissionNo: child?.admissionNo,
        phone: child?.phone ?? undefined,
        classNumber: child?.class.classNumber,
        sectionName: child?.section.sectionName,
        pendingAmount: remainingBalance,
      },
      transaction: {
        id: payment.id ?? `${child?.id}-${payment.receiptNumber || payment.date}-${index}`,
        amount: payment.amount,
        date: payment.date,
        pendingAmount: remainingBalance,
        paymentMode: payment.paymentMode,
        transactionId: payment.transactionId ?? undefined,
        receiptNumber: payment.receiptNumber,
        classNumber: child?.class.classNumber,
        amountDetails: {
          tuitionFee: categories.tuition ?? "0",
          textBookFee: categories.textbook ?? "0",
          noteBookFee: categories.notebook ?? "0",
          diary: categories.diary ?? "0",
          tie: categories.tie ?? "0",
          belt: categories.belt ?? "0",
          arrears: categories.arrears ?? "0",
          other: payment.amountDetails?.other ?? "0",
        },
      },
    });
  };

  if (!child) {
    return (
      <View style={styles.centered}>
        <Text variant="titleMedium">Child information unavailable</Text>
        <Text style={styles.muted}>Return to the parent dashboard and select a linked child.</Text>
        <Button mode="contained" onPress={() => navigation.goBack()} style={styles.retryButton}>
          Go back
        </Button>
      </View>
    );
  }

  const childAttendance = attendance?.childId === childId ? attendance.data : null;
  const childFees = fees?.childId === childId ? fees.data : null;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        {embedded ? (
          <Text style={styles.parentGreeting}>
            Parent dashboard · {parentName || "Parent"}
          </Text>
        ) : (
          <Button compact icon="arrow-left" onPress={() => navigation.goBack()}>
            Back
          </Button>
        )}
        <Text variant="headlineSmall" style={styles.title}>
          {section === "attendance"
            ? "Attendance history"
            : section === "fees"
              ? "Fee payment history"
              : "Child overview"}
        </Text>
        <Text style={styles.muted}>
          {section === "attendance"
            ? "Review attendance records and filter by date"
            : section === "fees"
              ? "Review payments and outstanding balance"
              : "Attendance, marks, and fee information"}
        </Text>
      </View>

      <Card style={styles.card}>
        <Card.Content style={styles.childHeader}>
          <Avatar.Text
            size={54}
            label={child.name.charAt(0).toUpperCase()}
            style={styles.avatar}
          />
          <View style={styles.childMeta}>
            <Text variant="titleLarge" style={styles.childName}>{child.name}</Text>
            <Text style={styles.muted}>Admission No: {child.admissionNo}</Text>
            <Text style={styles.muted}>
              {child.class.displayName} · Section {child.section.sectionName}
            </Text>
            <Text style={styles.muted}>
              {formatRelationship(child.relationship)} · {child.status}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {section === "overview" && (
        <>
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.subheading}>Outstanding balance</Text>
              {child.feeBalance?.remaining ? (
                <>
                  {child.feeBalance.remaining.total === undefined ? (
                    <Text style={styles.muted}>Total balance unavailable</Text>
                  ) : (
                    <SummaryAmount
                      label="Total remaining"
                      amount={child.feeBalance.remaining.total}
                    />
                  )}
                  <FeeBreakdownRows values={child.feeBalance.remaining} />
                </>
              ) : (
                <Text style={styles.muted}>Fee balance unavailable</Text>
              )}
            </Card.Content>
          </Card>

          <Text variant="titleLarge" style={styles.sectionTitle}>Quick access</Text>
          <View style={styles.moduleGrid}>
            <ModuleCard
              icon="calendar-check"
              title="Attendance"
              subtitle="History and date filters"
              onPress={() => navigation.push(RootStackScreenNames.ParentChildDetails, {
                child,
                section: "attendance",
              })}
            />
            <ModuleCard
              icon="school"
              title="Marks"
              subtitle="Academic results"
              onPress={() => navigation.navigate(RootStackScreenNames.ParentResults, {
                studentId: child.id,
              })}
            />
            <ModuleCard
              icon="cash-multiple"
              title="Fee payments"
              subtitle="Payments and balance"
              onPress={() => navigation.push(RootStackScreenNames.ParentChildDetails, {
                child,
                section: "fees",
              })}
            />
            <ModuleCard
              icon="message-alert-outline"
              title="Complaints"
              subtitle="Submit and view history"
              onPress={() => navigation.navigate(RootStackScreenNames.ParentComplaint)}
            />
          </View>
        </>
      )}

      {section === "attendance" && (
        <>
      <Text variant="titleLarge" style={styles.sectionTitle}>Attendance</Text>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.muted}>Filter by date (YYYY-MM-DD)</Text>
          <View style={styles.dateFields}>
            <DateTimePickerField
              label="From date"
              value={fromDate}
              allowClear
              onChangeText={(value) => {
                setFromDate(value);
                setDateError("");
              }}
              format="YYYY-MM-DD"
              error={Boolean(dateError) && Boolean(fromDate)}
              style={styles.dateInput}
            />
            <DateTimePickerField
              label="To date"
              value={toDate}
              allowClear
              onChangeText={(value) => {
                setToDate(value);
                setDateError("");
              }}
              format="YYYY-MM-DD"
              error={Boolean(dateError) && Boolean(toDate)}
              style={styles.dateInput}
            />
          </View>
          {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
          <Button
            mode="contained"
            onPress={applyAttendanceFilters}
            loading={attendanceLoading}
            disabled={attendanceLoading}
            style={styles.actionButton}
          >
            Apply dates
          </Button>

          <Divider style={styles.divider} />
          {attendanceLoading ? (
            <Loading label="Loading attendance..." />
          ) : attendanceError ? (
            <RequestError
              message={attendanceError}
              onRetry={() => loadAttendance(childId, appliedDates.current)}
            />
          ) : childAttendance ? (
            <>
              <Text variant="titleMedium" style={styles.subheading}>
                Summary · {childAttendance.summary.totalRecords} records
              </Text>
              <View style={styles.summaryGrid}>
                {ATTENDANCE_STATUSES.map(([key, label]) => (
                  <View key={key} style={styles.summaryItem}>
                    <Text style={styles.summaryValue}>
                      {childAttendance.summary[key]}
                    </Text>
                    <Text style={styles.muted}>{label}</Text>
                  </View>
                ))}
              </View>
              <Divider style={styles.divider} />
              {childAttendance.attendance.length === 0 ? (
                <Text style={styles.emptyText}>No attendance records for this date range.</Text>
              ) : childAttendance.attendance.map((record, index) => (
                <View key={`${record.date}-${index}`} style={styles.recordRow}>
                  <View style={styles.recordCopy}>
                    <Text style={styles.recordTitle}>{formatParentDate(record.date)}</Text>
                    <Text style={styles.muted}>
  {record.academicYear?.name ?? "—"}
</Text>
                    {record.remark ? <Text style={styles.remark}>{record.remark}</Text> : null}
                  </View>
                  <Text style={styles.statusText}>{record.status.replaceAll("_", " ")}</Text>
                </View>
              ))}
            </>
          ) : null}
        </Card.Content>
      </Card>
        </>
      )}

      {section === "fees" && (
        <>
      <Text variant="titleLarge" style={styles.sectionTitle}>Fees</Text>
      <Card style={styles.card}>
        <Card.Content>
          {feesLoading ? (
            <Loading label="Loading fee history..." />
          ) : feesError ? (
            <RequestError message={feesError} onRetry={() => loadFees(childId)} />
          ) : childFees ? (
            <>
              <View style={styles.feeSummaryTop}>
                <SummaryAmount label="Total paid" amount={childFees.summary.totalPaid} />
                <SummaryAmount label="Remaining" amount={childFees.summary.remaining.total} />
                <SummaryAmount label="Payments" amount={childFees.summary.paymentCount} />
              </View>
              <Text variant="titleMedium" style={styles.subheading}>Remaining by category</Text>
              <FeeBreakdownRows values={childFees.summary.remaining} />
              <Divider style={styles.divider} />
              <Text variant="titleMedium" style={styles.subheading}>Payment history</Text>
              {childFees.payments.length === 0 ? (
                <Text style={styles.emptyText}>No fee payments have been recorded.</Text>
              ) : childFees.payments.map((payment, index) => (
                <View key={payment.id ?? payment.receiptNumber ?? `${payment.date}-${index}`} style={styles.paymentCard}>
                  <View style={styles.paymentHeader}>
                    <View style={styles.recordCopy}>
                      <Text style={styles.recordTitle}>{formatParentDate(payment.date)}</Text>
                      <Text style={styles.muted}>Receipt: {payment.receiptNumber || "—"}</Text>
                    </View>
                    <Text style={styles.paymentAmount}>{formatParentAmount(payment.amount)}</Text>
                  </View>
                  <Text style={styles.muted}>
                    {payment.paymentMode || "Payment mode unavailable"}
                    {payment.transactionId ? ` · Transaction ${payment.transactionId}` : ""}
                  </Text>
                  <Text style={styles.paymentBalance}>
                    Balance after payment: {formatParentAmount(payment.remainingBalance ?? payment.pendingAmount)}
                  </Text>
                  <FeeBreakdownRows values={getPaymentAmounts(payment)} compact />
                  <Button
                    mode="outlined"
                    icon="file-document-outline"
                    onPress={() => openInvoice(payment, index)}
                    style={styles.invoiceButton}
                  >
                    View / download invoice
                  </Button>
                </View>
              ))}
            </>
          ) : null}
        </Card.Content>
      </Card>
        </>
      )}
    </ScrollView>
  );
};

const ModuleCard = ({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) => (
  <TouchableRipple onPress={onPress} style={styles.moduleTouchable} borderless>
    <Card style={styles.moduleCard}>
      <Card.Content>
        <Avatar.Icon size={40} icon={icon} style={styles.moduleIcon} />
        <Text variant="titleMedium" style={styles.moduleTitle}>{title}</Text>
        <Text style={styles.muted}>{subtitle}</Text>
      </Card.Content>
    </Card>
  </TouchableRipple>
);

const FeeBreakdownRows = ({
  values,
  compact = false,
}: {
  values: Partial<FeeBreakdown>;
  compact?: boolean;
}) => (
  <View style={[styles.feeGrid, compact && styles.compactFeeGrid]}>
    {FEE_CATEGORIES.map(([key, label]) => (
      <View key={key} style={styles.feeCategory}>
        <Text style={styles.muted}>{label}</Text>
        <Text style={styles.feeValue}>{formatParentAmount(values[key])}</Text>
      </View>
    ))}
  </View>
);

const SummaryAmount = ({ label, amount }: { label: string; amount: MonetaryValue }) => (
  <View style={styles.summaryAmount}>
    <Text style={styles.muted}>{label}</Text>
    <Text style={styles.summaryValue}>{formatParentAmount(amount)}</Text>
  </View>
);

const Loading = ({ label }: { label: string }) => (
  <View style={styles.inlineState}>
    <ActivityIndicator size="small" />
    <Text style={styles.muted}>{label}</Text>
  </View>
);

const RequestError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <View style={styles.errorState}>
    <Text style={styles.errorText}>{message}</Text>
    <Button onPress={onRetry}>Retry</Button>
  </View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { padding: Metrics.x4, paddingBottom: Metrics.x8 },
  heading: { marginBottom: Metrics.x3 },
  parentGreeting: { color: Colors.brandPrimary, fontSize: 13, fontWeight: "700" },
  title: { marginTop: Metrics.x1, fontWeight: "800", color: "#171717" },
  muted: { color: Colors.subtext, fontSize: 12, marginTop: 3 },
  card: { marginBottom: Metrics.x4, borderRadius: 16, backgroundColor: "#FFFFFF" },
  childHeader: { flexDirection: "row", alignItems: "center" },
  avatar: { backgroundColor: Colors.brandPrimary },
  childMeta: { flex: 1, marginLeft: Metrics.x3 },
  childName: { fontWeight: "800", color: "#171717" },
  sectionTitle: { marginBottom: Metrics.x2, fontWeight: "800", color: "#171717" },
  dateFields: { flexDirection: "row", gap: Metrics.x2, marginTop: Metrics.x2 },
  dateInput: { flex: 1, minWidth: 0, backgroundColor: "#FFFFFF" },
  actionButton: { alignSelf: "flex-start", marginTop: Metrics.x2 },
  divider: { marginVertical: Metrics.x3 },
  subheading: { fontWeight: "700", marginBottom: Metrics.x2 },
  summaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: Metrics.x2 },
  summaryItem: { width: "31%", minWidth: 80, paddingVertical: Metrics.x2 },
  summaryValue: { fontSize: 16, fontWeight: "800", color: "#171717" },
  recordRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Metrics.x2,
    paddingVertical: Metrics.x2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E9EBF0",
  },
  recordCopy: { flex: 1, minWidth: 0 },
  recordTitle: { fontWeight: "700", color: "#171717" },
  remark: { marginTop: 3, fontSize: 12, color: "#545B66" },
  statusText: { fontSize: 11, fontWeight: "800", color: Colors.brandPrimary },
  feeSummaryTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: Metrics.x2 },
  summaryAmount: { minWidth: 90, flex: 1 },
  feeGrid: { flexDirection: "row", flexWrap: "wrap", rowGap: Metrics.x2, marginTop: Metrics.x1 },
  compactFeeGrid: { marginTop: Metrics.x2 },
  feeCategory: { width: "50%", paddingRight: Metrics.x2 },
  feeValue: { marginTop: 2, fontSize: 13, fontWeight: "700", color: "#171717" },
  moduleGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  moduleTouchable: { width: "48.5%", marginBottom: Metrics.x3, borderRadius: 14, overflow: "hidden" },
  moduleCard: { minHeight: 150, borderRadius: 14, backgroundColor: "#FFFFFF" },
  moduleIcon: { backgroundColor: Colors.brandPrimaryBg },
  moduleTitle: { marginTop: Metrics.x2, fontWeight: "800", color: "#171717" },
  paymentCard: { paddingVertical: Metrics.x3, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E9EBF0" },
  paymentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: Metrics.x2 },
  paymentAmount: { fontSize: 16, fontWeight: "800", color: "#171717" },
  paymentBalance: { marginTop: Metrics.x1, fontSize: 12, fontWeight: "700", color: "#303743" },
  invoiceButton: { alignSelf: "flex-start", marginTop: Metrics.x2 },
  inlineState: { flexDirection: "row", alignItems: "center", gap: Metrics.x2, paddingVertical: Metrics.x2 },
  errorState: { alignItems: "flex-start", paddingVertical: Metrics.x1 },
  errorText: { color: "#B42318", fontSize: 12, lineHeight: 18 },
  emptyText: { color: Colors.subtext, fontSize: 13, textAlign: "center", paddingVertical: Metrics.x3 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: Metrics.x5, backgroundColor: "#F7F8FC" },
  retryButton: { marginTop: Metrics.x3 },
});

export { ParentChildDetailsScreen };
export default ParentChildDetailsScreen;
