import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";
import {
  Button,
  Card,
  Divider,
  Snackbar,
  Switch,
  Text,
} from "react-native-paper";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";

import { useConfirm } from "./ConfirmProvider";
import {
  platformAdminServices,
  type WhatsAppEnabledServices,
  type WhatsAppServiceKey,
} from "../services/platformAdminServices";
import { Colors } from "../theme";

type ServiceDefinition = {
  key: WhatsAppServiceKey;
  label: string;
  description: string;
};

const parentServices: ServiceDefinition[] = [
  {
    key: "student_attendance",
    label: "Student attendance updates",
    description: "Notify parents when attendance is recorded or updated.",
  },
  {
    key: "student_marks",
    label: "Student marks updates",
    description: "Notify parents when student marks are published or updated.",
  },
  {
    key: "announcements",
    label: "School announcements",
    description: "Send school announcements to configured parent numbers.",
  },
  {
    key: "fee_due_reminders",
    label: "Fee due reminders",
    description: "Remind parents about upcoming or outstanding fees.",
  },
  {
    key: "fee_payment_receipts",
    label: "Fee payment receipts",
    description: "Send receipts after a fee payment is recorded.",
  },
];

const principalServices: ServiceDefinition[] = [
  {
    key: "principal_student_attendance",
    label: "Daily student attendance summary",
    description: "Send the daily student attendance summary to the principal.",
  },
  {
    key: "principal_teacher_attendance",
    label: "Daily teacher attendance summary",
    description: "Send the daily teacher attendance summary to the principal.",
  },
  {
    key: "principal_fee_collection",
    label: "Daily fee collection summary",
    description: "Send the daily fee collection summary to the principal.",
  },
];

const allServices = [...parentServices, ...principalServices];

const getEnabledValues = (
  enabled?: WhatsAppEnabledServices
): Record<WhatsAppServiceKey, boolean> =>
  allServices.reduce(
    (values, service) => ({
      ...values,
      [service.key]: enabled?.[service.key] ?? false,
    }),
    {} as Record<WhatsAppServiceKey, boolean>
  );

const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object") {
    const value = error as {
      message?: unknown;
      response?: { data?: { message?: unknown } };
    };
    const apiMessage = value.response?.data?.message;
    if (typeof apiMessage === "string" && apiMessage.trim()) {
      return apiMessage;
    }
    if (typeof value.message === "string" && value.message.trim()) {
      return value.message;
    }
  }
  return "Unable to update WhatsApp services. Please try again.";
};

