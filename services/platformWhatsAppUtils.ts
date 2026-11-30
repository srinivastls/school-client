import type {
  WhatsAppServiceKey,
} from "./platformAdminServices";

export type WhatsAppSettingsViewState = "loading" | "error" | "ready";

export const getWhatsAppSettingsViewState = (
  isLoading: boolean,
  isError: boolean
): WhatsAppSettingsViewState =>
  isLoading ? "loading" : isError ? "error" : "ready";

export const setWhatsAppServiceValue = (
  current: Record<WhatsAppServiceKey, boolean>,
  key: WhatsAppServiceKey,
  value: boolean
): Record<WhatsAppServiceKey, boolean> => ({ ...current, [key]: value });

export const isWhatsAppServicePending = (
  pendingKeys: ReadonlySet<WhatsAppServiceKey>,
  key: WhatsAppServiceKey
): boolean => pendingKeys.has(key);

export const getWhatsAppSettingsErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object") {
    const value = error as {
      message?: unknown;
      response?: {
        status?: unknown;
        data?: { message?: unknown; error?: unknown };
      };
    };
    const apiMessage =
      value.response?.data?.message ?? value.response?.data?.error;
    if (typeof apiMessage === "string" && apiMessage.trim()) {
      return apiMessage;
    }
    if (value.response?.status === 403) {
      return "You do not have permission to manage WhatsApp settings.";
    }
    if (value.response?.status === 409) {
      return "WhatsApp service settings conflict with the current school configuration.";
    }
    if (typeof value.message === "string" && value.message.trim()) {
      return value.message;
    }
  }
  return "Unable to update WhatsApp services. Please try again.";
};
