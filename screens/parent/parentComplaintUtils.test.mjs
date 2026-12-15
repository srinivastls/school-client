import assert from "node:assert/strict";
import test from "node:test";
import { getComplaintValidationError } from "./parentComplaintUtils.ts";
import { runLatestRequest } from "./parentPortalUtils.ts";

test("requires a linked child, category, subject, and description", () => {
  assert.equal(getComplaintValidationError({
    studentId: "",
    category: "",
    subject: "",
    description: "",
  }), "Select a child.");

  assert.equal(getComplaintValidationError({
    studentId: "student-1",
    category: "FEE",
    subject: "   ",
    description: "Details",
  }), "Enter a subject.");

  assert.equal(getComplaintValidationError({
    studentId: "student-1",
    category: "OTHER",
    subject: "A concern",
    description: " \n ",
  }), "Enter a description.");
});

test("accepts a complete complaint after trimming is checked", () => {
  assert.equal(getComplaintValidationError({
    studentId: "student-1",
    category: "ACADEMIC",
    subject: "Exam schedule",
    description: "Please clarify the schedule.",
  }), "");
});

test("ignores complaint history responses for a child that is no longer selected", async () => {
  let selectedRequest = 1;
  let resolveRequest;
  const updates = [];
  const pendingResponse = new Promise((resolve) => {
    resolveRequest = resolve;
  });

  const pending = runLatestRequest(
    () => pendingResponse,
    1,
    (requestId) => requestId === selectedRequest,
    {
      onSuccess: (response) => updates.push(response),
      onError: (error) => updates.push(error),
      onFinally: () => updates.push("finished"),
    }
  );

  selectedRequest = 2;
  resolveRequest({ studentId: "previous-child", complaints: [] });
  await pending;

  assert.deepEqual(updates, []);
});
