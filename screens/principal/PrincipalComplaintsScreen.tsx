import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Divider,
  Text,
  TextInput,
  TouchableRipple,
} from "react-native-paper";
import { StyledDropdownMenu as Menu } from "../../components/StyledDropdownMenu";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types";
import { RootStackScreenNames } from "../../types";
import { Colors, Metrics } from "../../theme";
import { useUserStore } from "../../store";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type ComplaintAssignee,
  type ComplaintCategory,
  type ComplaintPagination,
  type ComplaintStatus,
  type ManagedComplaint,
  principalComplaintServices,
} from "../../services/principalComplaintServices";
import {
  buildComplaintUpdate,
  formatComplaintDate,
  getAcademicGroupName,
  getAssigneeId,
  getComplaintAssignedUserId,
  getComplaintErrorMessage,
  getComplaintPageCount,
  getComplaintPersonName,
  getComplaintUpdateValidationError,
  TEACHER_COMPLAINT_STATUSES,
} from "./principalComplaintUtils";

type Navigation = NativeStackNavigationProp<
  RootStackParamList,
  RootStackScreenNames.PrincipalComplaints
>;

const PAGE_SIZE = 20;

const PrincipalComplaintsScreen = () => {
  const navigation = useNavigation<Navigation>();
  const user = useUserStore((state) => state.user);
  const canManageComplaints = user?.role === "PRINCIPAL" || user?.role === "ADMIN";
  const isAssignedTeacher = user?.role === "TEACHER";
  const canAccessComplaints = canManageComplaints || isAssignedTeacher;
  const { width } = useWindowDimensions();
  const wideLayout = width >= 980;
  const [complaints, setComplaints] = useState<ManagedComplaint[]>([]);
  const [pagination, setPagination] = useState<ComplaintPagination>({
    page: 1,
    pageSize: PAGE_SIZE,
    total: 0,
  });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | "">("");
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilterMenuVisible, setStatusFilterMenuVisible] = useState(false);
  const [categoryFilterMenuVisible, setCategoryFilterMenuVisible] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [selectedComplaintId, setSelectedComplaintId] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState<ManagedComplaint | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailReload, setDetailReload] = useState(0);
  const [assignees, setAssignees] = useState<ComplaintAssignee[]>([]);
  const [assigneesLoading, setAssigneesLoading] = useState(true);
  const [assigneesError, setAssigneesError] = useState("");
  const [statusMenuVisible, setStatusMenuVisible] = useState(false);
  const [assigneeMenuVisible, setAssigneeMenuVisible] = useState(false);
  const [draftStatus, setDraftStatus] = useState<ComplaintStatus>("SUBMITTED");
  const [draftAssigneeId, setDraftAssigneeId] = useState<string | null>(null);
  const [draftResolutionNotes, setDraftResolutionNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");
  const listRequest = useRef(0);
  const detailRequest = useRef(0);
  const saveInProgress = useRef(false);
  const selectedComplaintIdRef = useRef(selectedComplaintId);
  selectedComplaintIdRef.current = selectedComplaintId;

  const resetResultsForQueryChange = () => {
    listRequest.current += 1;
    setComplaints([]);
    setListLoading(true);
    setSelectedComplaintId("");
    setSelectedComplaint(null);
    setDetailLoading(false);
    setDetailError("");
    setUpdateError("");
    setUpdateSuccess("");
  };

  const loadComplaints = useCallback(async () => {
    const requestId = ++listRequest.current;
    setListLoading(true);
    setListError("");
    try {
      const response = await principalComplaintServices.getComplaints({
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(categoryFilter ? { category: categoryFilter } : {}),
        ...(appliedSearch ? { search: appliedSearch } : {}),
        page,
        pageSize: PAGE_SIZE,
      });
      if (requestId !== listRequest.current) return;

      const result = response.complaints;
      const responsePageSize = response.pagination?.pageSize ?? PAGE_SIZE;
      setComplaints(result);
      setPagination({
        ...response.pagination,
        page: response.pagination?.page ?? page,
        pageSize: responsePageSize,
        total: response.pagination?.total
          ?? response.pagination?.totalCount
          ?? (response.pagination?.totalPages
            ? response.pagination.totalPages * responsePageSize
            : result.length),
      });
      if (
        selectedComplaintIdRef.current
        && !result.some((complaint) => complaint.id === selectedComplaintIdRef.current)
      ) {
        setSelectedComplaintId("");
        setSelectedComplaint(null);
      }
    } catch (error) {
      if (requestId === listRequest.current) {
        setListError(getComplaintErrorMessage(error, "Unable to load complaints."));
      }
    } finally {
      if (requestId === listRequest.current) setListLoading(false);
    }
  }, [appliedSearch, categoryFilter, page, statusFilter]);

  const loadAssignees = useCallback(async () => {
    setAssigneesLoading(true);
    setAssigneesError("");
    try {
      const response = await principalComplaintServices.getAssignees();
      setAssignees(
        response.assignees.filter((assignee) => assignee.isActive !== false)
      );
    } catch (error) {
      setAssignees([]);
      setAssigneesError(getComplaintErrorMessage(error, "Unable to load active staff."));
    } finally {
      setAssigneesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!canAccessComplaints) {
      setListLoading(false);
      return undefined;
    }

    setSelectedComplaintId("");
    setSelectedComplaint(null);
    setDetailError("");
    setUpdateError("");
    setUpdateSuccess("");
    void loadComplaints();
    return () => {
      listRequest.current += 1;
    };
  }, [canAccessComplaints, loadComplaints]);

  useEffect(() => {
    if (!canManageComplaints) {
      setAssignees([]);
      setAssigneesLoading(false);
      return undefined;
    }
    void loadAssignees();
    return undefined;
  }, [canManageComplaints, loadAssignees]);

  useEffect(() => {
    if (!canAccessComplaints || !selectedComplaintId) {
      detailRequest.current += 1;
      setSelectedComplaint(null);
      setDetailLoading(false);
      return undefined;
    }

    const requestId = ++detailRequest.current;
    setSelectedComplaint(null);
    setDetailError("");
    setDetailLoading(true);
    void principalComplaintServices.getComplaint(selectedComplaintId)
      .then(({ complaint }) => {
        if (requestId !== detailRequest.current) return;
        setSelectedComplaint(complaint);
        setDraftStatus(complaint.status);
        setDraftAssigneeId(getComplaintAssignedUserId(complaint));
        setDraftResolutionNotes(complaint.resolutionNotes ?? "");
      })
      .catch((error: unknown) => {
        if (requestId === detailRequest.current) {
          setDetailError(getComplaintErrorMessage(error, "Unable to load complaint details."));
        }
      })
      .finally(() => {
        if (requestId === detailRequest.current) setDetailLoading(false);
      });

    return () => {
      detailRequest.current += 1;
    };
  }, [canAccessComplaints, detailReload, selectedComplaintId]);

  const selectComplaint = (complaintId: string) => {
    if (complaintId === selectedComplaintId) {
      if (!selectedComplaint && !detailLoading) {
        setDetailReload((value) => value + 1);
        setDetailLoading(true);
      }
      return;
    }
    setSelectedComplaintId(complaintId);
    setSelectedComplaint(null);
    setDetailError("");
    setUpdateError("");
    setUpdateSuccess("");
    setDetailLoading(true);
  };

  const changeStatusFilter = (status: ComplaintStatus | "") => {
    if (status === statusFilter) return;
    resetResultsForQueryChange();
    setStatusFilter(status);
    setPage(1);
  };

  const changeCategoryFilter = (category: ComplaintCategory | "") => {
    if (category === categoryFilter) return;
    resetResultsForQueryChange();
    setCategoryFilter(category);
    setPage(1);
  };

  const applySearch = () => {
    const nextSearch = searchText.trim();
    if (nextSearch === appliedSearch && page === 1) {
      void loadComplaints();
      return;
    }
    resetResultsForQueryChange();
    setAppliedSearch(nextSearch);
    setPage(1);
  };

  const saveComplaint = async () => {
    if (!canAccessComplaints || saveInProgress.current || !selectedComplaint) return;
    const validationError = getComplaintUpdateValidationError(
      draftStatus,
      draftAssigneeId,
      selectedComplaint.status,
      isAssignedTeacher ? TEACHER_COMPLAINT_STATUSES : undefined
    );
    if (validationError) {
      setUpdateError(validationError);
      setUpdateSuccess("");
      return;
    }

    const update = buildComplaintUpdate(selectedComplaint, {
      status: draftStatus,
      assignedToUserId: draftAssigneeId,
      resolutionNotes: draftResolutionNotes,
    }, {
      canAssign: canManageComplaints,
    });
    if (Object.keys(update).length === 0) {
      setUpdateError("There are no changes to save.");
      setUpdateSuccess("");
      return;
    }

    saveInProgress.current = true;
    setSaving(true);
    setUpdateError("");
    setUpdateSuccess("");
    try {
      const response = await principalComplaintServices.updateComplaint(
        selectedComplaint.id,
        update
      );
      setSelectedComplaint(response.complaint);
      setDraftStatus(response.complaint.status);
      setDraftAssigneeId(getComplaintAssignedUserId(response.complaint));
      setDraftResolutionNotes(response.complaint.resolutionNotes ?? "");
      setComplaints((current) => current.map((complaint) => (
        complaint.id === response.complaint.id
          ? { ...complaint, ...response.complaint }
          : complaint
      )));
      setUpdateSuccess("Complaint updated.");
      await loadComplaints();
    } catch (error) {
      setUpdateError(getComplaintErrorMessage(error, "Unable to update complaint."));
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  };

  const currentPage = pagination.page ?? page;
  const totalPages = getComplaintPageCount(pagination, PAGE_SIZE);
  const total = pagination.total ?? pagination.totalCount ?? 0;
  const pageSize = pagination.pageSize ?? PAGE_SIZE;
  const firstItem = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, total);
  const displayedComplaint = selectedComplaint?.id === selectedComplaintId
    ? selectedComplaint
    : null;
  const assignedPerson = displayedComplaint?.assignedTo
    ?? displayedComplaint?.assignedStaff;
  const currentAssigneeLabel = assignees.find(
    (assignee) => getAssigneeId(assignee) === draftAssigneeId
  );
  const assignmentLabel = draftAssigneeId
    ? currentAssigneeLabel?.name
      ?? (draftAssigneeId === (displayedComplaint
        ? getComplaintAssignedUserId(displayedComplaint)
        : null)
        ? getComplaintPersonName(assignedPerson)
        : "Selected staff")
    : "Unassigned";
  const availableStatuses = isAssignedTeacher
    ? TEACHER_COMPLAINT_STATUSES
    : COMPLAINT_STATUSES;

  if (!user) {
    return (
      <View style={styles.accessState}>
        <Text accessibilityRole="alert" style={styles.errorText}>
          Your session could not be found. Sign in again to continue.
        </Text>
      </View>
    );
  }

  if (!canAccessComplaints) {
    return (
      <View style={styles.accessState}>
        <Text accessibilityRole="alert" style={styles.errorText}>
          You are not authorized to access complaint management.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Button
          compact
          icon="arrow-left"
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
        >
          Back
        </Button>
        <Text variant="headlineSmall" style={styles.title}>Complaint management</Text>
        <Text style={styles.subtitle}>
          {isAssignedTeacher
            ? "Review complaints assigned to you and record your response."
            : "Review parent complaints, assign staff, and record decisions."}
        </Text>
      </View>

      <View style={styles.filterCard}>
        <TextInput
          mode="outlined"
          label="Search complaints"
          placeholder="Subject, description, student, or parent"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={applySearch}
          returnKeyType="search"
          disabled={saving}
          accessibilityLabel="Search complaints"
          style={styles.searchInput}
        />
        <View style={styles.filterControls}>
          <FilterMenu<ComplaintStatus | "">
            label="Status"
            value={statusFilter}
            disabled={saving}
            visible={statusFilterMenuVisible}
            onShow={() => setStatusFilterMenuVisible(true)}
            onDismiss={() => setStatusFilterMenuVisible(false)}
            onSelect={changeStatusFilter}
            options={[
              { value: "", label: "All statuses" },
              ...COMPLAINT_STATUSES.map((status) => ({
                value: status,
                label: formatOption(status),
              })),
            ]}
          />
          <FilterMenu<ComplaintCategory | "">
            label="Category"
            value={categoryFilter}
            disabled={saving}
            visible={categoryFilterMenuVisible}
            onShow={() => setCategoryFilterMenuVisible(true)}
            onDismiss={() => setCategoryFilterMenuVisible(false)}
            onSelect={changeCategoryFilter}
            options={[
              { value: "", label: "All categories" },
              ...COMPLAINT_CATEGORIES.map((category) => ({
                value: category,
                label: formatOption(category),
              })),
            ]}
          />
          <Button
            mode="contained"
            icon="magnify"
            onPress={applySearch}
            disabled={saving}
            accessibilityLabel="Apply complaint search"
          >
            Search
          </Button>
        </View>
      </View>

      {listError ? (
        <View style={styles.errorBanner}>
          <Text accessibilityRole="alert" style={styles.errorText}>{listError}</Text>
          <Button onPress={() => void loadComplaints()}>Retry</Button>
        </View>
      ) : null}

      <View style={[styles.columns, wideLayout && styles.columnsWide]}>
        <View style={[styles.listColumn, wideLayout && styles.listColumnWide]}>
          <View style={styles.listHeading}>
            <Text variant="titleLarge" style={styles.sectionTitle}>Complaints</Text>
            <Text style={styles.resultCount}>
              {total === 0 ? "0 complaints" : `${firstItem}-${lastItem} of ${total}`}
            </Text>
          </View>
          {listLoading && complaints.length === 0 ? (
            <View style={styles.centeredState}>
              <ActivityIndicator />
              <Text style={styles.muted}>Loading complaints...</Text>
            </View>
          ) : complaints.length === 0 ? (
            listError ? null : (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium">No complaints found</Text>
                <Text style={styles.muted}>
                  Try changing the filters or search terms.
                </Text>
              </Card.Content>
            </Card>
            )
          ) : (
            complaints.map((complaint) => (
              <TouchableRipple
                key={complaint.id}
                onPress={() => {
                  if (!saving) selectComplaint(complaint.id);
                }}
                disabled={saving}
                accessibilityRole="button"
                accessibilityLabel={`View complaint ${complaint.subject}`}
                style={styles.complaintPressable}
              >
                <Card
                  style={[
                    styles.card,
                    styles.complaintCard,
                    complaint.id === selectedComplaintId && styles.selectedCard,
                  ]}
                >
                  <Card.Content>
                    <View style={styles.cardHeading}>
                      <Text variant="titleMedium" style={styles.complaintSubject}>
                        {complaint.subject || "Untitled complaint"}
                      </Text>
                      <Text style={styles.statusBadge}>{formatOption(complaint.status)}</Text>
                    </View>
                    <Text style={styles.complaintMeta}>
                      {formatOption(complaint.category)} · {complaint.student?.name || "Student"}
                    </Text>
                    <Text numberOfLines={2} style={styles.complaintDescription}>
                      {complaint.description}
                    </Text>
                    <Text style={styles.dateText}>
                      Submitted {formatComplaintDate(complaint.createdAt)}
                    </Text>
                  </Card.Content>
                </Card>
              </TouchableRipple>
            ))
          )}

          <View style={styles.pagination}>
            <Button
              mode="outlined"
              icon="chevron-left"
              onPress={() => {
                if (currentPage <= 1) return;
                resetResultsForQueryChange();
                setPage((value) => Math.max(1, value - 1));
              }}
              disabled={saving || listLoading || currentPage <= 1}
              accessibilityLabel="Previous complaint page"
            >
              Previous
            </Button>
            <Text style={styles.pageText}>
              {totalPages ? `Page ${currentPage} of ${totalPages}` : "Page 0 of 0"}
            </Text>
            <Button
              mode="outlined"
              contentStyle={styles.nextButtonContent}
              onPress={() => {
                if (totalPages === 0 || currentPage >= totalPages) return;
                resetResultsForQueryChange();
                setPage((value) => value + 1);
              }}
              disabled={saving || listLoading || totalPages === 0 || currentPage >= totalPages}
              accessibilityLabel="Next complaint page"
            >
              Next
            </Button>
          </View>
          {listLoading && complaints.length > 0 ? (
            <View style={styles.refreshingRow}>
              <ActivityIndicator size="small" />
              <Text style={styles.muted}>Updating results...</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.detailColumn}>
          {detailLoading ? (
            <Card style={styles.card}>
              <Card.Content style={styles.centeredState}>
                <ActivityIndicator />
                <Text style={styles.muted}>Loading complaint details...</Text>
              </Card.Content>
            </Card>
          ) : detailError ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text accessibilityRole="alert" style={styles.errorText}>{detailError}</Text>
                <Button onPress={() => selectComplaint(selectedComplaintId)}>
                  Retry details
                </Button>
              </Card.Content>
            </Card>
          ) : !displayedComplaint ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium">Complaint details</Text>
                <Text style={styles.muted}>
                  Select a complaint from the list to review and manage it.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleLarge" style={styles.detailTitle}>
                  {displayedComplaint.subject || "Untitled complaint"}
                </Text>
                <View style={styles.detailBadges}>
                  <Text style={styles.statusBadge}>{formatOption(displayedComplaint.status)}</Text>
                  <Text style={styles.categoryBadge}>{formatOption(displayedComplaint.category)}</Text>
                </View>
                <Text style={styles.description}>{displayedComplaint.description}</Text>

                <Divider style={styles.divider} />
                <Text variant="titleMedium" style={styles.sectionLabel}>People and class</Text>
                <InfoRow label="Student" value={displayedComplaint.student?.name || "—"} />
                <InfoRow label="Admission no." value={displayedComplaint.student?.admissionNo || "—"} />
                <InfoRow
                  label="Class"
                  value={getAcademicGroupName(displayedComplaint.student?.class ?? displayedComplaint.class)}
                />
                <InfoRow
                  label="Section"
                  value={getAcademicGroupName(displayedComplaint.student?.section ?? displayedComplaint.section)}
                />
                <InfoRow
                  label="Submitted by"
                  value={getComplaintPersonName(
                    displayedComplaint.submittingParent ?? displayedComplaint.parent
                  )}
                />
                <InfoRow
                  label="Assigned staff"
                  value={getComplaintPersonName(assignedPerson)}
                />

                <Divider style={styles.divider} />
                <Text variant="titleMedium" style={styles.sectionLabel}>Dates</Text>
                <InfoRow label="Submitted" value={formatComplaintDate(displayedComplaint.createdAt)} />
                <InfoRow label="Last updated" value={formatComplaintDate(displayedComplaint.updatedAt)} />
                <InfoRow label="Resolved" value={formatComplaintDate(displayedComplaint.resolvedAt)} />

                <Divider style={styles.divider} />
                <Text variant="titleMedium" style={styles.sectionLabel}>Update complaint</Text>
                <Text style={styles.fieldLabel}>Status</Text>
                <Menu
                  visible={statusMenuVisible}
                  onDismiss={() => setStatusMenuVisible(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setStatusMenuVisible(true)}
                      disabled={saving}
                      accessibilityLabel="Select complaint status"
                      style={styles.selector}
                    >
                      {formatOption(draftStatus)}
                    </Button>
                  }
                >
                  {availableStatuses.map((status) => (
                    <Menu.Item
                      key={status}
                      title={formatOption(status)}
                      onPress={() => {
                        setDraftStatus(status);
                        setStatusMenuVisible(false);
                        setUpdateError("");
                      }}
                    />
                  ))}
                </Menu>

                {canManageComplaints ? (
                  <>
                    <Text style={styles.fieldLabel}>Assign to active staff</Text>
                    <Menu
                      visible={assigneeMenuVisible}
                      onDismiss={() => setAssigneeMenuVisible(false)}
                      anchor={
                        <Button
                          mode="outlined"
                          onPress={() => setAssigneeMenuVisible(true)}
                          disabled={saving || assigneesLoading}
                          accessibilityLabel="Select complaint assignee"
                          style={styles.selector}
                        >
                          {assigneesLoading ? "Loading staff..." : assignmentLabel}
                        </Button>
                      }
                    >
                      <Menu.Item
                        title="Unassigned"
                        onPress={() => {
                          setDraftAssigneeId(null);
                          setAssigneeMenuVisible(false);
                          setUpdateError("");
                        }}
                      />
                      {assignees.map((assignee) => {
                        const assigneeId = getAssigneeId(assignee);
                        if (!assigneeId) return null;
                        return (
                          <Menu.Item
                            key={assigneeId}
                            title={`${assignee.name} · ${formatOption(assignee.role)}`}
                            onPress={() => {
                              setDraftAssigneeId(assigneeId);
                              setAssigneeMenuVisible(false);
                              setUpdateError("");
                            }}
                          />
                        );
                      })}
                    </Menu>
                    {assigneesError ? (
                      <View style={styles.inlineError}>
                        <Text accessibilityRole="alert" style={styles.errorText}>
                          {assigneesError}
                        </Text>
                        <Button compact onPress={() => void loadAssignees()}>Retry staff</Button>
                      </View>
                    ) : null}
                  </>
                ) : null}

                <TextInput
                  mode="outlined"
                  label="Resolution notes"
                  value={draftResolutionNotes}
                  onChangeText={(value) => {
                    setDraftResolutionNotes(value);
                    setUpdateError("");
                  }}
                  multiline
                  numberOfLines={4}
                  disabled={saving}
                  accessibilityLabel="Resolution notes"
                  style={styles.notesInput}
                />
                {updateError ? (
                  <Text accessibilityRole="alert" style={styles.errorText}>{updateError}</Text>
                ) : null}
                {updateSuccess ? (
                  <Text accessibilityRole="alert" style={styles.successText}>{updateSuccess}</Text>
                ) : null}
                <Button
                  mode="contained"
                  icon="content-save"
                  onPress={() => void saveComplaint()}
                  loading={saving}
                  disabled={saving || detailLoading}
                  style={styles.saveButton}
                  accessibilityLabel="Save complaint updates"
                >
                  Save changes
                </Button>
              </Card.Content>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const formatOption = (value: string): string => value
  .toLowerCase()
  .split("_")
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(" ");

type FilterOption<T extends string> = {
  value: T;
  label: string;
};

const FilterMenu = <T extends string,>({
  label,
  value,
  disabled,
  visible,
  onShow,
  onDismiss,
  onSelect,
  options,
}: {
  label: string;
  value: T;
  disabled: boolean;
  visible: boolean;
  onShow: () => void;
  onDismiss: () => void;
  onSelect: (value: T) => void;
  options: FilterOption<T>[];
}) => (
  <Menu
    visible={visible}
    onDismiss={onDismiss}
    anchor={
      <Button
        mode="outlined"
        onPress={onShow}
        disabled={disabled}
        accessibilityLabel={`Filter by ${label}`}
      >
        {options.find((option) => option.value === value)?.label ?? label}
      </Button>
    }
  >
    {options.map((option) => (
      <Menu.Item
        key={option.value || `all-${label}`}
        title={option.label}
        onPress={() => {
          onSelect(option.value);
          onDismiss();
        }}
      />
    ))}
  </Menu>
);

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value || "—"}</Text>
  </View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F6F7FB" },
  content: { padding: Metrics.x4, paddingBottom: Metrics.x8 },
  accessState: { flex: 1, alignItems: "center", justifyContent: "center", padding: Metrics.x5, backgroundColor: "#F6F7FB" },
  header: { marginBottom: Metrics.x4 },
  title: { marginTop: Metrics.x1, color: "#171717", fontWeight: "800" },
  subtitle: { marginTop: Metrics.x1, color: Colors.subtext, lineHeight: 20 },
  filterCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: Metrics.x3,
    marginBottom: Metrics.x4,
  },
  searchInput: { backgroundColor: "#FFFFFF" },
  filterControls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: Metrics.x2,
    marginTop: Metrics.x2,
  },
  errorBanner: {
    backgroundColor: "#FDECEC",
    borderRadius: 12,
    padding: Metrics.x3,
    marginBottom: Metrics.x3,
  },
  errorText: { color: Colors.error, lineHeight: 20 },
  columns: { flexDirection: "column", gap: Metrics.x4 },
  columnsWide: { flexDirection: "row", alignItems: "flex-start" },
  listColumn: { width: "100%" },
  listColumnWide: { width: undefined, flex: 0.9, minWidth: 340 },
  detailColumn: { flex: 1, minWidth: 0 },
  listHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Metrics.x2,
  },
  sectionTitle: { color: "#171717", fontWeight: "800" },
  resultCount: { color: Colors.subtext, fontSize: 13 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 14 },
  complaintPressable: { borderRadius: 14, marginBottom: Metrics.x2 },
  complaintCard: { borderWidth: 1, borderColor: "#E8E9EF" },
  selectedCard: { borderColor: Colors.brandPrimary, borderWidth: 2 },
  cardHeading: { flexDirection: "row", alignItems: "flex-start", gap: Metrics.x2 },
  complaintSubject: { flex: 1, color: "#171717", fontWeight: "700" },
  statusBadge: {
    overflow: "hidden",
    color: Colors.brandPrimary,
    backgroundColor: Colors.brandPrimaryBg,
    borderRadius: 20,
    paddingHorizontal: Metrics.x2,
    paddingVertical: Metrics.x1,
    fontSize: 11,
    fontWeight: "700",
  },
  complaintMeta: { marginTop: Metrics.x2, color: Colors.subtext, fontSize: 12, fontWeight: "700" },
  complaintDescription: { marginTop: Metrics.x1, color: "#343434", lineHeight: 20 },
  dateText: { marginTop: Metrics.x2, color: Colors.subtext, fontSize: 12 },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Metrics.x1,
    marginTop: Metrics.x2,
  },
  pageText: { color: Colors.subtext, fontSize: 12, textAlign: "center" },
  nextButtonContent: { flexDirection: "row-reverse" },
  centeredState: { alignItems: "center", justifyContent: "center", padding: Metrics.x5, gap: Metrics.x2 },
  muted: { marginTop: Metrics.x1, color: Colors.subtext, lineHeight: 19 },
  refreshingRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: Metrics.x2, padding: Metrics.x2 },
  detailTitle: { color: "#171717", fontWeight: "800" },
  detailBadges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: Metrics.x2, marginTop: Metrics.x2 },
  categoryBadge: { color: "#54446F", backgroundColor: "#F1EDF8", borderRadius: 20, paddingHorizontal: Metrics.x2, paddingVertical: Metrics.x1, fontSize: 11, fontWeight: "700" },
  description: { marginTop: Metrics.x3, color: "#343434", lineHeight: 21 },
  divider: { marginVertical: Metrics.x3 },
  sectionLabel: { marginBottom: Metrics.x2, color: "#171717", fontWeight: "700" },
  infoRow: { flexDirection: "row", justifyContent: "space-between", gap: Metrics.x3, paddingVertical: Metrics.x1 },
  infoLabel: { flex: 0.8, color: Colors.subtext, fontSize: 13 },
  infoValue: { flex: 1.2, color: "#171717", fontSize: 13, fontWeight: "600", textAlign: "right" },
  fieldLabel: { marginTop: Metrics.x2, marginBottom: Metrics.x1, color: Colors.subtext, fontSize: 13, fontWeight: "700" },
  selector: { alignSelf: "stretch" },
  inlineError: { marginTop: Metrics.x2 },
  notesInput: { marginTop: Metrics.x3, backgroundColor: "#FFFFFF", minHeight: 112 },
  successText: { marginTop: Metrics.x2, color: "#218653", fontWeight: "700" },
  saveButton: { marginTop: Metrics.x3, minHeight: 46, justifyContent: "center" },
});

export default PrincipalComplaintsScreen;
