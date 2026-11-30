import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Divider,
  Snackbar,
  Switch,
  Text,
} from "react-native-paper";
import { useQuery } from "@tanstack/react-query";

import {
  platformAdminServices,
  type WhatsAppEnabledServices,
  type WhatsAppServiceKey,
} from "../services/platformAdminServices";
import {
  getWhatsAppSettingsErrorMessage,
  getWhatsAppSettingsViewState,
  isWhatsAppServicePending,
  setWhatsAppServiceValue,
} from "../services/platformWhatsAppUtils";
import { Colors } from "../theme";

type ServiceDefinition = {
  key: WhatsAppServiceKey;
  label: string;
  description: string;
};

const parentServices: ServiceDefinition[] = [
  {
    key: "student_attendance",
    label: "Student attendance alerts",
    description:
      "Sent to parents immediately for absent or late attendance.",
  },
  {
    key: "student_marks",
    label: "Student marks",
    description:
      "Sent to parents after the complete report-card publish succeeds.",
  },
  {
    key: "announcements",
    label: "Announcements",
    description: "Manually send published announcements to parents.",
  },
  {
    key: "fee_due_reminders",
    label: "Fee due reminders",
    description: "Manually send to students with outstanding balances.",
  },
  {
    key: "fee_payment_receipts",
    label: "Fee payment receipts",
    description: "Sent automatically after a payment succeeds.",
  },
];

const principalServices: ServiceDefinition[] = [
  {
    key: "principal_student_attendance",
    label: "Student attendance summary to principal",
    description: "Scheduled at 10:00 and 16:00.",
  },
  {
    key: "principal_teacher_attendance",
    label: "Teacher attendance summary to principal",
    description: "Scheduled at 10:00 and 16:00.",
  },
  {
    key: "principal_fee_collection",
    label: "Fee collection summary to principal",
    description: "Scheduled at 19:00.",
  },
];

const getEnabledValues = (
  enabled?: WhatsAppEnabledServices
): Record<WhatsAppServiceKey, boolean> => ({
  student_attendance: enabled?.student_attendance ?? false,
  student_marks: enabled?.student_marks ?? false,
  announcements: enabled?.announcements ?? false,
  fee_due_reminders: enabled?.fee_due_reminders ?? false,
  fee_payment_receipts: enabled?.fee_payment_receipts ?? false,
  principal_student_attendance:
    enabled?.principal_student_attendance ?? false,
  principal_teacher_attendance:
    enabled?.principal_teacher_attendance ?? false,
  principal_fee_collection: enabled?.principal_fee_collection ?? false,
});

