import React, { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
  TextInput,
} from "react-native-paper";
import { StyledDropdownMenu as Menu } from "../../components/StyledDropdownMenu";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types";
import { RootStackScreenNames } from "../../types";
import { Colors, Metrics } from "../../theme";
import {
  PARENT_COMPLAINT_CATEGORIES,
  type ParentChild,
  type ParentComplaintsResponse,
  type ParentComplaint,
  type ParentComplaintCategory,
  parentServices,
} from "../../services/parentServices";
import { getParentErrorMessage, runLatestRequest } from "./parentPortalUtils";
import { getComplaintValidationError } from "./parentComplaintUtils";

type Navigation = NativeStackNavigationProp<
  RootStackParamList,
  RootStackScreenNames.ParentComplaint
>;

const ParentComplaintScreen = () => {
  const navigation = useNavigation<Navigation>();
  const [children, setChildren] = useState<ParentChild[]>([]);
  const [selectedChildId, setSelectedChildId] = useState("");
  const [category, setCategory] = useState<ParentComplaintCategory | "">("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [childMenuVisible, setChildMenuVisible] = useState(false);
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [submittedComplaint, setSubmittedComplaint] = useState<ParentComplaint | null>(null);
  const submitInProgress = useRef(false);
  const [complaintHistory, setComplaintHistory] = useState<{
    studentId: string;
    complaints: ParentComplaintsResponse["complaints"];
  } | null>(null);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [complaintsError, setComplaintsError] = useState("");
  const complaintRequest = useRef(0);

  const loadChildren = useCallback(async () => {
    setLoadingChildren(true);
    setLoadError("");
    try {
      const linkedChildren = await parentServices.getChildren();
      setChildren(linkedChildren);
      setSelectedChildId((current) => (
        linkedChildren.some((child) => child.id === current)
          ? current
          : linkedChildren.length === 1
            ? linkedChildren[0].id
            : ""
      ));
    } catch (error) {
      setChildren([]);
      setSelectedChildId("");
      setLoadError(getParentErrorMessage(error, "Unable to load your linked children."));
    } finally {
      setLoadingChildren(false);
    }
  }, []);

  const loadComplaints = useCallback(async (studentId: string) => {
    const requestId = ++complaintRequest.current;
    setComplaintHistory(null);
    setComplaintsError("");
    setLoadingComplaints(true);

    await runLatestRequest(
      () => parentServices.getChildComplaints(studentId),
      requestId,
      (id) => complaintRequest.current === id,
      {
        onSuccess: (response) => {
          setComplaintHistory({ studentId, complaints: response.complaints });
        },
        onError: (error) => {
          setComplaintHistory(null);
          setComplaintsError(getParentErrorMessage(error, "Unable to load complaint history."));
        },
        onFinally: () => setLoadingComplaints(false),
      }
    );
  }, []);

  useEffect(() => {
    void loadChildren();
  }, [loadChildren]);

  useEffect(() => {
    if (!selectedChildId) {
      complaintRequest.current += 1;
      setComplaintHistory(null);
      setComplaintsError("");
      setLoadingComplaints(false);
      return undefined;
    }

    void loadComplaints(selectedChildId);
    return () => {
      complaintRequest.current += 1;
    };
  }, [selectedChildId, loadComplaints]);

  const submitComplaint = async () => {
    if (submitInProgress.current) return;

    const validationError = getComplaintValidationError({
      studentId: selectedChildId,
      category,
      subject,
      description,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }
    if (!category) return;

    submitInProgress.current = true;
    setSubmitting(true);
    setFormError("");
    setSubmittedComplaint(null);

    try {
      const response = await parentServices.submitComplaint(selectedChildId, {
        category,
        subject: subject.trim(),
        description: description.trim(),
      });
      setSubmittedComplaint(response.complaint);
      setCategory("");
      setSubject("");
      setDescription("");
      await loadComplaints(selectedChildId);
    } catch (error) {
      setFormError(getParentErrorMessage(error, "Unable to submit your complaint. Please try again."));
    } finally {
      submitInProgress.current = false;
      setSubmitting(false);
    }
  };

  const startAnotherComplaint = () => {
    setSubmittedComplaint(null);
    setCategory("");
    setSubject("");
    setDescription("");
    setFormError("");
  };

  const selectedChild = children.find((child) => child.id === selectedChildId);
  const formDisabled = loadingChildren || !children.length || submitting;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Button compact icon="arrow-left" onPress={() => navigation.goBack()}>
          Back
        </Button>
        <Text variant="headlineSmall" style={styles.title}>Submit a complaint</Text>
        <Text style={styles.subtitle}>
          Share a concern with the school about your linked child.
        </Text>
      </View>

      {loadingChildren ? (
        <Card style={styles.card}>
          <Card.Content style={styles.loadingRow}>
            <ActivityIndicator />
            <Text style={styles.muted}>Loading linked children...</Text>
          </Card.Content>
        </Card>
      ) : loadError ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.error}>{loadError}</Text>
            <Button onPress={() => void loadChildren()} style={styles.retryButton}>
              Retry
            </Button>
          </Card.Content>
        </Card>
      ) : children.length === 0 ? (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">No linked children</Text>
            <Text style={styles.muted}>
              A complaint can be submitted only for a child linked to your account.
            </Text>
          </Card.Content>
        </Card>
      ) : (
        <>
          {submittedComplaint ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text accessibilityRole="alert" variant="titleLarge" style={styles.successTitle}>
                  Complaint submitted
                </Text>
                <Text style={styles.successText}>
                  Your complaint was submitted successfully.
                </Text>
                <View style={styles.successDetails}>
                  <Detail label="Complaint ID" value={submittedComplaint.id} />
                  <Detail label="Status" value={submittedComplaint.status} />
                  <Detail
                    label="Child"
                    value={submittedComplaint.student?.name ?? selectedChild?.name ?? ""}
                  />
                  <Detail label="Category" value={submittedComplaint.category} />
                  <Detail label="Subject" value={submittedComplaint.subject} />
                  <Detail label="Submitted" value={formatCreatedAt(submittedComplaint.createdAt)} />
                </View>
                <Button onPress={startAnotherComplaint} style={styles.submitButton}>
                  Submit another complaint
                </Button>
              </Card.Content>
            </Card>
          ) : null}

          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.formTitle}>Complaint details</Text>

              <Text style={styles.fieldLabel}>Child</Text>
              <Menu
                visible={childMenuVisible}
                onDismiss={() => setChildMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    icon="account-child"
                    onPress={() => setChildMenuVisible(true)}
                    disabled={formDisabled}
                    accessibilityLabel="Choose linked child"
                    style={styles.selector}
                  >
                    {selectedChild
                      ? `${selectedChild.name} · ${selectedChild.admissionNo}`
                      : "Select a child"}
                  </Button>
                }
              >
                {children.map((child) => (
                  <Menu.Item
                    key={child.id}
                    title={`${child.name} · ${child.admissionNo}`}
                    onPress={() => {
                      if (child.id !== selectedChildId) {
                        complaintRequest.current += 1;
                        setSelectedChildId(child.id);
                        setSubmittedComplaint(null);
                        setComplaintHistory(null);
                        setComplaintsError("");
                        setLoadingComplaints(true);
                        setCategory("");
                        setSubject("");
                        setDescription("");
                      }
                      setChildMenuVisible(false);
                      setFormError("");
                    }}
                  />
                ))}
              </Menu>

              <Text style={styles.fieldLabel}>Category</Text>
              <Menu
                visible={categoryMenuVisible}
                onDismiss={() => setCategoryMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    icon="format-list-bulleted"
                    onPress={() => setCategoryMenuVisible(true)}
                    disabled={formDisabled}
                    accessibilityLabel="Choose complaint category"
                    style={styles.selector}
                  >
                    {category || "Select a category"}
                  </Button>
                }
              >
                {PARENT_COMPLAINT_CATEGORIES.map((item) => (
                  <Menu.Item
                    key={item}
                    title={formatCategory(item)}
                    onPress={() => {
                      setCategory(item);
                      setCategoryMenuVisible(false);
                      setFormError("");
                    }}
                  />
                ))}
              </Menu>

              <TextInput
                label="Subject"
                value={subject}
                onChangeText={(value) => {
                  setSubject(value);
                  setFormError("");
                }}
                mode="outlined"
                maxLength={160}
                disabled={formDisabled}
                style={styles.input}
                accessibilityLabel="Complaint subject"
              />
              <TextInput
                label="Description"
                value={description}
                onChangeText={(value) => {
                  setDescription(value);
                  setFormError("");
                }}
                mode="outlined"
                multiline
                numberOfLines={6}
                disabled={formDisabled}
                style={[styles.input, styles.descriptionInput]}
                accessibilityLabel="Complaint description"
              />

              {formError ? <Text accessibilityRole="alert" style={styles.error}>{formError}</Text> : null}
              <Button
                mode="contained"
                icon="send"
                onPress={() => void submitComplaint()}
                loading={submitting}
                disabled={formDisabled}
                style={styles.submitButton}
                contentStyle={styles.submitContent}
              >
                Submit complaint
              </Button>
            </Card.Content>
          </Card>

          <Text variant="titleLarge" style={styles.historyTitle}>Complaint history</Text>
          {loadingComplaints ? (
            <Card style={styles.card}>
              <Card.Content style={styles.loadingRow}>
                <ActivityIndicator />
                <Text style={styles.muted}>Loading complaints...</Text>
              </Card.Content>
            </Card>
          ) : complaintsError ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text accessibilityRole="alert" style={styles.error}>{complaintsError}</Text>
                <Button
                  onPress={() => void loadComplaints(selectedChildId)}
                  style={styles.retryButton}
                >
                  Retry
                </Button>
              </Card.Content>
            </Card>
          ) : !selectedChildId ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text style={styles.muted}>Select a child to view complaint history.</Text>
              </Card.Content>
            </Card>
          ) : complaintHistory?.studentId === selectedChildId ? (
            complaintHistory.complaints.length ? (
              complaintHistory.complaints.map((complaint) => (
                <Card key={complaint.id} style={[styles.card, styles.historyCard]}>
                  <Card.Content>
                    <View style={styles.historyHeading}>
                      <Text variant="titleMedium" style={styles.historySubject}>
                        {complaint.subject}
                      </Text>
                      <Text style={styles.status}>{complaint.status}</Text>
                    </View>
                    <Text style={styles.historyMeta}>{formatCategory(complaint.category)}</Text>
                    <Text style={styles.historyDescription}>{complaint.description}</Text>
                    <Text style={styles.historyDate}>
                      Submitted {formatCreatedAt(complaint.createdAt)}
                    </Text>
                    {complaint.resolvedAt ? (
                      <Text style={styles.historyDate}>
                        Resolved {formatCreatedAt(complaint.resolvedAt)}
                      </Text>
                    ) : null}
                  </Card.Content>
                </Card>
              ))
            ) : (
              <Card style={styles.card}>
                <Card.Content>
                  <Text variant="titleMedium">No complaints yet</Text>
                  <Text style={styles.muted}>
                    Complaints submitted for {selectedChild?.name ?? "this child"} will appear here.
                  </Text>
                </Card.Content>
              </Card>
            )
          ) : null}
        </>
      )}
    </ScrollView>
  );
};

