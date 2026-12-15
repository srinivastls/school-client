import { api } from "./client";

/* ============================================================
   TYPES
============================================================ */

export type ParentChild = {
  id: string;

  admissionNo: string;

  name: string;

  phone?: string | null;

  status: string;

  relationship:
    | "FATHER"
    | "MOTHER"
    | "GUARDIAN";

  isPrimary: boolean;

  class: {
    id: string;
    classNumber: string;
    displayName: string;
  };

  section: {
    id: string;
    sectionName: string;
  };

  feeBalance?: {
    remaining?: Partial<FeeBreakdown>;
  };
};

export type MonetaryValue = number | string;

export type FeeBreakdown = {
  total: MonetaryValue;
  tuition: MonetaryValue;
  textbook: MonetaryValue;
  notebook: MonetaryValue;
  diary: MonetaryValue;
  tie: MonetaryValue;
  belt: MonetaryValue;
  arrears: MonetaryValue;
};

export type ParentProfile = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
};


export type ParentDashboardResponse = {
  parent: ParentProfile;

  children: ParentChild[];
};

export type ParentAttendanceRecord = {
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "HOLIDAY" | string;
  remark?: string | null;
  academicYear: {
  id: string;
  name: string;
} | null;
};

export type ParentAttendanceResponse = {
  student: ParentStudent;
  summary: {
    totalRecords: number;
    PRESENT: number;
    ABSENT: number;
    LATE: number;
    HALF_DAY: number;
    HOLIDAY: number;
  };
  attendance: ParentAttendanceRecord[];
};

export type ParentFeePayment = {
  id?: string;
  date: string;
  amount: MonetaryValue;
  paymentMode: string;
  receiptNumber: string;
  transactionId?: string | null;
  remainingBalance?: MonetaryValue;
  pendingAmount?: MonetaryValue;
  categoryAmounts?: Partial<FeeBreakdown>;
  amountDetails?: Partial<Record<string, MonetaryValue>>;
};

export type ParentStudent = Partial<Omit<ParentChild, "feeBalance">> & {
  id: string;
  name: string;
};

export type ParentFeesResponse = {
  student: ParentStudent;
  summary: {
    totalPaid: number;
    paymentCount: number;
    remaining: FeeBreakdown;
  };
  payments: ParentFeePayment[];
};

export const PARENT_COMPLAINT_CATEGORIES = [
  "ACADEMIC",
  "FEE",
  "FACILITY",
  "TEACHER",
  "OTHER",
] as const;

export type ParentComplaintCategory =
  (typeof PARENT_COMPLAINT_CATEGORIES)[number];

export type ParentComplaintRequest = {
  category: ParentComplaintCategory;
  subject: string;
  description: string;
};

type ParentComplaintRecord = {
  id: string;
  category: ParentComplaintCategory;
  subject: string;
  description: string;
  status: string;
  createdAt: string;
};

export type ParentComplaint = ParentComplaintRecord & {
  student: ParentStudent;
};

export type ParentComplaintHistoryRecord = ParentComplaintRecord & {
  updatedAt: string;
  resolvedAt: string | null;
};

export type ParentComplaintResponse = {
  complaint: ParentComplaint;
};

export type ParentComplaintsResponse = {
  student: ParentStudent;
  complaints: ParentComplaintHistoryRecord[];
};


/* ============================================================
   ENDPOINTS
============================================================ */

const endpoints = {

  /*
   * Parent dashboard
   *
   * Returns:
   * {
   *   parent: {...},
   *   children: [...]
   * }
   */
  dashboard:
    "/parent/dashboard",

};


/* ============================================================
   GET PARENT DASHBOARD
============================================================ */

const getDashboard =
  async (): Promise<ParentDashboardResponse> => {

    const response =
      await api.get(
        endpoints.dashboard
      );

    return response.data;
  };


/* ============================================================
   GET CHILDREN
============================================================ */

const getChildren =
  async (): Promise<ParentChild[]> => {

    const response =
      await api.get(
        endpoints.dashboard
      );

    return (
      response.data?.children ??
      []
    );
  };

const getChildAttendance = async (
  studentId: string,
  dates: { fromDate?: string; toDate?: string } = {}
): Promise<ParentAttendanceResponse> => {
  const response = await api.get(
    `/parent/children/${encodeURIComponent(studentId)}/attendance`,
    { params: dates }
  );

  return response.data;
};

const getChildFees = async (
  studentId: string
): Promise<ParentFeesResponse> => {
  const response = await api.get(
    `/parent/children/${encodeURIComponent(studentId)}/fees`
  );

  return response.data;
};

const submitComplaint = async (
  studentId: string,
  complaint: ParentComplaintRequest
): Promise<ParentComplaintResponse> => {
  const response = await api.post(
    `/parent/children/${encodeURIComponent(studentId)}/complaints`,
    complaint
  );

  return response.data;
};

const getChildComplaints = async (
  studentId: string
): Promise<ParentComplaintsResponse> => {
  const response = await api.get(
    `/parent/children/${encodeURIComponent(studentId)}/complaints`
  );

  return response.data;
};

/* ============================================================
   EXPORT
============================================================ */

export const parentServices = {

  getDashboard,

  getChildren,

  getChildAttendance,

  getChildFees,

  submitComplaint,

  getChildComplaints,

};