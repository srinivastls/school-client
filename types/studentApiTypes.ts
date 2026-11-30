import { CommonResponse } from "./commonApiTypes";
import { Coupon, Sibling, Student } from "./entityTypes";

export type GetStudentRequest = Pick<Student, "admissionNo">;
export type GetStudentResponse = Student;

export type CreateStudentRequest = Omit<
  Student,
  | "classNumber"
  | "couponCode"
  | "pendingAmount"
  | "siblings"
  | "pendingTuitionFee"
  | "pendingTextbookFee"
  | "pendingNotebookFee"
> & {
  classNumber: string;
  couponCode: string;
  siblings: Omit<Sibling, "name">[];

  parentRelationship:
    | "FATHER"
    | "MOTHER"
    | "GUARDIAN";
  

};
export type WhatsAppDeliveryStatus =
  | "sent"
  | "disabled"
  | "failed"
  | "not_applicable";

export type ParentAccountSetup = {
  created: boolean;
  reused: boolean;
  schoolCode?: string;
  identifier?: string;
  password?: string;
  whatsappDeliveryStatus?: WhatsAppDeliveryStatus;
};

export type CreateStudentResponse = CommonResponse & {
  parentAccount?: ParentAccountSetup;
};
export type CreateStudentFormFields = Omit<
  CreateStudentRequest,
  "tie" | "diary" | "belt" | "arrears"
> & {
  tie: string;
  diary: string;
  belt: string;
  arrears: string;

};
export type StudentRegistrationRequest =
  CreateStudentFormFields & {
    parentName: string;
    parentPhone: string;
  };

export type GetStudentByCouponRequest = Pick<Coupon, "code">;

export type EditStudentRequest = Omit<
  CreateStudentRequest,
  "tie" | "diary" | "belt" | "arrears"
> & {
  oldAdmissionNo: string;
  tie: string;
  diary: string;
  belt: string;
  arrears: string;
};
export type EditStudentResponse = CommonResponse;

export type DeleteStudentRequest = {
  studentId: NonNullable<Student["id"]>;
};
export type DeleteStudentResponse = CommonResponse;

export type ClassStudentCountsResponse = CommonResponse & {
  countData: { classNumber: string; count: string }[];
};

export type PromoteDemoteRequest = { fromClass: string; toClass: string };
export type PromoteDemoteResponse = CommonResponse;

export type StudentRegistrationSection = {
  id: string;
  sectionName: string;
};

export type StudentRegistrationClass = {
  id: string;
  classNumber: string;
  displayName: string;

  tuitionFee: string;
  textBookFee: string;
  noteBookFee: string;
  diaryFee: string;

  sections: StudentRegistrationSection[];
};

export type StudentRegistrationAcademicYear = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;

  classes: StudentRegistrationClass[];
};

export type StudentRegistrationOptionsResponse = {
  academicYears: StudentRegistrationAcademicYear[];
  classes: StudentRegistrationClass[];
  sections: StudentRegistrationSection[];

};


export type PromotionStatus =
  | "PROMOTED"
  | "DEMOTED"
  | "REPEATED"
  | "NOT_PROMOTED";

export type BulkPromotionItem = {
  studentId: string;
  toClassId: string;
  toSectionId: string;
  status: PromotionStatus;
  remark?: string;
};

export type BulkPromotionRequest = {
  fromAcademicYearId: string;
  toAcademicYearId: string;
  students: BulkPromotionItem[];
};

export type BulkPromotionResponse = {
  message: string;
  count: number;
  processed: Array<{
    promotion: unknown;
    student: unknown;
  }>;
};