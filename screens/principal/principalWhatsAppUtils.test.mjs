import assert from "node:assert/strict";
import test from "node:test";
import {
  formatLocalDate,
  getWhatsAppErrorMessage,
  isValidIsoDate,
  isWhatsAppAnnouncementEligible,
  parseAnnouncementSendResult,
  parseFeeDueReminderResult,
  parseWhatsAppAnnouncements,
} from "../../services/principalWhatsAppUtils.ts";

test("formats and validates due dates as real YYYY-MM-DD calendar dates", () => {
  assert.equal(formatLocalDate(new Date(2026, 10, 30, 23, 45)), "2026-11-30");
  assert.equal(isValidIsoDate("2026-11-30"), true);
  assert.equal(isValidIsoDate("2026-02-30"), false);
  assert.equal(isValidIsoDate("30-11-2026"), false);
});

test("handles submitted, no-balance, and failed fee-reminder responses", () => {
  assert.deepEqual(
    parseFeeDueReminderResult({
      status: "submitted",
      message: "Reminder batch submitted.",
      dueDate: "2026-11-30",
      studentsTargeted: 12,
      recipientsAttempted: 9,
    }, 202),
    {
      kind: "submitted",
      status: "submitted",
      message: "Reminder batch submitted.",
      dueDate: "2026-11-30",
      studentsTargeted: 12,
      recipientsAttempted: 9,
    }
  );
  assert.equal(
    parseFeeDueReminderResult({
      status: "no_outstanding_balance",
      message: "No balances due.",
      dueDate: "2026-11-30",
      studentsTargeted: 0,
      recipientsAttempted: 0,
    }, 200).kind,
    "no_outstanding_balance"
  );
  assert.equal(
    parseFeeDueReminderResult({
      status: "failed",
      message: "Delivery provider unavailable.",
      dueDate: "2026-11-30",
      studentsTargeted: 12,
      recipientsAttempted: 5,
    }, 502).kind,
    "failed"
  );
  assert.throws(
    () => parseFeeDueReminderResult({
      status: "submitted",
      message: "Incorrect HTTP status.",
      dueDate: "2026-11-30",
      studentsTargeted: 0,
      recipientsAttempted: 0,
    }, 502),
    /status was unexpected/
  );
});

test("formats accepted and empty-target announcement responses without false success", () => {
  assert.deepEqual(
    parseAnnouncementSendResult({ message: "Submitted.", recipients: 4 }, 202),
    { kind: "submitted", message: "Submitted.", recipients: 4 }
  );
  assert.deepEqual(
    parseAnnouncementSendResult({ message: "No recipients.", recipients: 0 }, 200),
    { kind: "no_targets", message: "No recipients.", recipients: 0 }
  );
  assert.throws(
    () => parseAnnouncementSendResult({ message: "Unexpected.", recipients: 3 }, 200),
    /status was unexpected/
  );
});

test("maps disabled, forbidden, unsupported, and delivery errors clearly", () => {
  assert.equal(
    getWhatsAppErrorMessage({ response: { status: 409 } }, "Request failed."),
    "WhatsApp service is disabled for this school."
  );
  assert.match(
    getWhatsAppErrorMessage(
      { response: { status: 403 } },
      "Unable to send fee reminders."
    ),
    /sufficient read access/
  );
  assert.match(
    getWhatsAppErrorMessage(
      { response: { status: 403 } },
      "WhatsApp announcement submission failed."
    ),
    /not authorized to send this announcement/
  );
  assert.match(
    getWhatsAppErrorMessage({ response: { status: 404 } }, "Request failed."),
    /not found/
  );
  assert.match(
    getWhatsAppErrorMessage(
      { response: { status: 502 } },
      "WhatsApp announcement submission failed."
    ),
    /submission failed/
  );
  assert.match(
    getWhatsAppErrorMessage({ response: { status: 422 } }, "Invalid."),
    /unsupported, unpublished, or expired/
  );
  assert.equal(
    getWhatsAppErrorMessage(
      { response: { data: { message: "Service disabled by administrator." } } },
      "Request failed."
    ),
    "Service disabled by administrator."
  );
});

test("only allows current published announcements targeted to ALL or PARENT", () => {
  const [eligible, expired, studentTarget] = parseWhatsAppAnnouncements([
    {
      id: "notice-1",
      title: "School update",
      body: "The school will reopen Monday.",
      targetRole: "PARENT",
      targetClassId: "class-3",
      publishedAt: "2020-11-20T10:00:00.000Z",
      expiresAt: null,
    },
    {
      id: "notice-2",
      title: "Expired notice",
      body: "Old notice",
      targetRole: "ALL",
      targetClassId: null,
      publishedAt: "2020-11-01T10:00:00.000Z",
      expiresAt: "2020-11-15T10:00:00.000Z",
    },
    {
      id: "notice-3",
      title: "Student-only notice",
      body: "Student notice",
      targetRole: "STUDENT",
      targetClassId: null,
      publishedAt: "2020-11-20T10:00:00.000Z",
      expiresAt: null,
    },
  ]);
  assert.equal(isWhatsAppAnnouncementEligible(eligible), true);
  assert.equal(eligible.targetClassId, "class-3");
  assert.equal(isWhatsAppAnnouncementEligible(expired), false);
  assert.equal(isWhatsAppAnnouncementEligible(studentTarget), false);
});
