const readMessage = (
  value: unknown,
  depth = 0
): string | undefined => {
  if (depth > 5) return undefined;

  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (Array.isArray(value)) {
    const messages = value
      .map((item) => readMessage(item, depth + 1))
      .filter((message): message is string => !!message);
    return messages.length ? messages.join("\n") : undefined;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return (
      readMessage(record.message, depth + 1) ??
      readMessage(record.error, depth + 1) ??
      readMessage(record.detail, depth + 1) ??
      readMessage(record.details, depth + 1)
    );
  }

  return undefined;
};

export const getUserFacingErrorMessage = (
  error: unknown,
  fallbackMessage: string
): string => {
  if (error && typeof error === "object") {
    const value = error as {
      response?: { data?: unknown };
    };
    const responseData = value.response?.data;
    const responseMessage =
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData
        ? (responseData as { message?: unknown }).message
        : undefined;

    return (
      readMessage(responseMessage) ??
      readMessage(responseData) ??
      readMessage(error) ??
      fallbackMessage
    );
  }

  return readMessage(error) ?? fallbackMessage;
};
