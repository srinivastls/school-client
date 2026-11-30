import assert from "node:assert/strict";
import test from "node:test";
import { createPlatformWhatsAppServices } from "./platformWhatsAppRequestFactory.ts";
import {
  getWhatsAppSettingsErrorMessage,
  getWhatsAppSettingsViewState,
  isWhatsAppServicePending,
  setWhatsAppServiceValue,
} from "./platformWhatsAppUtils.ts";

test("loads settings and sends only the changed service in a partial patch", async () => {
  const calls = [];
  const settings = { enabled: { student_attendance: true } };
  const services = createPlatformWhatsAppServices({
    get: async (url) => {
      calls.push(["GET", url]);
      return { data: settings };
    },
    patch: async (url, body) => {
      calls.push(["PATCH", url, body]);
      return { data: { enabled: { ...settings.enabled, ...body.enabled } } };
    },
  });

  await services.getWhatsAppSettings("school-1");
  const response = await services.updateWhatsAppSettings("school-1", {
    enabled: { student_marks: true },
  });

  assert.deepEqual(calls, [
    ["GET", "/platform/schools/school-1/whatsapp"],
    [
      "PATCH",
      "/platform/schools/school-1/whatsapp",
      { enabled: { student_marks: true } },
    ],
  ]);
  assert.deepEqual(response.enabled, {
    student_attendance: true,
    student_marks: true,
  });
});

test("represents loading and error UI states and isolates pending toggles", () => {
  assert.equal(getWhatsAppSettingsViewState(true, false), "loading");
  assert.equal(getWhatsAppSettingsViewState(false, true), "error");
  assert.equal(getWhatsAppSettingsViewState(false, false), "ready");
  assert.equal(
    isWhatsAppServicePending(new Set(["student_attendance"]), "student_marks"),
    false
  );
  assert.equal(
    isWhatsAppServicePending(new Set(["student_attendance"]), "student_attendance"),
    true
  );
});

test("updating one service preserves the rest and surfaces API errors", () => {
  const current = {
    student_attendance: true,
    student_marks: false,
    announcements: false,
    fee_due_reminders: false,
    fee_payment_receipts: false,
    principal_student_attendance: false,
    principal_teacher_attendance: false,
    principal_fee_collection: false,
  };
  assert.deepEqual(
    setWhatsAppServiceValue(current, "student_marks", true),
    { ...current, student_marks: true }
  );
  assert.equal(
    getWhatsAppSettingsErrorMessage({
      response: { data: { message: "Platform setting is read-only." } },
    }),
    "Platform setting is read-only."
  );
  assert.match(
    getWhatsAppSettingsErrorMessage({ response: { status: 409 } }),
    /conflict/
  );
});
