import assert from "node:assert/strict";
import test from "node:test";
import {
  buildComplaintUpdate,
  getComplaintErrorMessage,
  getComplaintPageCount,
  getComplaintUpdateValidationError,
  TEACHER_COMPLAINT_STATUSES,
} from "./principalComplaintUtils.ts";

const complaint = {
  id: "complaint-1",
  category: "ACADEMIC",
  subject: "Schedule concern",
  description: "Please review the schedule.",
  status: "SUBMITTED",
  resolutionNotes: null,
  createdAt: "2026-10-10T09:00:00.000Z",
  assignedTo: null,
};

test("requires an assignee when setting a complaint to ASSIGNED", () => {
  assert.match(
    getComplaintUpdateValidationError("ASSIGNED", null),
    /Choose an active staff member/
  );
  assert.equal(getComplaintUpdateValidationError("UNDER_REVIEW", null), "");
  assert.equal(getComplaintUpdateValidationError("ASSIGNED", null, "ASSIGNED"), "");
  assert.match(
    getComplaintUpdateValidationError(
      "REJECTED",
      null,
      "SUBMITTED",
      TEACHER_COMPLAINT_STATUSES
    ),
    /only to Under Review or Resolved/
  );
});

test("builds a patch from changed complaint fields only", () => {
  assert.deepEqual(
    buildComplaintUpdate(complaint, {
      status: "UNDER_REVIEW",
      assignedToUserId: "staff-1",
      resolutionNotes: "  Reviewing with the class teacher. ",
    }),
    {
      status: "UNDER_REVIEW",
      assignedToUserId: "staff-1",
      resolutionNotes: "Reviewing with the class teacher.",
    }
  );

  assert.deepEqual(
    buildComplaintUpdate(complaint, {
      status: "SUBMITTED",
      assignedToUserId: null,
      resolutionNotes: "",
    }),
    {}
  );
  assert.deepEqual(
    buildComplaintUpdate(
      { ...complaint, resolutionNotes: "  existing notes  " },
      {
        status: "SUBMITTED",
        assignedToUserId: null,
        resolutionNotes: "  existing notes  ",
      }
    ),
    {}
  );
});

test("clearing existing resolution notes sends null", () => {
  assert.deepEqual(
    buildComplaintUpdate(
      { ...complaint, resolutionNotes: "Previously added" },
      {
        status: "SUBMITTED",
        assignedToUserId: null,
        resolutionNotes: " ",
      }
    ),
    { resolutionNotes: null }
  );
});

test("teacher updates cannot include assignment changes", () => {
  assert.deepEqual(
    buildComplaintUpdate(
      { ...complaint, assignedTo: { id: "staff-old", name: "Assigned staff" } },
      {
        status: "RESOLVED",
        assignedToUserId: "staff-new",
        resolutionNotes: "Reviewed",
      },
      { canAssign: false }
    ),
    {
      status: "RESOLVED",
      resolutionNotes: "Reviewed",
    }
  );
});

test("calculates complaint pages and reports authorization errors clearly", () => {
  assert.equal(getComplaintPageCount({ total: 45, pageSize: 20 }), 3);
  assert.equal(getComplaintPageCount({ totalPages: 0 }), 0);
  assert.equal(
    getComplaintErrorMessage({ response: { status: 403 } }, "Request failed."),
    "You are not authorized to manage complaints."
  );
});
