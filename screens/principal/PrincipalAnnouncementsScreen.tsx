import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
} from "react-native-paper";

import { useConfirm } from "../../components/ConfirmProvider";
import { useUserStore } from "../../store";
import { principalWhatsAppServices } from "../../services/principalWhatsAppServices";
import {
  getWhatsAppErrorMessage,
  isWhatsAppAnnouncementEligible,
  parseAnnouncementSendResult,
  parseWhatsAppAnnouncements,
  type AnnouncementSendResult,
  type WhatsAppAnnouncement,
} from "../../services/principalWhatsAppUtils";
import { Colors } from "../../theme";
import { nativePickerStyles } from "../../theme/dropdownStyles";

const PrincipalAnnouncementsScreen = () => {
  const user = useUserStore((state) => state.user);
  const { confirm } = useConfirm();
  const canManageAnnouncements =
    user?.role === "PRINCIPAL" || user?.role === "ADMIN";
  const [announcements, setAnnouncements] = useState<WhatsAppAnnouncement[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sendResult, setSendResult] =
    useState<AnnouncementSendResult | null>(null);

  const loadAnnouncements = useCallback(async () => {
    if (!canManageAnnouncements) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await principalWhatsAppServices.getAnnouncements();
      const loaded = parseWhatsAppAnnouncements(response);
      setAnnouncements(loaded);
      setSelectedId((current) =>
        loaded.some((announcement) => announcement.id === current)
          ? current
          : loaded[0]?.id ?? ""
      );
    } catch (loadError: unknown) {
      setError(
        getWhatsAppErrorMessage(
          loadError,
          "Unable to load WhatsApp-eligible announcements. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [canManageAnnouncements]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  const selectedAnnouncement = useMemo(
    () => announcements.find((announcement) => announcement.id === selectedId),
    [announcements, selectedId]
  );

  const sendAnnouncement = async () => {
    if (sending || !selectedAnnouncement) return;
    if (!isWhatsAppAnnouncementEligible(selectedAnnouncement)) {
      setSendError(
        "Only published, unexpired ALL or PARENT announcements can be sent."
      );
      return;
    }

    setSending(true);
    setSendError("");
    setSendResult(null);
    try {
      const confirmed = await confirm({
        title: "Send announcement via WhatsApp?",
        message:
          `"${selectedAnnouncement.title}" will be sent to its saved class and audience. ` +
          "The backend resolves parent phone numbers from profiles.",
        confirmText: "Send via WhatsApp",
        cancelText: "Cancel",
      });
      if (!confirmed) return;

      const response =
        await principalWhatsAppServices.sendAnnouncement(selectedAnnouncement.id);
      setSendResult(
        parseAnnouncementSendResult(response.data, response.status)
      );
    } catch (sendRequestError: unknown) {
      setSendError(
        getWhatsAppErrorMessage(
          sendRequestError,
          "WhatsApp announcement submission failed. Please try again."
        )
      );
    } finally {
      setSending(false);
    }
  };

  if (!canManageAnnouncements) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          You are not authorized to manage announcements.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <View style={styles.headingText}>
            <Text variant="headlineSmall" style={styles.title}>
              Announcements
            </Text>
            <Text style={styles.subtitle}>
              Select a published announcement for its saved class and audience
              targeting.
            </Text>
          </View>
          <Button
            mode="text"
            icon="refresh"
            onPress={() => void loadAnnouncements()}
            disabled={loading || sending}
            accessibilityLabel="Refresh eligible announcements"
          >
            Refresh
          </Button>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>Published announcements</Text>
            {loading ? (
              <View style={styles.state}>
                <ActivityIndicator color={Colors.brandPrimary} />
                <Text style={styles.stateText}>Loading announcements...</Text>
              </View>
            ) : error ? (
              <>
                <Text style={styles.errorText} accessibilityRole="alert">
                  {error}
                </Text>
                <Button mode="outlined" onPress={() => void loadAnnouncements()}>
                  Try again
                </Button>
              </>
            ) : announcements.length === 0 ? (
              <Text style={styles.emptyText}>
                No published, unexpired announcements for ALL or PARENT are
                available.
              </Text>
            ) : (
              <>
                <View style={[styles.picker, nativePickerStyles.container]}>
                  <Picker
                    selectedValue={selectedId}
                    onValueChange={(value: string) => {
                      setSelectedId(value);
                      setSendError("");
                      setSendResult(null);
                    }}
                    style={nativePickerStyles.control}
                    dropdownIconColor={Colors.brandPrimary}
                    enabled={!sending}
                    accessibilityLabel="Select an announcement to send"
                  >
                    {announcements.map((announcement) => (
                      <Picker.Item
                        key={announcement.id}
                        value={announcement.id}
                        label={`${announcement.title} - ${announcement.targetRole} - ${
                          announcement.targetClassId
                            ? `Class ${announcement.targetClassId}`
                            : "All classes"
                        }`}
                      />
                    ))}
                  </Picker>
                </View>

                {selectedAnnouncement ? (
                  <View style={styles.details}>
                    <Text style={styles.announcementTitle}>
                      {selectedAnnouncement.title}
                    </Text>
                    <Text style={styles.meta}>
                      Audience: {selectedAnnouncement.targetRole}
                    </Text>
                    <Text style={styles.meta}>
                      Target class:{" "}
                      {selectedAnnouncement.targetClassId ?? "All classes"}
                    </Text>
                    {selectedAnnouncement.body ? (
                      <Text style={styles.body}>
                        {selectedAnnouncement.body}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                <Button
                  mode="contained"
                  icon="whatsapp"
                  onPress={() => void sendAnnouncement()}
                  loading={sending}
                  disabled={
                    sending ||
                    !selectedAnnouncement ||
                    !isWhatsAppAnnouncementEligible(selectedAnnouncement)
                  }
                  style={styles.sendButton}
                >
                  Send via WhatsApp
                </Button>
              </>
            )}
          </Card.Content>
        </Card>

        {sendError ? (
          <Card style={styles.errorCard}>
            <Card.Content>
              <Text style={styles.errorText} accessibilityRole="alert">
                {sendError}
              </Text>
            </Card.Content>
          </Card>
        ) : null}

        {sendResult ? (
          <Card
            style={
              sendResult.kind === "no_targets"
                ? styles.neutralCard
                : styles.resultCard
            }
            accessibilityRole="summary"
          >
            <Card.Content>
              <Text style={styles.announcementTitle}>
                {sendResult.kind === "submitted"
                  ? "WhatsApp submission accepted"
                  : "No recipients matched"}
              </Text>
              <Text style={styles.body}>{sendResult.message}</Text>
              <Text style={styles.meta}>
                Recipients: {sendResult.recipients}
              </Text>
            </Card.Content>
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
};

export default PrincipalAnnouncementsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F7FA" },
  content: { padding: 16, paddingBottom: 32 },
  heading: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 16,
  },
  headingText: { flex: 1 },
  title: { color: "#171717", fontWeight: "800" },
  subtitle: { marginTop: 4, color: Colors.subtext, lineHeight: 19 },
  card: {
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBEBF0",
  },
  label: { fontWeight: "700", color: "#242424", marginBottom: 8 },
  picker: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.background,
    overflow: "hidden",
  },
  details: {
    marginTop: 14,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F7F8FC",
  },
  announcementTitle: { fontSize: 16, fontWeight: "800", color: "#171717" },
  body: { marginTop: 8, color: "#333333", lineHeight: 20 },
  meta: { marginTop: 6, color: Colors.subtext, fontSize: 12 },
  sendButton: { marginTop: 14, alignSelf: "flex-start" },
  state: { alignItems: "center", paddingVertical: 28, gap: 10 },
  stateText: { color: Colors.subtext },
  errorText: { color: Colors.error, marginBottom: 12 },
  errorCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.error,
    backgroundColor: "#FFFFFF",
  },
  emptyText: { color: Colors.subtext, paddingVertical: 8 },
  resultCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.successBg,
    backgroundColor: "#FFFFFF",
  },
  neutralCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  center: { flex: 1, justifyContent: "center", padding: 24 },
});