export const WhatsAppServicesSection = ({
  schoolId,
}: {
  schoolId: string;
}) => {
  const { confirm } = useConfirm();
  const navigation = useNavigation();
  const [draft, setDraft] = useState<Record<WhatsAppServiceKey, boolean>>(
    getEnabledValues()
  );
  const [saved, setSaved] = useState<Record<WhatsAppServiceKey, boolean>>(
    getEnabledValues()
  );
  const [saving, setSaving] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["platform-school-whatsapp", schoolId],
    queryFn: () => platformAdminServices.getWhatsAppSettings(schoolId),
    enabled: Boolean(schoolId),
    retry: false,
  });

  useEffect(() => {
    if (data) {
      const values = getEnabledValues(data.enabled);
      setDraft(values);
      setSaved(values);
    }
  }, [data]);

  const changedKeys = useMemo(
    () =>
      allServices
        .map((service) => service.key)
        .filter((key) => draft[key] !== saved[key]),
    [draft, saved]
  );
  const hasChanges = changedKeys.length > 0;
  const hasConfiguredSettings = data?.enabled !== undefined;

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (event) => {
      if (!hasChanges || saving) {
        return;
      }

      event.preventDefault();
      void confirm({
        title: "Discard unsaved changes?",
        message: "Your WhatsApp service changes have not been saved.",
        confirmText: "Discard",
        cancelText: "Keep editing",
        destructive: true,
      }).then((confirmed) => {
        if (confirmed) {
          navigation.dispatch(event.data.action);
        }
      });
    });

    return unsubscribe;
  }, [confirm, hasChanges, navigation, saving]);

  const setAll = async (value: boolean) => {
    if (!value) {
      const confirmed = await confirm({
        title: "Disable all WhatsApp services?",
        message:
          "This will stop automatic WhatsApp messages for this school. You can enable services again before saving.",
        confirmText: "Disable all",
        cancelText: "Cancel",
        destructive: true,
      });
      if (!confirmed) return;
    }

    setDraft(getEnabledValues(
      allServices.reduce(
        (values, service) => ({ ...values, [service.key]: value }),
        {} as WhatsAppEnabledServices
      )
    ));
  };

  const save = async () => {
    if (saving || !hasChanges) return;
    setSaving(true);
    try {
      const enabled = changedKeys.reduce(
        (values, key) => ({ ...values, [key]: draft[key] }),
        {} as WhatsAppEnabledServices
      );
      const response = await platformAdminServices.updateWhatsAppSettings(
        schoolId,
        { enabled }
      );
      const nextSaved = {
        ...saved,
        ...(response.enabled ?? enabled),
      };
      setSaved(nextSaved);
      setDraft(nextSaved);
      setSnackbarMessage("WhatsApp services saved successfully.");
      setSnackbarVisible(true);
    } catch (saveError) {
      setSnackbarMessage(getErrorMessage(saveError));
      setSnackbarVisible(true);
    } finally {
      setSaving(false);
    }
  };

  const renderService = (service: ServiceDefinition) => (
    <View key={service.key} style={styles.serviceRow}>
      <View style={styles.serviceText}>
        <Text style={styles.serviceLabel}>{service.label}</Text>
        <Text style={styles.serviceDescription}>{service.description}</Text>
      </View>
      <Switch
        value={draft[service.key]}
        onValueChange={(value) =>
          setDraft((current) => ({ ...current, [service.key]: value }))
        }
        disabled={saving}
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
              Enable a service to allow automatic WhatsApp messages to be sent
              to configured parent or principal phone numbers.
            </Text>
          </View>
          {!isLoading && (
            <Button
              mode="text"
              compact
              icon="refresh"
              onPress={() => void refetch()}
              disabled={saving}
              accessibilityLabel="Refresh WhatsApp services"
            >
              Refresh
            </Button>
          )}
        </View>

        {isLoading && (
          <View style={styles.state}>
            <ActivityIndicator color={Colors.brandPrimary} />
            <Text style={styles.stateText}>Loading WhatsApp services...</Text>
          </View>
        )}

        {isError && (
          <View style={styles.state}>
            <Text style={styles.errorText}>
              Unable to load WhatsApp services: {getErrorMessage(error)}
            </Text>
            <Button mode="outlined" onPress={() => void refetch()}>
              Try again
            </Button>
          </View>
        )}

        {!isLoading && !isError && (
          <>
            {!hasConfiguredSettings && (
              <Text style={styles.emptyText}>
                No WhatsApp service settings have been configured yet. All
                services are currently disabled.
              </Text>
            )}

            <View style={styles.actions}>
              <Button
                mode="outlined"
                compact
                onPress={() => void setAll(true)}
                disabled={saving}
              >
                Enable all
              </Button>
              <Button
                mode="outlined"
                compact
                onPress={() => void setAll(false)}
                disabled={saving}
                textColor={Colors.error}
              >
                Disable all
              </Button>
            </View>

            <Text style={styles.groupTitle}>Parent notifications</Text>
            {parentServices.map(renderService)}
            <Divider />
            <Text style={styles.groupTitle}>Principal notifications</Text>
            {principalServices.map(renderService)}

            {hasChanges && (
              <Text style={styles.warningText}>
                You have unsaved changes.
              </Text>
            )}

            <Button
              mode="contained"
              onPress={() => void save()}
              disabled={saving || !hasChanges}
              loading={saving}
              style={styles.saveButton}
            >
              Save
            </Button>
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
  emptyText: {
    marginTop: 16,
    padding: 12,
    color: Colors.subtext,
    backgroundColor: "#F6F7FB",
    borderRadius: 8,
  },
  actions: { flexDirection: "row", gap: 8, marginTop: 16 },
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
  serviceDescription: { marginTop: 3, color: Colors.subtext, fontSize: 12, lineHeight: 17 },
  warningText: { marginTop: 16, color: "#8A5A00", fontWeight: "700" },
  saveButton: { marginTop: 14, borderRadius: 10 },
});
