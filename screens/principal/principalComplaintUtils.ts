import type {
  ComplaintAcademicGroup,
  ComplaintPagination,
  ComplaintStatus,
  ComplaintUpdate,
  ManagedComplaint,
} from "../../services/principalComplaintServices";

export const TEACHER_COMPLAINT_STATUSES = [
  "UNDER_REVIEW",
  "RESOLVED",
] as const;

export type ComplaintDraft = {
  status: ComplaintStatus;
  assignedToUserId: string | null;
  resolutionNotes: string;
};

export const getComplaintPageCount = (
  pagination: ComplaintPagination,
  fallbackPageSize = 20
): number => {
  if (typeof pagination.totalPages === "number") {
    return Math.max(0, pagination.totalPages);
  }
  const total = pagination.total ?? pagination.totalCount ?? 0;
  const pageSize = pagination.pageSize ?? fallbackPageSize;
  return pageSize > 0 ? Math.ceil(total / pageSize) : 0;
};

export const getComplaintErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  const apiError = error as {
    message?: string;
    response?: {
      status?: number;
      data?: { message?: string };
    };
  };
  const status = apiError?.response?.status;
  if (status === 401) return "Your session has expired. Sign in again.";
  if (status === 403) {
    return apiError.response?.data?.message
      || "You are not authorized to manage complaints.";
  }
  return apiError?.response?.data?.message || apiError?.message || fallback;
};

export const getAssigneeId = (assignee: {
  id?: string;
  userId?: string;
} | null | undefined): string | null => (
  assignee?.id ?? assignee?.userId ?? null
);

export const getComplaintAssignedUserId = (
  complaint: ManagedComplaint
): string | null => (
  getAssigneeId(complaint.assignedTo)
  ?? getAssigneeId(complaint.assignedStaff)
  ?? complaint.assignedToUserId
  ?? null
);

export const getComplaintUpdateValidationError = (
  status: ComplaintStatus,
  assignedToUserId: string | null,
  currentStatus?: ComplaintStatus,
  allowedStatuses?: readonly ComplaintStatus[]
): string => {
  if (
    allowedStatuses
    && status !== currentStatus
    && !allowedStatuses.includes(status)
  ) {
    return "Teachers can set complaint status only to Under Review or Resolved.";
  }
  if (status === "ASSIGNED" && status !== currentStatus && !assignedToUserId) {
    return "Choose an active staff member before setting the status to Assigned.";
  }
  return "";
};

export const buildComplaintUpdate = (
  complaint: ManagedComplaint,
  draft: ComplaintDraft,
  options: { canAssign?: boolean } = {}
): ComplaintUpdate => {
  const update: ComplaintUpdate = {};
  const currentAssignedUserId = getComplaintAssignedUserId(complaint);
  const currentNotes = (complaint.resolutionNotes ?? "").trim();
  const nextNotes = draft.resolutionNotes.trim();

  if (draft.status !== complaint.status) update.status = draft.status;
  if (
    options.canAssign !== false
    && draft.assignedToUserId !== currentAssignedUserId
  ) {
    update.assignedToUserId = draft.assignedToUserId;
  }
  if (nextNotes !== currentNotes) {
    update.resolutionNotes = nextNotes || null;
  }

  return update;
};

export const formatComplaintDate = (
  value: string | null | undefined
): string => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

export const getComplaintPersonName = (
  person: { name?: string | null; email?: string | null } | null | undefined
): string => person?.name || person?.email || "—";

export const getAcademicGroupName = (
  group: ComplaintAcademicGroup | undefined
): string => {
  if (typeof group === "string") return group || "—";
  return group?.displayName
    || group?.classNumber
    || group?.sectionName
    || group?.name
    || "—";
};