export const WhatsAppServicesSection = ({
  schoolId,
}: {
  schoolId: string;
}) => {
  const [enabled, setEnabled] = useState<
    Record<WhatsAppServiceKey, boolean>
  >(getEnabledValues());
  const [pendingKeys, setPendingKeys] = useState<
    Set<WhatsAppServiceKey>
  >(() => new Set());
  const pendingRef = useRef(new Set<WhatsAppServiceKey>());
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["platform-school-whatsapp", schoolId],
    queryFn: () => platformAdminServices.getWhatsAppSettings(schoolId),
    enabled: Boolean(schoolId),
    retry: false,
  });
  const viewState = getWhatsAppSettingsViewState(isLoading, isError);

  useEffect(() => {
    if (data?.enabled) {
      setEnabled(getEnabledValues(data.enabled));
    }
  }, [data]);

  const updateService = async (
    key: WhatsAppServiceKey,
    value: boolean
  ) => {
    if (pendingRef.current.has(key)) return;
    const previousValue = enabled[key];
    pendingRef.current.add(key);
    setPendingKeys(new Set(pendingRef.current));

    try {
      const response = await platformAdminServices.updateWhatsAppSettings(
        schoolId,
        { enabled: { [key]: value } }
      );
      setEnabled((current) =>
        setWhatsAppServiceValue(
          current,
          key,
          response.enabled?.[key] ?? value
        )
      );
      setSnackbarMessage(`${serviceLabels[key]} updated.`);
      setSnackbarVisible(true);
    } catch (updateError: unknown) {
      setEnabled((current) =>
        setWhatsAppServiceValue(current, key, previousValue)
      );
      setSnackbarMessage(getWhatsAppSettingsErrorMessage(updateError));
      setSnackbarVisible(true);
    } finally {
      pendingRef.current.delete(key);
      setPendingKeys(new Set(pendingRef.current));
    }
  };

  const renderService = (service: ServiceDefinition) => (
    <View key={service.key} style={styles.serviceRow}>
      <View style={styles.serviceText}>
        <Text style={styles.serviceLabel}>{service.label}</Text>
        <Text style={styles.serviceDescription}>{service.description}</Text>
      </View>
      <Switch
        value={enabled[service.key]}
        onValueChange={(value) => void updateService(service.key, value)}
        disabled={isWhatsAppServicePending(pendingKeys, service.key)}
        accessibilityLabel={service.label}
        accessibilityRole="switch"
      />
    </View>
  );

  return (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>WhatsApp Services</Text>
            <Text style={styles.subtitle}>
              Manage automated and manual WhatsApp services for this school.
            </Text>
          </View>
          {viewState !== "loading" && (
            <Button
              mode="text"
              compact
              icon="refresh"
              loading={isFetching}
              onPress={() => void refetch()}
              disabled={pendingKeys.size > 0 || isFetching}
              accessibilityLabel="Refresh WhatsApp services"
            >
              Refresh
            </Button>
          )}
        </View>

        {viewState === "loading" && (
          <View style={styles.state}>
            <ActivityIndicator color={Colors.brandPrimary} />
            <Text style={styles.stateText}>Loading WhatsApp services...</Text>
          </View>
        )}

        {viewState === "error" && (
          <View style={styles.state}>
            <Text style={styles.errorText}>
              Unable to load WhatsApp services: {getWhatsAppSettingsErrorMessage(error)}
            </Text>
            <Button mode="outlined" onPress={() => void refetch()}>
              Try again
            </Button>
          </View>
        )}

        {viewState === "ready" && (
          <>
            <Text style={styles.groupTitle}>Parent notifications</Text>
            {parentServices.map(renderService)}
            <Divider />
            <Text style={styles.groupTitle}>Principal notifications</Text>
            {principalServices.map(renderService)}
            <Text style={styles.scheduleNote}>
              Scheduled summaries run Monday through Saturday in the
              school&apos;s configured timezone. Sunday is skipped and no
              holiday calendar is applied. These schedule times are
              informational and cannot be configured here.
            </Text>
          </>
        )}
      </Card.Content>
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3500}
      >
        {snackbarMessage}
      </Snackbar>
    </Card>
  );
};

const serviceLabels = [...parentServices, ...principalServices].reduce(
  (labels, service) => ({ ...labels, [service.key]: service.label }),
  {} as Record<WhatsAppServiceKey, string>
);

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBEBF0",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  headerText: { flex: 1 },
  title: { fontSize: 18, fontWeight: "800", color: "#171717" },
  subtitle: { marginTop: 4, color: Colors.subtext, lineHeight: 19 },
  state: { alignItems: "center", paddingVertical: 24, gap: 10 },
  stateText: { color: Colors.subtext },
  errorText: { color: Colors.error, textAlign: "center", marginBottom: 12 },
  groupTitle: {
    marginTop: 20,
    marginBottom: 4,
    fontSize: 14,
    fontWeight: "800",
    color: Colors.brandPrimary,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  serviceText: { flex: 1 },
  serviceLabel: { fontSize: 15, fontWeight: "700", color: "#242424" },
  serviceDescription: {
    marginTop: 3,
    color: Colors.subtext,
    fontSize: 12,
    lineHeight: 17,
  },
  scheduleNote: {
    marginTop: 12,
    color: Colors.subtext,
    fontSize: 12,
    lineHeight: 18,
  },
});
