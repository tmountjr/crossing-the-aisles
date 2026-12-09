export type Chamber = "h" | "s";

export const ordinal = (n: number) => {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;
};

export const congressName = (n: number) => `${ordinal(n)} Congress`;

export const chamberName = (chamber: string) =>
  chamber === "s" ? "Senate" : "House";

export const memberTitle = (chamber: string) =>
  chamber === "s" ? "Senator" : "Representative";

export const partyName = (party: string | null) =>
  ({ D: "Democratic", R: "Republican", I: "Independent", L: "Libertarian" })[
    party ?? ""
  ] ?? "Other";

export const caucusName = (caucus: string | null) =>
  ({ D: "Democrats", R: "Republicans" })[caucus ?? ""] ?? "neither caucus";

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "short",
  day: "numeric",
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

const toDate = (value: string) =>
  new Date(value.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00"));

export const formatDate = (value: string | null) =>
  value ? DATE_FORMAT.format(toDate(value)) : "unknown date";

export const formatDateTime = (value: string | null) =>
  value ? DATE_TIME_FORMAT.format(toDate(value)) : "Unknown";

export const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;
