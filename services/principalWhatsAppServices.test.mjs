import assert from "node:assert/strict";
import test from "node:test";
import { createPrincipalWhatsAppServices } from "./principalWhatsAppRequestFactory.ts";

test("sends a fee reminder with only the required due date", async () => {
  const calls = [];
  const services = createPrincipalWhatsAppServices({
    get: async () => ({ data: { announcements: [], pagination: { totalPages: 0 } } }),
    post: async (...args) => {
      calls.push(args);
      return {
        status: 202,
        data: {
          status: "submitted",
          message: "Reminder batch submitted.",
          dueDate: "2026-11-30",
          studentsTargeted: 3,
          recipientsAttempted: 2,
        },
      };
    },
  });

  const result = await services.sendFeeDueReminders("2026-11-30");

  assert.deepEqual(calls, [[
    "/principal/fee-due-reminders/whatsapp",
    { dueDate: "2026-11-30" },
  ]]);
  assert.equal(result.status, 202);
  assert.equal(result.data.recipientsAttempted, 2);
});

test("sends an announcement without a request body and encodes its id", async () => {
  const calls = [];
  const services = createPrincipalWhatsAppServices({
    post: async (...args) => {
      calls.push(args);
      return { status: 202, data: { message: "Submitted.", recipients: 5 } };
    },
  });

  await services.sendAnnouncement("notice/1");

  assert.deepEqual(calls, [[
    "/principal/announcements/notice%2F1/whatsapp",
  ]]);
});

test("loads all announcement pages using the specified WhatsApp list endpoint", async () => {
  const calls = [];
  let page = 0;
  const services = createPrincipalWhatsAppServices({
    get: async (...args) => {
      calls.push(args);
      page += 1;
      return {
        data: {
          announcements: [{ id: `announcement-${page}` }],
          pagination: { page, pageSize: 50, total: 2, totalPages: 2 },
        },
      };
    },
    post: async () => ({ status: 202, data: undefined }),
  });

  const announcements = await services.getAnnouncements();
  assert.deepEqual(calls, [
    ["/principal/announcements/whatsapp?page=1&pageSize=50"],
    ["/principal/announcements/whatsapp?page=2&pageSize=50"],
  ]);
  assert.deepEqual(announcements, [
    { id: "announcement-1" },
    { id: "announcement-2" },
  ]);
});
