
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import { studentServices } from "../services/studentServices";
import { principalServices } from "../services/principalServices";
import { academicYearServices } from "../services/academicYearServices";
import { Colors } from "../theme";

type Student = {
  id: string;
  name: string;
  admissionNo: string;
};

type AcademicYear = {
  id: string;
  name: string;
  isCurrent?: boolean;
};

const getStudents = (response: any): Student[] => {
  const result =
    response?.students ??
    response?.data?.students ??
    response?.data ??
    response;

  if (!Array.isArray(result)) {
    return [];
  }

  return result
    .filter((student: any) => student.admissionNo)
    .map((student: any) => ({
      id: "",
      name: student.name ?? "",
      admissionNo: String(student.admissionNo),
    }));
};

// Extract academic years


// Save generated PDF
const saveBulkPdf = async (pdf: ArrayBuffer) => {
  const blob = new Blob([pdf], {
    type: "application/pdf",
  });

  if (Platform.OS === "web") {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-id-cards.pdf";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  const base64 = btoa(
    Array.from(new Uint8Array(pdf))
      .map((byte) => String.fromCharCode(byte))
      .join("")
  );

  const uri = `${FileSystem.cacheDirectory}student-id-cards.pdf`;

  await FileSystem.writeAsStringAsync(uri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (Platform.OS === "android") {
    const permission =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (permission.granted) {
      const destination =
        await FileSystem.StorageAccessFramework.createFileAsync(
          permission.directoryUri,
          "student-id-cards.pdf",
          "application/pdf"
        );

      await FileSystem.writeAsStringAsync(destination, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return;
    }
  }

  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    dialogTitle: "Student ID Cards",
  });
};

