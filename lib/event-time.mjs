const DEFAULT_TIME_ZONE = "Asia/Kolkata";

function formatterParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const fields = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  return [
    Number(fields.year),
    Number(fields.month),
    Number(fields.day),
    Number(fields.hour),
    Number(fields.minute),
    Number(fields.second),
  ];
}

export function eventTimeToIso(dateValue, timeValue, timeZone) {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue || "");
  const timeParts = /^(\d{2}):(\d{2})$/.exec(timeValue || "");
  if (!dateParts || !timeParts) {
    throw new Error("Choose a valid event date and local time.");
  }

  const target = [
    Number(dateParts[1]),
    Number(dateParts[2]),
    Number(dateParts[3]),
    Number(timeParts[1]),
    Number(timeParts[2]),
    0,
  ];
  const targetUtc = Date.UTC(target[0], target[1] - 1, target[2], target[3], target[4], target[5]);
  const normalized = new Date(targetUtc);
  if (
    normalized.getUTCFullYear() !== target[0]
    || normalized.getUTCMonth() + 1 !== target[1]
    || normalized.getUTCDate() !== target[2]
    || target[3] > 23
    || target[4] > 59
  ) {
    throw new Error("Choose a valid calendar date and time.");
  }

  let formatter;
  try {
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    throw new Error("Enter a valid IANA timezone, such as Asia/Kolkata.");
  }

  const readParts = (date) => {
    const fields = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
    return [
      Number(fields.year),
      Number(fields.month),
      Number(fields.day),
      Number(fields.hour),
      Number(fields.minute),
      Number(fields.second),
    ];
  };

  let guess = targetUtc;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const local = readParts(new Date(guess));
    const representedUtc = Date.UTC(local[0], local[1] - 1, local[2], local[3], local[4], local[5]);
    const difference = targetUtc - representedUtc;
    if (difference === 0) break;
    guess += difference;
  }

  const verified = readParts(new Date(guess));
  if (verified.some((part, index) => part !== target[index])) {
    throw new Error("That local time is not valid in this timezone (it may fall in a daylight-saving clock change). Choose another time.");
  }
  return new Date(guess).toISOString();
}

function safeTimeZone(value) {
  const requested = typeof value === "string" && value.trim() ? value.trim() : DEFAULT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: requested });
    return requested;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

export function formatEventDate(value, timeZone = DEFAULT_TIME_ZONE) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date to be confirmed";
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: safeTimeZone(timeZone),
  }).format(date);
}

export function formatEventTime(value, timeZone = DEFAULT_TIME_ZONE) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone: safeTimeZone(timeZone),
  }).format(date);
}
