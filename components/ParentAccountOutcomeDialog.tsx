import React, { useEffect, useState } from "react";
import { View } from "react-native";
import {
  Button,
  Dialog,
  Portal,
  Text,
} from "react-native-paper";

import type { ParentAccountSetup } from "../types";
import { Colors, Metrics } from "../theme";
import {
  formatParentCredentials,
  getParentAccountDisplay,
} from "../utils";

type Props = {
  account: ParentAccountSetup | null;
  onDismiss: () => void;
};

export const ParentAccountOutcomeDialog = ({
  account,
  onDismiss,
}: Props) => {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const display = account
    ? getParentAccountDisplay(account)
    : null;

  useEffect(() => {
    setCopied(false);
    setCopyError("");
  }, [account]);

  const copyCredentials = async () => {
    if (!display?.credentials) {
      return;
    }

    try {
      const Clipboard = await import("expo-clipboard");
      await Clipboard.setStringAsync(
        formatParentCredentials(display.credentials)
      );
      setCopied(true);
      setCopyError("");
    } catch {
      setCopied(false);
      setCopyError(
        "Copy is unavailable in this app build. You can copy the credentials manually."
      );
    }
  };

  return (
    <Portal>
      <Dialog
        visible={!!display}
        onDismiss={onDismiss}
      >
        <Dialog.Title>{display?.title}</Dialog.Title>
        <Dialog.Content>
          <Text style={styles.message}>{display?.message}</Text>

          {display?.credentials && (
            <View
              style={styles.credentials}
              accessibilityLabel="One-time parent login credentials"
            >
              <Text style={styles.credentialLine}>
                School code: {display.credentials.schoolCode}
              </Text>
              <Text style={styles.credentialLine}>
                Identifier: {display.credentials.identifier}
              </Text>
              <Text style={styles.credentialLine}>
                Temporary password: {display.credentials.password}
              </Text>
              <Button
                mode="outlined"
                icon="content-copy"
                onPress={() => void copyCredentials()}
                accessibilityLabel="Copy parent login credentials"
                style={styles.copyButton}
              >
                Copy credentials
              </Button>
              {copied && (
                <Text
                  style={styles.copied}
                  accessibilityLiveRegion="polite"
                >
                  Credentials copied.
                </Text>
              )}
              {!!copyError && (
                <Text
                  style={styles.copyError}
                  accessibilityLiveRegion="polite"
                >
                  {copyError}
                </Text>
              )}
            </View>
          )}

          <Text
            style={styles.whatsappStatus}
            accessibilityLiveRegion="polite"
          >
            {display?.whatsappMessage}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button
            mode="contained"
            onPress={onDismiss}
            accessibilityLabel="Continue after parent account setup"
          >
            Continue
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = {
  message: {
    color: Colors.text,
    lineHeight: 22,
  },
  credentials: {
    marginTop: Metrics.x3,
    padding: Metrics.x3,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    gap: Metrics.x1,
  },
  credentialLine: {
    color: Colors.text,
    fontWeight: "600" as const,
  },
  copyButton: {
    alignSelf: "flex-start" as const,
    marginTop: Metrics.x2,
  },
  copied: {
    color: Colors.success,
    marginTop: Metrics.x1,
  },
  copyError: {
    color: Colors.error,
    marginTop: Metrics.x1,
  },
  whatsappStatus: {
    color: Colors.textSecondary,
    marginTop: Metrics.x3,
    lineHeight: 20,
  },
};
