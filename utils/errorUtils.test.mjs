import assert from "node:assert/strict";
import test from "node:test";
import { getUserFacingErrorMessage } from "./errorUtils.ts";

test("extracts a nested API message as displayable text", () => {
  assert.equal(
    getUserFacingErrorMessage(
      {
        response: {
          data: {
            message: { message: "Admission number already exists." },
          },
        },
      },
      "Unable to create student."
    ),
    "Admission number already exists."
  );
});

test("uses a readable fallback for errors without a message", () => {
  assert.equal(
    getUserFacingErrorMessage(
      { response: { data: {} } },
      "Registration failed."
    ),
    "Registration failed."
  );
});
