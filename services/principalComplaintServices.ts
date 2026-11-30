import { api } from "./client";

export const COMPLAINT_STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "RESOLVED",
  "REJECTED",
] as const;

export const COMPLAINT_CATEGORIES = [
  "ACADEMIC",
  "FEE",
  "FACILITY",
  "TEACHER",
  "OTHER",
] as const;

export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];
export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export type ComplaintPerson = {
  id?: string;
  userId?: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export type ComplaintAcademicGroup = {
  classNumber?: string | null;
  displayName?: string | null;
  sectionName?: string | null;
  name?: string | null;
} | string | null;

export type ManagedComplaint = {
  id: string;
  category: ComplaintCategory;
  subject: string;
  description: string;
  status: ComplaintStatus;
  resolutionNotes?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  resolvedAt?: string | null;
  student?: {
    id?: string;
    name?: string | null;
    admissionNo?: string | null;
    class?: ComplaintAcademicGroup;
    section?: ComplaintAcademicGroup;
  } | null;
  class?: ComplaintAcademicGroup;
  section?: ComplaintAcademicGroup;
  parent?: ComplaintPerson | null;
  submittingParent?: ComplaintPerson | null;
  assignedTo?: ComplaintPerson | null;
  assignedStaff?: ComplaintPerson | null;
  assignedToUserId?: string | null;
};

export type ComplaintAssignee = {
  id?: string;
  userId?: string;
  name: string;
  email?: string | null;
  role: string;
  isActive?: boolean;
};

export type ComplaintPagination = {
  page?: number;
  pageSize?: number;
  total?: number;
  totalCount?: number;
  totalPages?: number;
};

export type ComplaintListResponse = {
  complaints: ManagedComplaint[];
  pagination: ComplaintPagination;
};

export type ComplaintDetailResponse = {
  complaint: ManagedComplaint;
};

export type ComplaintAssigneesResponse = {
  assignees: ComplaintAssignee[];
};

export type ComplaintUpdate = {
  status?: ComplaintStatus;
  assignedToUserId?: string | null;
  resolutionNotes?: string | null;
};

const getComplaints = async (params: {
  status?: ComplaintStatus;
  category?: ComplaintCategory;
  studentId?: string;
  search?: string;
  page: number;
  pageSize: number;
}): Promise<ComplaintListResponse> => {
  const response = await api.get("/complaints", { params });
  const data = response.data as ComplaintListResponse | undefined;
  if (!Array.isArray(data?.complaints) || !data.pagination) {
    throw new Error("The complaint list response was invalid.");
  }
  return data;
};

const getAssignees = async (): Promise<ComplaintAssigneesResponse> => {
  const response = await api.get("/complaints/assignees");
  const data = response.data as ComplaintAssigneesResponse | undefined;
  if (!Array.isArray(data?.assignees)) {
    throw new Error("The active staff response was invalid.");
  }
  return data;
};

const getComplaint = async (
  complaintId: string
): Promise<ComplaintDetailResponse> => {
  const response = await api.get(
    `/complaints/${encodeURIComponent(complaintId)}`
  );
  const data = response.data as ComplaintDetailResponse | undefined;
  if (!data?.complaint) {
    throw new Error("The complaint details response was invalid.");
  }
  return data;
};

const updateComplaint = async (
  complaintId: string,
  update: ComplaintUpdate
): Promise<ComplaintDetailResponse> => {
  const response = await api.patch(
    `/complaints/${encodeURIComponent(complaintId)}`,
    update
  );
  const data = response.data as ComplaintDetailResponse | undefined;
  if (!data?.complaint) {
    throw new Error("The complaint update response was invalid.");
  }
  return data;
};

export const principalComplaintServices = {
  getComplaints,
  getAssignees,
  getComplaint,
  updateComplaint,
};
