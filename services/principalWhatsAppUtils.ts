export const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const isValidIsoDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

type FeeDueReminderResponse = {
  status: "submitted" | "no_outstanding_balance" | "failed";
  message: string;
  dueDate: string;
  studentsTargeted: number;
  recipientsAttempted: number;
};

export type FeeDueReminderResult = FeeDueReminderResponse & {
  kind: "submitted" | "no_outstanding_balance" | "failed";
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

export const parseFeeDueReminderResult = (
  response: unknown,
  httpStatus: number
): FeeDueReminderResult => {
  if (!isRecord(response)) {
    throw new Error("The fee reminder response was invalid.");
  }
  const { status, message, dueDate, studentsTargeted, recipientsAttempted } =
    response;
  if (
    typeof message !== "string" ||
    !message.trim() ||
    typeof dueDate !== "string" ||
    !isValidIsoDate(dueDate) ||
    !isNonNegativeInteger(studentsTargeted) ||
    !isNonNegativeInteger(recipientsAttempted)
  ) {
    throw new Error("The fee reminder response was invalid.");
  }

  if (httpStatus === 202 && status === "submitted") {
    return {
      status,
      kind: status,
      message,
      dueDate,
      studentsTargeted,
      recipientsAttempted,
    };
  }
  if (
    httpStatus === 200 &&
    status === "no_outstanding_balance" &&
    studentsTargeted === 0 &&
    recipientsAttempted === 0
  ) {
    return {
      status,
      kind: status,
      message,
      dueDate,
      studentsTargeted,
      recipientsAttempted,
    };
  }
  if (httpStatus === 502 && status === "failed") {
    return {
      status,
      kind: status,
      message,
      dueDate,
      studentsTargeted,
      recipientsAttempted,
    };
  }
  throw new Error("The fee reminder response status was unexpected.");
};

export type AnnouncementSendResult = {
  kind: "submitted" | "no_targets";
  message: string;
  recipients: number;
};

export const parseAnnouncementSendResult = (
  response: unknown,
  httpStatus: number
): AnnouncementSendResult => {
  if (!isRecord(response)) {
    throw new Error("The announcement send response was invalid.");
  }
  const { message, recipients } = response;
  if (
    typeof message !== "string" ||
    !message.trim() ||
    !isNonNegativeInteger(recipients)
  ) {
    throw new Error("The announcement send response was invalid.");
  }
  if (httpStatus === 202) {
    return { kind: "submitted", message, recipients };
  }
  if (httpStatus === 200 && recipients === 0) {
    return { kind: "no_targets", message, recipients };
  }
  throw new Error("The announcement send response status was unexpected.");
};

export const getWhatsAppErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (isRecord(error)) {
    const response = isRecord(error.response) ? error.response : undefined;
    const data = response && isRecord(response.data) ? response.data : undefined;
    const responseMessage = data?.message ?? data?.error;
    if (typeof responseMessage === "string" && responseMessage.trim()) {
      return responseMessage;
    }

    switch (response?.status) {
      case 400:
        return fallback.toLowerCase().includes("fee")
          ? "Choose a valid due date."
          : "This announcement is unsupported, unpublished, or expired.";
      case 403:
        return fallback.toLowerCase().includes("fee")
          ? "You do not have sufficient read access to send fee reminders."
          : "You are not authorized to send this announcement via WhatsApp.";
      case 404:
        return "This announcement was not found or is no longer available to send.";
      case 409:
        return "WhatsApp service is disabled for this school.";
      case 422:
        return "This announcement is unsupported, unpublished, or expired.";
      case 502:
        return "WhatsApp submission failed. Please try again.";
      default:
        break;
    }

    if (typeof error.message === "string" && error.message.trim()) {
      return error.message;
    }
  }
  return fallback;
};

export const isWhatsAppAnnouncementEligible = (announcement: {
  published: boolean;
  expired: boolean;
  targetRole: string;
}): boolean =>
  announcement.published &&
  !announcement.expired &&
  ["ALL", "PARENT"].includes(announcement.targetRole);

export type WhatsAppAnnouncement = {
  id: string;
  title: string;
  body: string;
  targetRole: string;
  targetClassId: string | null;
  published: boolean;
  expired: boolean;
};

export const parseWhatsAppAnnouncements = (
  response: unknown
): WhatsAppAnnouncement[] => {
  if (!Array.isArray(response)) {
    throw new Error("The announcement list response was invalid.");
  }

  return response.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`Announcement ${index + 1} has an invalid format.`);
    }
    const { id, title, body, targetRole, targetClassId, publishedAt, expiresAt } =
      entry;
    const publishedTime =
      typeof publishedAt === "string" ? Date.parse(publishedAt) : Number.NaN;
    const published =
      Number.isFinite(publishedTime) && publishedTime <= Date.now();
    const expiryTime =
      typeof expiresAt === "string" ? Date.parse(expiresAt) : Number.NaN;
    const expired =
      expiresAt !== null &&
      (typeof expiresAt !== "string" ||
        !Number.isFinite(expiryTime) ||
        expiryTime <= Date.now());

    if (
      (typeof id !== "string" && typeof id !== "number") ||
      typeof title !== "string" ||
      typeof body !== "string" ||
      typeof targetRole !== "string" ||
      (targetClassId !== null && typeof targetClassId !== "string") ||
      typeof publishedAt !== "string" ||
      (expiresAt !== null && typeof expiresAt !== "string")
    ) {
      throw new Error(`Announcement ${index + 1} has invalid fields.`);
    }

    return {
      id: String(id),
      title,
      body,
      targetRole: targetRole.toUpperCase(),
      targetClassId,
      published,
      expired,
    };
  });
};
