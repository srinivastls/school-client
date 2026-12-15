import type {
  ParentComplaintCategory,
} from "../../services/parentServices";

export const getComplaintValidationError = ({
  studentId,
  category,
  subject,
  description,
}: {
  studentId: string;
  category: ParentComplaintCategory | "";
  subject: string;
  description: string;
}): string => {
  if (!studentId) return "Select a child.";
  if (!category) return "Select a complaint category.";
  if (!subject.trim()) return "Enter a subject.";
  if (!description.trim()) return "Enter a description.";
  return "";
};
