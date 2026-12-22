import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/verify-email",
  pretendToBeVisual: true,
});
for (const name of [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "HTMLInputElement",
  "Event",
  "EventTarget",
  "Node",
])
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value: name === "window" ? dom.window : dom.window[name as keyof Window],
  });
Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
  configurable: true,
  value: true,
  writable: true,
});

const { fireEvent, render, screen } = await import("@testing-library/react");
const { OtpInput } = await import("../../app/features/auth/otp-input");

test("OTP input keeps six numeric digits and accepts pasted codes", () => {
  let value = "";
  render(
    <OtpInput
      value={value}
      onChange={(next) => {
        value = next;
      }}
    />
  );
  const input = screen.getByRole("textbox", { name: "Verification code" });
  fireEvent.change(input, { target: { value: "12a34567" } });
  assert.equal(value, "123456");
  fireEvent.paste(input, { clipboardData: { getData: () => " 987-654 " } });
  assert.equal(value, "987654");
});
