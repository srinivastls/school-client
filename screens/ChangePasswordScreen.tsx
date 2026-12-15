import React, { useEffect, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  Button,
  Card,
  Snackbar,
  Text,
  TextInput,
} from "react-native-paper";
import type {
  NativeStackScreenProps,
} from "@react-navigation/native-stack";

import { useConfirm } from "../components/ConfirmProvider";
import { userServices } from "../services";
import { useUserStore } from "../store";
import { Colors, Metrics } from "../theme";
import {
  RootStackParamList,
  RootStackScreenNames,
} from "../types";

type Props = NativeStackScreenProps<
  RootStackParamList,
  RootStackScreenNames.ChangePassword
>;

type PasswordErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

const getApiErrorMessage = (error: unknown) => {
  if (error && typeof error === "object") {
    const value = error as {
      response?: { data?: { message?: unknown } };
    };
    const message = value.response?.data?.message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return "Unable to change password. Please try again.";
};

export const ChangePasswordScreen = ({ navigation }: Props) => {
  const mustChangePassword = useUserStore(
    (state) => state.user?.mustChangePassword === true
  );
  const setMustChangePassword = useUserStore(
    (state) => state.setMustChangePassword
  );
  const { showAlert } = useConfirm();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [saving, setSaving] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  useEffect(() => {
    if (!mustChangePassword) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    return () => subscription.remove();
  }, [mustChangePassword]);

  const submit = async () => {
    const nextErrors: PasswordErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = "Enter your current password.";
    }

    if (newPassword.length < 8) {
      nextErrors.newPassword = "Use at least 8 characters.";
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword =
        "Your new password must differ from the current password.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);
    setSnackbarMessage("");

    try {
      await userServices.changePassword({
        currentPassword,
        newPassword,
      });

      setMustChangePassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});

      await showAlert(
        "Password changed",
        "Your password was changed successfully."
      );

      if (mustChangePassword) {
        navigation.reset({
          index: 0,
          routes: [{ name: RootStackScreenNames.Home }],
        });
      } else if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      setSnackbarMessage(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.title}>
              Change your password
            </Text>
            <Text variant="bodyMedium" style={styles.description}>
              {mustChangePassword
                ? "Set a new password before continuing. Your temporary password will no longer work after this change."
                : "Choose a new password to keep your account secure."}
            </Text>

            <TextInput
              label="Current password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              mode="outlined"
              secureTextEntry={!showCurrentPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!saving}
              error={!!errors.currentPassword}
              accessibilityLabel="Current password"
              right={
                <TextInput.Icon
                  icon={showCurrentPassword ? "eye-off" : "eye"}
                  onPress={() =>
                    setShowCurrentPassword((visible) => !visible)
                  }
                  accessibilityLabel={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                />
              }
              style={styles.input}
            />
            {!!errors.currentPassword && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {errors.currentPassword}
              </Text>
            )}

            <TextInput
              label="New password"
              value={newPassword}
              onChangeText={setNewPassword}
              mode="outlined"
              secureTextEntry={!showNewPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!saving}
              error={!!errors.newPassword}
              accessibilityLabel="New password"
              right={
                <TextInput.Icon
                  icon={showNewPassword ? "eye-off" : "eye"}
                  onPress={() => setShowNewPassword((visible) => !visible)}
                  accessibilityLabel={
                    showNewPassword ? "Hide new password" : "Show new password"
                  }
                />
              }
              style={styles.input}
            />
            {!!errors.newPassword && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {errors.newPassword}
              </Text>
            )}

            <TextInput
              label="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!saving}
              error={!!errors.confirmPassword}
              accessibilityLabel="Confirm new password"
              right={
                <TextInput.Icon
                  icon={showConfirmPassword ? "eye-off" : "eye"}
                  onPress={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                  accessibilityLabel={
                    showConfirmPassword
                      ? "Hide password confirmation"
                      : "Show password confirmation"
                  }
                />
              }
              style={styles.input}
            />
            {!!errors.confirmPassword && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {errors.confirmPassword}
              </Text>
            )}

            <Text variant="bodySmall" style={styles.passwordHint}>
              Password must be at least 8 characters and differ from your current password.
            </Text>

            {!mustChangePassword && (
              <Button
                mode="text"
                onPress={() => navigation.goBack()}
                disabled={saving}
                style={styles.cancelButton}
                accessibilityLabel="Cancel password change"
              >
                Cancel
              </Button>
            )}

            <Button
              mode="contained"
              onPress={() => void submit()}
              loading={saving}
              disabled={saving}
              accessibilityLabel="Save new password"
              style={styles.submitButton}
            >
              Change password
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      <Snackbar
        visible={!!snackbarMessage}
        onDismiss={() => setSnackbarMessage("")}
        duration={5000}
      >
        {snackbarMessage}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: Metrics.x4,
  },
  card: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderRadius: 16,
  },
  title: {
    color: Colors.text,
    fontWeight: "700",
  },
  description: {
    color: Colors.textSecondary,
    marginTop: Metrics.x2,
    marginBottom: Metrics.x4,
    lineHeight: 22,
  },
  input: {
    marginTop: Metrics.x2,
  },
  error: {
    color: Colors.error,
    marginTop: Metrics.x1,
  },
  passwordHint: {
    color: Colors.textSecondary,
    marginTop: Metrics.x2,
  },
  submitButton: {
    marginTop: Metrics.x4,
  },
  cancelButton: {
    marginTop: Metrics.x2,
  },
});
