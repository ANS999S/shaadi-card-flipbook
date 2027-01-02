const TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateRsvpPayload(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_payload");
  const invitationToken = typeof value.invitationToken === "string" ? value.invitationToken : "";
  if (!TOKEN_RE.test(invitationToken)) throw new Error("invalid_invitation_token");

  const guestName = typeof value.guestName === "string" ? value.guestName.trim() : "";
  if (guestName.length < 2 || guestName.length > 80 || /[\u0000-\u001f\u007f]/.test(guestName)) throw new Error("invalid_guest_name");

  const guestCount = value.guestCount;
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) throw new Error("invalid_guest_count");

  const note = typeof value.note === "string" ? value.note.trim() : "";
  if (note.length > 500 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(note)) throw new Error("invalid_note");

  if (!Array.isArray(value.responses) || value.responses.length < 1 || value.responses.length > 8) throw new Error("invalid_responses");
  const seen = new Set();
  const responses = value.responses.map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("invalid_response_entry");
    const eventId = typeof entry.eventId === "string" ? entry.eventId : "";
    if (!UUID_RE.test(eventId) || seen.has(eventId.toLowerCase())) throw new Error("invalid_event_id");
    if (!["yes", "no", "maybe"].includes(entry.response)) throw new Error("invalid_event_response");
    seen.add(eventId.toLowerCase());
    return { event_id: eventId, response: entry.response };
  });
  return { invitationToken, guestName, guestCount, note, responses };
}
