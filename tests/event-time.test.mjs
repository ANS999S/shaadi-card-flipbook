import test from "node:test";
import assert from "node:assert/strict";
import {
  eventTimeToIso,
  formatEventDate,
  formatEventTime,
} from "../lib/event-time.mjs";

test("converts an India venue's local time to the correct UTC instant", () => {
  assert.equal(
    eventTimeToIso("2027-05-10", "17:00", "Asia/Kolkata"),
    "2027-05-10T11:30:00.000Z",
  );
});

test("converts a Riyadh venue's local time independently of the test machine timezone", () => {
  assert.equal(
    eventTimeToIso("2027-05-10", "18:00", "Asia/Riyadh"),
    "2027-05-10T15:00:00.000Z",
  );
});

test("rejects a local time skipped by a daylight-saving clock change", () => {
  assert.throws(
    () => eventTimeToIso("2027-03-14", "02:30", "America/New_York"),
    /daylight-saving/,
  );
});

test("rejects invalid IANA timezone names", () => {
  assert.throws(
    () => eventTimeToIso("2027-05-10", "17:00", "Not/A_Timezone"),
    /valid IANA timezone/,
  );
});

test("formats guest dates and times using the wedding timezone", () => {
  const instant = "2027-05-10T11:30:00.000Z";
  assert.match(formatEventDate(instant, "Asia/Kolkata"), /10/);
  assert.match(formatEventTime(instant, "Asia/Kolkata"), /IST|GMT\\+5:30/);
});

test("falls back safely when the stored timezone is invalid", () => {
  const instant = "2027-05-10T11:30:00.000Z";
  assert.doesNotThrow(() => formatEventDate(instant, "Invalid/Zone"));
  assert.doesNotThrow(() => formatEventTime(instant, "Invalid/Zone"));
});
