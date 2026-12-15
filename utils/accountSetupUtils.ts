import type {
  ParentAccountSetup,
  WhatsAppDeliveryStatus,
} from "../types";
export type ParentAccountDisplay = {
  title: string;
  message: string;
  credentials: {
    schoolCode: string;
    identifier: string;
    password: string;
  } | null;
  whatsappMessage: string;
};

const whatsAppMessages: Record<WhatsAppDeliveryStatus, string> = {
  sent: "WhatsApp login details were sent to the parent/guardian.",
  disabled: "WhatsApp service is unavailable.",
  failed: "WhatsApp delivery failed.",
  not_applicable: "No WhatsApp message was sent.",
};

const isRecord = (
  value: unknown
): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const validWhatsAppStatuses: WhatsAppDeliveryStatus[] = [
  "sent",
  "disabled",
  "failed",
  "not_applicable",
];

const getWhatsAppMessage = (
  status: WhatsAppDeliveryStatus | undefined,
  hasCredentials: boolean
) => {
  const message = status
    ? whatsAppMessages[status]
    : "WhatsApp delivery status was not returned.";

  if (hasCredentials && status !== "sent") {
    return `${message} Share the credentials shown here directly with the parent/guardian.`;
  }

  return message;
};

export const normalizeParentAccountSetup = (
  value: unknown
): ParentAccountSetup | null => {
  if (!isRecord(value)) return null;

  const credentials = isRecord(value.credentials)
    ? value.credentials
    : {};
  if (
    typeof value.created !== "boolean" ||
    typeof value.reused !== "boolean"
  ) {
    return null;
  }

  const status = value.whatsappDeliveryStatus;
  return {
    created: value.created,
    reused: value.reused,
    schoolCode:
      typeof value.schoolCode === "string"
        ? value.schoolCode
        : typeof credentials.schoolCode === "string"
          ? credentials.schoolCode
          : undefined,
    identifier:
      typeof value.identifier === "string"
        ? value.identifier
        : typeof credentials.identifier === "string"
          ? credentials.identifier
          : undefined,
    password:
      typeof value.password === "string"
        ? value.password
        : typeof value.temporaryPassword === "string"
          ? value.temporaryPassword
        : typeof credentials.password === "string"
          ? credentials.password
          : typeof credentials.temporaryPassword === "string"
            ? credentials.temporaryPassword
          : undefined,
    whatsappDeliveryStatus:
      typeof status === "string" &&
      validWhatsAppStatuses.includes(
        status as WhatsAppDeliveryStatus
      )
        ? (status as WhatsAppDeliveryStatus)
        : undefined,
  };
};

export const getParentAccountDisplay = (
  account: ParentAccountSetup
): ParentAccountDisplay => {
  const credentials =
    account.created &&
    account.schoolCode &&
    account.identifier &&
    account.password
      ? {
          schoolCode: account.schoolCode,
          identifier: account.identifier,
          password: account.password,
        }
      : null;

  if (account.created) {
    return {
      title: "Parent account created",
      message: credentials
        ? "Share these one-time login credentials with the parent/guardian. The temporary password will not be shown again and must be changed after login."
        : "The parent account was created, but credentials were not returned. Contact your administrator before sharing login details.",
      credentials,
      whatsappMessage: getWhatsAppMessage(
        account.whatsappDeliveryStatus,
        !!credentials
      ),
    };
  }

  if (account.reused) {
    return {
      title: "Existing parent account linked",
      message:
        "The existing parent account for this mobile number was linked to the student. No password was changed or shown.",
      credentials: null,
      whatsappMessage: getWhatsAppMessage(
        account.whatsappDeliveryStatus,
        false
      ),
    };
  }

  return {
    title: "Parent account status unavailable",
    message:
      "The student was saved, but parent account setup status was not returned.",
    credentials: null,
    whatsappMessage: getWhatsAppMessage(
      account.whatsappDeliveryStatus,
      false
    ),
  };
};

export const getParentAccountFromError = (
  error: unknown
): ParentAccountSetup | null => {
  if (!error || typeof error !== "object") return null;

  const responseData = (
    error as { response?: { data?: unknown } }
  ).response?.data;
  if (!isRecord(responseData)) return null;

  const nestedData = isRecord(responseData.data)
    ? responseData.data
    : {};
  return normalizeParentAccountSetup(
    responseData.parentAccount ?? nestedData.parentAccount
  );
};

export const formatParentCredentials = (
  credentials: NonNullable<ParentAccountDisplay["credentials"]>
) =>
  [
    `School code: ${credentials.schoolCode}`,
    `Identifier: ${credentials.identifier}`,
    `Temporary password: ${credentials.password}`,
  ].join("\n");

export const getAuthenticatedLandingRoute = <T>(
  mustChangePassword: boolean,
  routes: { passwordChange: T; home: T }
): T =>
  mustChangePassword
    ? routes.passwordChange
    : routes.home;

export const isValidIndianMobileNumber = (
  value: string
) => /^[6-9]\d{9}$/.test(value);
