import type {
  FeeBreakdown,
  MonetaryValue,
  ParentFeesResponse,
} from "../../services/parentServices";

export const isValidApiDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
};

export const getDateRangeError = (from: string, to: string): string => {
  if ((from && !isValidApiDate(from)) || (to && !isValidApiDate(to))) {
    return "Enter dates in YYYY-MM-DD format using valid calendar dates.";
  }
  if (from && to && from > to) {
    return "From date must be on or before the to date.";
  }
  return "";
};

export const formatParentAmount = (value: MonetaryValue | undefined): string => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
    : "—";
};

export const formatParentDate = (value: string): string => {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString();
};

export const getParentErrorMessage = (error: unknown, fallback: string): string => {
  const responseMessage = (error as { response?: { data?: { message?: string } } })
    ?.response?.data?.message;
  return responseMessage || fallback;
};

export const getPaymentAmounts = (
  payment: ParentFeesResponse["payments"][number]
): Partial<FeeBreakdown> => {
  const details = payment.amountDetails ?? {};
  const categories = payment.categoryAmounts ?? {};
  return {
    tuition: categories.tuition ?? details.tuition ?? details.tuitionFee,
    textbook: categories.textbook ?? details.textbook ?? details.textBookFee,
    notebook: categories.notebook ?? details.notebook ?? details.noteBookFee,
    diary: categories.diary ?? details.diary,
    tie: categories.tie ?? details.tie,
    belt: categories.belt ?? details.belt,
    arrears: categories.arrears ?? details.arrears,
  };
};

export const runLatestRequest = async <T>(
  request: () => Promise<T>,
  requestId: number,
  isCurrent: (requestId: number) => boolean,
  handlers: {
    onSuccess: (value: T) => void;
    onError: (error: unknown) => void;
    onFinally: () => void;
  }
): Promise<void> => {
  let value: T;

  try {
    value = await request();
  } catch (error) {
    if (isCurrent(requestId)) {
      handlers.onError(error);
      handlers.onFinally();
    }
    return;
  }

  if (isCurrent(requestId)) {
    handlers.onSuccess(value);
    handlers.onFinally();
  }
};
