import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Picker } from "@react-native-picker/picker";
import { encode } from "base64-arraybuffer";

import { academicYearServices } from "../services/academicYearServices";
import { studentServices } from "../services/studentServices";
import { Colors } from "../theme";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

type AcademicYear = {
  id: string;
  name: string;
};

type Props = {
  studentId: string;
  admissionNo: string;
  photoUrl?: string | null;
};

type ErrorResponse = {
  message?: unknown;
};

const getErrorMessage = async (error: unknown): Promise<string> => {
  const requestError = error as {
    response?: { data?: unknown; status?: number };
    message?: unknown;
  };

  const responseData = requestError.response?.data;
  const status =
    typeof requestError.response?.status === "number"
      ? ` (HTTP ${requestError.response.status})`
      : "";
  if (responseData instanceof Blob) {
    try {
      const parsed = JSON.parse(await responseData.text()) as ErrorResponse;
      if (typeof parsed.message === "string" && parsed.message) {
        return parsed.message;
      }
    } catch {
      // Fall through to the other response formats.
    }
  }

  if (typeof responseData === "string" && responseData) {
    return responseData;
  }

  if (
    responseData &&
    typeof responseData === "object" &&
    "message" in responseData
  ) {
    const message = (responseData as ErrorResponse).message;
    if (typeof message === "string" && message) {
      return message;
    }
  }

  return typeof requestError.message === "string" && requestError.message
    ? `${requestError.message}${status}`
    : `Unable to generate the student ID card.${status}`;
};

const getAcademicYears = (response: unknown): AcademicYear[] => {
  const value = response as {
    academicYears?: AcademicYear[];
    data?: { academicYears?: AcademicYear[] };
  };

  return value.academicYears ?? value.data?.academicYears ?? [];
};

const getFileExtension = (name?: string): string => {
  const lowerName = name?.toLowerCase() ?? "";
  return ACCEPTED_EXTENSIONS.find((extension) => lowerName.endsWith(extension)) ?? "";
};

const isAcceptedPhoto = (name?: string, mimeType?: string): boolean => {
  return ACCEPTED_TYPES.includes(mimeType ?? "") ||
    ACCEPTED_EXTENSIONS.includes(getFileExtension(name));
};

const StudentIdCard = ({ studentId, admissionNo, photoUrl }: Props) => {
  const [selectedPhoto, setSelectedPhoto] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [academicYearId, setAcademicYearId] = useState("");
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loadingYears, setLoadingYears] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    academicYearServices
      .getAcademicYears()
      .then((response) => {
        if (active) {
          setAcademicYears(getAcademicYears(response));
        }
      })
      .catch((requestError) => {
        if (active) {
          void getErrorMessage(requestError).then(setError);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingYears(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const previewUri = selectedPhoto?.uri ?? photoUrl ?? undefined;
  const selectedPhotoLabel = useMemo(
    () => selectedPhoto?.name ?? "No new photo selected",
    [selectedPhoto],
  );

  const choosePhoto = async () => {
    setError("");

    const result = await DocumentPicker.getDocumentAsync({
      type: ACCEPTED_TYPES,
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    if (!isAcceptedPhoto(asset.name, asset.mimeType)) {
      setError("Please select a JPEG, PNG, or WebP image.");
      return;
    }

    const browserFile = (asset as DocumentPicker.DocumentPickerAsset & {
      file?: File;
    }).file;
    let size = asset.size ?? browserFile?.size;
    if (size == null && Platform.OS !== "web") {
      const fileInfo = await FileSystem.getInfoAsync(asset.uri);
      size = fileInfo.exists && !fileInfo.isDirectory ? fileInfo.size : undefined;
    }
    if (size != null && size > MAX_PHOTO_SIZE) {
      setError("The student photo must be 5 MB or smaller.");
      return;
    }

    setSelectedPhoto(asset);
  };

  const openPdf = async (pdf: Blob) => {
    if (Platform.OS === "web") {
      const pdfUrl = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = `student-${admissionNo}-id-card.pdf`;
      link.click();
      URL.revokeObjectURL(pdfUrl);
      return;
    }

    const buffer = await pdf.arrayBuffer();
    const uri = `${FileSystem.cacheDirectory}student-${admissionNo}-id-card.pdf`;
    await FileSystem.writeAsStringAsync(uri, encode(buffer), {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Open student ID card",
      });
    } else {
      throw new Error("PDF sharing is not available on this device.");
    }
  };

  const generate = async () => {
    if (!studentId) {
      setError("Student information is missing.");
      return;
    }

    setGenerating(true);
    setError("");

    try {
      const formData = new FormData();

      if (selectedPhoto) {
        if (Platform.OS === "web") {
          const browserFile = (selectedPhoto as DocumentPicker.DocumentPickerAsset & {
            file?: File;
          }).file;
          if (!browserFile) {
            throw new Error("The selected photo could not be read.");
          }
          formData.append("photo", browserFile, selectedPhoto.name);
        } else {
          formData.append("photo", {
            uri: selectedPhoto.uri,
            name: selectedPhoto.name,
            type: selectedPhoto.mimeType ?? "image/jpeg",
          } as unknown as Blob);
        }
      }

      if (academicYearId) {
        formData.append("academicYearId", academicYearId);
      }

      const pdf = await studentServices.generateIdCard(studentId, formData);
      await openPdf(pdf);
    } catch (requestError) {
      setError(await getErrorMessage(requestError));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Student ID Card</Text>
      {previewUri ? (
        <Image source={{ uri: previewUri }} style={styles.preview} />
      ) : (
        <Text style={styles.noPhoto}>No stored student photo</Text>
      )}

      <Pressable style={styles.secondaryButton} onPress={choosePhoto} disabled={generating}>
        <Text style={styles.secondaryButtonText}>Choose Student Photo</Text>
      </Pressable>
      <Text style={styles.fileName}>{selectedPhotoLabel}</Text>
      <Text style={styles.hint}>JPEG, PNG, or WebP; maximum 5 MB.</Text>

      <Text style={styles.label}>Academic year (optional)</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={academicYearId}
          onValueChange={(value) => setAcademicYearId(String(value))}
          enabled={!loadingYears && !generating}
        >
          <Picker.Item label="Use current student year" value="" />
          {academicYears.map((year) => (
            <Picker.Item key={year.id} label={year.name} value={year.id} />
          ))}
        </Picker>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.primaryButton} onPress={generate} disabled={generating}>
        {generating ? (
          <ActivityIndicator color={Colors.textOnPrimary} />
        ) : (
          <Text style={styles.primaryButtonText}>Generate ID Card</Text>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    backgroundColor: Colors.background,
  },
  title: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  preview: {
    width: 110,
    height: 130,
    borderRadius: 8,
    marginBottom: 12,
    resizeMode: "cover",
  },
  noPhoto: {
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: Colors.brandPrimary,
    borderRadius: 8,
    padding: 11,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: Colors.brandPrimary,
    fontWeight: "700",
  },
  fileName: {
    color: Colors.text,
    fontSize: 12,
    marginTop: 8,
  },
  hint: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  label: {
    color: Colors.text,
    fontWeight: "700",
    marginTop: 14,
    marginBottom: 4,
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  error: {
    color: Colors.error,
    marginTop: 10,
  },
  primaryButton: {
    backgroundColor: Colors.brandPrimary,
    borderRadius: 8,
    padding: 13,
    alignItems: "center",
    marginTop: 14,
  },
  primaryButtonText: {
    color: Colors.textOnPrimary,
    fontWeight: "800",
  },
});

export default StudentIdCard;
