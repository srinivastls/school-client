import assert from "node:assert/strict";
import test from "node:test";
import {
  formatParentAmount,
  getDateRangeError,
  getPaymentAmounts,
  runLatestRequest,
} from "./parentPortalUtils.ts";

test("validates real calendar dates and ordered ranges", () => {
  assert.equal(getDateRangeError("2024-02-29", "2024-03-01"), "");
  assert.match(getDateRangeError("2025-02-29", ""), /valid calendar dates/);
  assert.match(getDateRangeError("2024-04-02", "2024-04-01"), /on or before/);
});

test("formats monetary strings with the existing rupee convention", () => {
  assert.equal(formatParentAmount("12500.5"), "₹12,500.5");
  assert.equal(formatParentAmount("not-a-number"), "—");
});

test("maps payment category amounts from the existing transaction shape", () => {
  assert.deepEqual(
    getPaymentAmounts({
      date: "2025-01-02",
      amount: "2500",
      paymentMode: "CASH",
      receiptNumber: "R-1",
      amountDetails: {
        tuitionFee: "1000",
        textBookFee: "500",
        noteBookFee: "250",
        diary: "100",
        tie: "150",
        belt: "200",
        arrears: "300",
      },
    }),
    {
      tuition: "1000",
      textbook: "500",
      notebook: "250",
      diary: "100",
      tie: "150",
      belt: "200",
      arrears: "300",
    }
  );
});

test("request errors are surfaced and stale responses are ignored", async () => {
  const state = { value: "previous", error: "" };
  await runLatestRequest(
    async () => { throw new Error("offline"); },
    1,
    () => true,
    {
      onSuccess: (value) => { state.value = value; },
      onError: () => { state.value = ""; state.error = "Unable to load attendance."; },
      onFinally: () => {},
    }
  );
  assert.equal(state.value, "");
  assert.equal(state.error, "Unable to load attendance.");

  let resolveRequest;
  const pendingRequest = new Promise((resolve) => { resolveRequest = resolve; });
  let currentRequest = 2;
  let displayed = "";
  const result = runLatestRequest(
    () => pendingRequest,
    1,
    (requestId) => requestId === currentRequest,
    {
      onSuccess: (value) => { displayed = value; },
      onError: () => {},
      onFinally: () => {},
    }
  );
  currentRequest = 2;
  resolveRequest("another child's data");
  await result;
  assert.equal(displayed, "");
});
