import React, { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { StyleSheet, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";

import { useConfirm } from "./ConfirmProvider";
import { useUserStore } from "../store";
import { principalWhatsAppServices } from "../services/principalWhatsAppServices";
import {
  formatLocalDate,
  getWhatsAppErrorMessage,
  isValidIsoDate,
  parseFeeDueReminderResult,
  type FeeDueReminderResult,
} from "../services/principalWhatsAppUtils";
import { Colors } from "../theme";

export const WhatsAppFeeReminderCard = () => {
  const user = useUserStore((state) => state.user);
  const { confirm } = useConfirm();
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<FeeDueReminderResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  if (user?.role !== "PRINCIPAL" && user?.role !== "ADMIN") return null;

  const sendReminders = async () => {
    if (sending) return;
    if (!dueDate) {
      setErrorMessage("Choose a due date before sending reminders.");
      return;
    }

    const formattedDueDate = formatLocalDate(dueDate);
    if (!isValidIsoDate(formattedDueDate)) {
      setErrorMessage("Choose a valid due date.");
      return;
    }

    setSending(true);
    setErrorMessage("");
    setResult(null);
    try {
      const confirmed = await confirm({
        title: "Send school-wide WhatsApp reminders?",
        message:
          `This will send fee reminders to all active students with a positive outstanding balance, ` +
          `not only the students in the report. The backend resolves parent phone numbers from profiles. ` +
          `Due date: ${formattedDueDate}.`,
        confirmText: "Send reminders",
        cancelText: "Cancel",
      });
      if (!confirmed) return;

      const response =
        await principalWhatsAppServices.sendFeeDueReminders(formattedDueDate);
      setResult(parseFeeDueReminderResult(response.data, response.status));
    } catch (error: unknown) {
      const status =
        error &&
        typeof error === "object" &&
        "response" in error &&
        error.response &&
        typeof error.response === "object" &&
        "status" in error.response
          ? error.response.status
          : undefined;
      const data =
        error &&
        typeof error === "object" &&
        "response" in error &&
        error.response &&
        typeof error.response === "object" &&
        "data" in error.response
          ? error.response.data
          : undefined;

      if (status === 502) {
        try {
          setResult(parseFeeDueReminderResult(data, 502));
        } catch {
          setErrorMessage(
            getWhatsAppErrorMessage(
              error,
              "WhatsApp reminder submission failed. Please try again."
            )
          );
        }
      } else {
        setErrorMessage(
          getWhatsAppErrorMessage(
            error,
            "Unable to send WhatsApp fee reminders. Please try again."
          )
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text style={styles.title}>WhatsApp fee reminders</Text>
        <Text style={styles.description}>
          Send to all active students with a positive outstanding balance. This
          school-wide send is not limited by any report filters.
        </Text>
        <View style={styles.actions}>
          <Button
            mode="outlined"
            icon="calendar"
            onPress={() => {
              setErrorMessage("");
              setDatePickerVisible(true);
            }}
            disabled={sending}
          >
            {dueDate ? `Due date: ${formatLocalDate(dueDate)}` : "Choose due date"}
          </Button>
          <Button
            mode="contained"
            icon="whatsapp"
            onPress={() => void sendReminders()}
            loading={sending}
            disabled={sending}
          >
            Send WhatsApp reminders
          </Button>
        </View>
      </Card.Content>
      {datePickerVisible && (
        <DateTimePicker
          value={dueDate ?? new Date()}
          mode="date"
          onChange={(_, selectedDate) => {
            setDatePickerVisible(false);
            if (selectedDate) {
              setDueDate(selectedDate);
              setResult(null);
              setErrorMessage("");
            }
          }}
        />
      )}
      {errorMessage ? (
        <Text style={styles.errorMessage} accessibilityRole="alert">
          {errorMessage}
        </Text>
      ) : null}
      {result ? (
        <View
          style={[
            styles.result,
            result.kind === "failed" && styles.failedResult,
            result.kind === "no_outstanding_balance" && styles.neutralResult,
          ]}
          accessibilityRole="summary"
        >
          <Text style={styles.resultTitle}>
            {result.kind === "submitted"
              ? "Reminder request submitted"
              : result.kind === "no_outstanding_balance"
                ? "No outstanding balances"
                : "Reminder submission failed"}
          </Text>
          <Text style={styles.resultText}>{result.message}</Text>
          <Text style={styles.resultText}>Due date: {result.dueDate}</Text>
          <Text style={styles.resultText}>
            Students targeted: {result.studentsTargeted}
          </Text>
          <Text style={styles.resultText}>
            Recipients attempted: {result.recipientsAttempted} (attempted, not
            confirmed delivered)
          </Text>
        </View>
      ) : null}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBEBF0",
  },
  title: { fontSize: 16, fontWeight: "800", color: "#171717" },
  description: { marginTop: 6, color: Colors.subtext, lineHeight: 19 },
  actions: { gap: 8, marginTop: 14 },
  errorMessage: { color: Colors.error, marginTop: 12 },
  result: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: Colors.successBg,
    gap: 4,
  },
  failedResult: { backgroundColor: Colors.errorBg },
  neutralResult: { backgroundColor: Colors.surface },
  resultTitle: { fontWeight: "800", color: "#171717" },
  resultText: { color: "#242424" },
});