const formatCategory = (category: ParentComplaintCategory): string => (
  category.charAt(0) + category.slice(1).toLowerCase()
);

const formatCreatedAt = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const Detail = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value || "—"}</Text>
  </View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { padding: Metrics.x4, paddingBottom: Metrics.x8 },
  header: { marginBottom: Metrics.x4 },
  title: { marginTop: Metrics.x1, fontWeight: "800", color: "#171717" },
  subtitle: { marginTop: Metrics.x1, color: Colors.subtext, lineHeight: 20 },
  card: { borderRadius: 16, backgroundColor: "#FFFFFF" },
  historyTitle: { marginTop: Metrics.x5, marginBottom: Metrics.x3, fontWeight: "800" },
  historyCard: { marginBottom: Metrics.x3 },
  historyHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: Metrics.x2 },
  historySubject: { flex: 1, fontWeight: "700" },
  status: { color: Colors.brandPrimary, fontSize: 12, fontWeight: "700" },
  historyMeta: { marginTop: Metrics.x1, color: Colors.subtext, fontSize: 12, fontWeight: "700" },
  historyDescription: { marginTop: Metrics.x2, color: "#333333", lineHeight: 20 },
  historyDate: { marginTop: Metrics.x2, color: Colors.subtext, fontSize: 12 },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: Metrics.x2 },
  muted: { marginTop: Metrics.x1, color: Colors.subtext, fontSize: 13, lineHeight: 19 },
  formTitle: { marginBottom: Metrics.x2, fontWeight: "700" },
  fieldLabel: { marginTop: Metrics.x3, marginBottom: Metrics.x1, color: Colors.subtext, fontWeight: "700" },
  selector: { alignSelf: "stretch", justifyContent: "flex-start" },
  input: { marginTop: Metrics.x3, backgroundColor: "#FFFFFF" },
  descriptionInput: { minHeight: 140 },
  error: { marginTop: Metrics.x2, color: "#B42318", lineHeight: 19 },
  retryButton: { alignSelf: "flex-start", marginTop: Metrics.x2 },
  submitButton: { marginTop: Metrics.x4 },
  submitContent: { minHeight: 46 },
  successTitle: { color: "#218653", fontWeight: "800" },
  successText: { marginTop: Metrics.x1, color: Colors.subtext },
  successDetails: { marginTop: Metrics.x3 },
  detailRow: { flexDirection: "row", justifyContent: "space-between", gap: Metrics.x2, paddingVertical: Metrics.x2, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#E9EBF0" },
  detailLabel: { color: Colors.subtext, fontWeight: "700" },
  detailValue: { flex: 1, color: "#171717", fontWeight: "600", textAlign: "right" },
});

export default ParentComplaintScreen;
