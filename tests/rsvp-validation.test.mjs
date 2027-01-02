import test from "node:test";
import assert from "node:assert/strict";
import { validateRsvpPayload } from "../lib/rsvp-validation.mjs";

const token = "A".repeat(43);
const eventA = "550e8400-e29b-41d4-a716-446655440000";
const eventB = "d9428888-122b-4c7e-8f2d-3e6f4a8f3a12";

test("accepts and normalizes a valid multi-event RSVP", () => {
  const result = validateRsvpPayload({
    invitationToken: token,
    guestName: "  Alex Guest  ",
    guestCount: 3,
    note: "  Looking forward to it. ",
    responses: [{ eventId: eventA, response: "yes" }, { eventId: eventB, response: "maybe" }],
  });
  assert.equal(result.guestName, "Alex Guest");
  assert.equal(result.guestCount, 3);
  assert.equal(result.note, "Looking forward to it.");
  assert.deepEqual(result.responses.map((r) => r.response), ["yes", "maybe"]);
  assert.equal(result.responses[0].event_id, eventA);
});

test("rejects malformed or missing invitation tokens", () => {
  assert.throws(() => validateRsvpPayload({}), /invalid_invitation_token/);
  assert.throws(() => validateRsvpPayload({ invitationToken: "short" }), /invalid_invitation_token/);
});

test("rejects unsafe guest names and invalid party sizes", () => {
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "A", guestCount: 1, responses: [{ eventId: eventA, response: "yes" }] }), /invalid_guest_name/);
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest", guestCount: 0, responses: [{ eventId: eventA, response: "yes" }] }), /invalid_guest_count/);
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest\nName", guestCount: 1, responses: [{ eventId: eventA, response: "yes" }] }), /invalid_guest_name/);
});

test("rejects duplicate event responses and unknown response values", () => {
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest", guestCount: 1, responses: [{ eventId: eventA, response: "yes" }, { eventId: eventA, response: "no" }] }), /invalid_event_id/);
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest", guestCount: 1, responses: [{ eventId: eventA, response: "maybe-later" }] }), /invalid_event_response/);
});

test("limits the number of events and note length", () => {
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest", guestCount: 1, note: "x".repeat(501), responses: [{ eventId: eventA, response: "yes" }] }), /invalid_note/);
  assert.throws(() => validateRsvpPayload({ invitationToken: token, guestName: "Guest", guestCount: 1, responses: Array.from({length: 9}, (_, i) => ({eventId: "550e8400-e29b-41d4-a716-44665544000" + i, response: "yes"})) }), /invalid_responses/);
});
