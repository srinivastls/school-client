import assert from "node:assert/strict";
import test from "node:test";
import {
  formatParentCredentials,
  getAuthenticatedLandingRoute,
  getParentAccountFromError,
  getParentAccountDisplay,
  isValidIndianMobileNumber,
  normalizeParentAccountSetup,
} from "./accountSetupUtils.ts";

test("shows and formats one-time credentials for a newly created parent", () => {
  const display = getParentAccountDisplay({
    created: true,
    reused: false,
    schoolCode: "SCH001",
    identifier: "9876543210",
    password: "temp-pass-1",
    whatsappDeliveryStatus: "sent",
  });

  assert.equal(display.title, "Parent account created");
  assert.deepEqual(display.credentials, {
    schoolCode: "SCH001",
    identifier: "9876543210",
    password: "temp-pass-1",
  });
  assert.match(display.message, /will not be shown again/);
  assert.match(display.message, /must be changed after login/);
  assert.equal(
    formatParentCredentials(display.credentials),
    "School code: SCH001\nIdentifier: 9876543210\nTemporary password: temp-pass-1"
  );
});

test("links a reused parent without exposing credentials", () => {
  const display = getParentAccountDisplay({
    created: false,
    reused: true,
    schoolCode: "SCH001",
    identifier: "9876543210",
    password: "should-not-be-shown",
    whatsappDeliveryStatus: "not_applicable",
  });

  assert.equal(display.title, "Existing parent account linked");
  assert.match(display.message, /existing parent account.+linked/i);
  assert.match(display.message, /No password was changed or shown/);
  assert.equal(display.credentials, null);
});

test("provides a separate message for every WhatsApp delivery status", () => {
  const statuses = {
    sent: "WhatsApp login details were sent",
    disabled: "WhatsApp service is unavailable",
    failed: "WhatsApp delivery failed",
    not_applicable: "No WhatsApp message was sent",
  };

  for (const [status, message] of Object.entries(statuses)) {
    const display = getParentAccountDisplay({
      created: false,
      reused: true,
      whatsappDeliveryStatus: status,
    });
    assert.match(display.whatsappMessage, new RegExp(message, "i"));
  }
});

test("keeps new-parent credentials visible when WhatsApp delivery is unavailable", () => {
  const display = getParentAccountDisplay({
    created: true,
    reused: false,
    schoolCode: "SCH001",
    identifier: "9876543210",
    password: "temp-pass-1",
    whatsappDeliveryStatus: "disabled",
  });

  assert.equal(display.credentials.password, "temp-pass-1");
  assert.match(display.whatsappMessage, /service is unavailable/i);
  assert.match(display.whatsappMessage, /credentials shown here/i);
});

test("extracts parent credentials returned with a registration error", () => {
  const account = getParentAccountFromError({
    response: {
      data: {
        message: { message: "WhatsApp service unavailable" },
        parentAccount: {
          created: true,
          reused: false,
          schoolCode: "SCH001",
          identifier: "9876543210",
          password: "temp-pass-1",
          whatsappDeliveryStatus: "disabled",
        },
      },
    },
  });

  assert.equal(account?.password, "temp-pass-1");
  assert.equal(account?.whatsappDeliveryStatus, "disabled");
});

test("normalizes credentials nested under parentAccount.credentials", () => {
  const account = normalizeParentAccountSetup({
    created: true,
    reused: false,
    credentials: {
      schoolCode: "SCH001",
      identifier: "9876543210",
      password: "temp-pass-1",
    },
    whatsappDeliveryStatus: "disabled",
  });

  assert.deepEqual(account, {
    created: true,
    reused: false,
    schoolCode: "SCH001",
    identifier: "9876543210",
    password: "temp-pass-1",
    whatsappDeliveryStatus: "disabled",
  });
});

test("forces a password change before the authenticated home route", () => {
  assert.equal(
    getAuthenticatedLandingRoute(true, {
      passwordChange: "ChangePassword",
      home: "Home",
    }),
    "ChangePassword"
  );
  assert.equal(
    getAuthenticatedLandingRoute(false, {
      passwordChange: "ChangePassword",
      home: "Home",
    }),
    "Home"
  );
});

test("accepts only 10-digit Indian mobile numbers beginning 6 through 9", () => {
  assert.equal(isValidIndianMobileNumber("9876543210"), true);
  assert.equal(isValidIndianMobileNumber("5876543210"), false);
  assert.equal(isValidIndianMobileNumber("987654321"), false);
  assert.equal(isValidIndianMobileNumber("+919876543210"), false);
});