const BulkStudentIdCards = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [academicYearId, setAcademicYearId] = useState("");

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load students and academic years
  useEffect(() => {
  let active = true;

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [studentResponse, currentYearResponse] =
        await Promise.all([
          principalServices.getStudents(),
          academicYearServices.getCurrentAcademicYear(),
        ]);

      const studentList = getStudents(studentResponse);
      

      // Fetch actual database IDs using admission numbers
      const studentsWithIds = await Promise.all(
        studentList.map(async (student) => {
          try {
            const response =
              await studentServices.getStudentById({
                admissionNo: student.admissionNo,
              });

            const details =
              (response as any)?.data?.data ??
              (response as any)?.data ??
              response;

            const id = details?.id;

            if (!id) {
              console.warn(
                "Student ID missing:",
                student.admissionNo,
                details
              );

              return null;
            }

            return {
              ...student,
              id: String(id),
            };
          } catch (err) {
            console.error(
              "Student lookup failed:",
              student.admissionNo,
              err
            );

            return null;
          }
        })
      );

      const validStudents = studentsWithIds.filter(
        (student): student is Student =>
          student !== null && !!student.id
      );

      if (!active) return;


      setStudents(validStudents);



      if (currentYearResponse) {
        setAcademicYearId(currentYearResponse.id);
      }

      if (validStudents.length === 0) {
        setError("Unable to retrieve student database IDs.");
      }

    } catch (err) {
      console.error("Bulk ID loading error:", err);

      if (active) {
        setError("Unable to load students.");
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  loadData();

  return () => {
    active = false;
  };
}, []);

  const allSelected =
    students.length > 0 &&
    selectedIds.length === students.length;

  // Select or deselect individual student
  const toggleStudent = (id: string) => {
    setSelectedIds(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );

    setError("");
    setSuccess("");
  };

  // Select or deselect all
  const toggleAll = () => {
    setSelectedIds(
      allSelected ? [] : students.map(student => student.id)
    );

    setError("");
    setSuccess("");
  };

  // Generate PDF
  const generate = async () => {
    const validIds = [...new Set(selectedIds)];

    if (!validIds.length) {
      setError("Please select at least one student.");
      return;
    }

    if (validIds.length > 200) {
      setError("Maximum 200 students allowed.");
      return;
    }

    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      

      const pdf = await studentServices.generateBulkIdCards(
        validIds,
        academicYearId || undefined
      );

      await saveBulkPdf(pdf);

      setSuccess(
        `Successfully generated ${validIds.length} ID cards.`
      );
    } catch (err: any) {
      console.error("Bulk generation error:", err);

      let message = err?.message ?? "Bulk generation failed.";

      const responseData = err?.response?.data;

      if (responseData instanceof ArrayBuffer) {
        try {
          const parsed = JSON.parse(
            new TextDecoder().decode(responseData)
          );

          message = parsed.message ?? message;
        } catch {}
      }

      setError(message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.brandPrimary} />
        <Text style={styles.muted}>Loading students...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bulk Student ID Cards</Text>

      <Text style={styles.subtitle}>
        Select students and generate their ID cards together.
      </Text>

      {/* Selection summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          Selected: {selectedIds.length} / {students.length}
        </Text>

        <Pressable onPress={toggleAll}>
          <Text style={styles.selectAll}>
            {allSelected ? "Deselect All" : "Select All"}
          </Text>
        </Pressable>
      </View>

      {/* Academic year */}
      <Text style={styles.label}>Academic Year</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.yearScroll}
      >
        <Pressable
          style={[
            styles.yearOption,
            !academicYearId && styles.selectedYear,
          ]}
          onPress={() => setAcademicYearId("")}
        >
          <Text>Current Year</Text>
        </Pressable>

        {academicYears.map(year => (
          <Pressable
            key={year.id}
            style={[
              styles.yearOption,
              academicYearId === year.id && styles.selectedYear,
            ]}
            onPress={() => setAcademicYearId(year.id)}
          >
            <Text>{year.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Student list */}
      <View style={styles.listContainer}>
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator
        >
          {students.length === 0 ? (
            <Text style={styles.empty}>
              No students available.
            </Text>
          ) : (
            students.map(student => {
              const selected = selectedIds.includes(student.id);

              return (
                <Pressable
                  key={student.id}
                  style={[
                    styles.student,
                    selected && styles.selectedStudent,
                  ]}
                  onPress={() => toggleStudent(student.id)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      selected && styles.checkedBox,
                    ]}
                  >
                    {selected && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>

                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>
                      {student.name}
                    </Text>

                    <Text style={styles.studentDetails}>
                      Admission No: {student.admissionNo}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      </View>

      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!success && <Text style={styles.success}>{success}</Text>}

      {/* Generate button */}
      <Pressable
        style={[
          styles.generateButton,
          (generating || !selectedIds.length) && styles.disabledButton,
        ]}
        onPress={generate}
        disabled={generating || !selectedIds.length}
      >
        {generating ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            Generate {selectedIds.length} ID Cards
          </Text>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  title: {
    fontSize: 21,
    fontWeight: "800",
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: 5,
    marginBottom: 18,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  summaryText: {
    fontWeight: "700",
    color: Colors.text,
  },
  selectAll: {
    color: Colors.brandPrimary,
    fontWeight: "700",
  },
  label: {
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  yearScroll: {
    maxHeight: 46,
    marginBottom: 14,
  },
  yearOption: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    marginRight: 8,
  },
  selectedYear: {
    borderColor: Colors.brandPrimary,
    backgroundColor: "#eaf2fa",
  },
  listContainer: {
    flex: 1,
    minHeight: 150,
  },
  listContent: {
    paddingBottom: 12,
  },
  empty: {
    textAlign: "center",
    padding: 25,
    color: Colors.textSecondary,
  },
  student: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 9,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  selectedStudent: {
    borderColor: Colors.brandPrimary,
    backgroundColor: "#edf5fc",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: Colors.brandPrimary,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checkedBox: {
    backgroundColor: Colors.brandPrimary,
  },
  checkmark: {
    color: "#fff",
    fontWeight: "900",
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontWeight: "700",
    color: Colors.text,
  },
  studentDetails: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  error: {
    color: Colors.error,
    marginTop: 8,
  },
  success: {
    color: "#16803c",
    marginTop: 8,
  },
  generateButton: {
    backgroundColor: Colors.brandPrimary,
    padding: 15,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
  },
  muted: {
    color: Colors.textSecondary,
  },
});

export default BulkStudentIdCards;
