/*
  crypto.randomUUID exists only in secure contexts (HTTPS or localhost). While the site is opened
  over plain http by IP it is undefined, so ids are built from crypto.getRandomValues, which works everywhere.
*/

const UUID_BYTES = 16;
const VERSION_BYTE = 6;
const VARIANT_BYTE = 8;
const HEX_GROUP_ENDS = [8, 12, 16, 20];

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const withDashes = (hex: string) =>
  [0, ...HEX_GROUP_ENDS].map((start, index) => hex.slice(start, HEX_GROUP_ENDS[index])).join("-");

const buildUuidV4 = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(UUID_BYTES));
  bytes[VERSION_BYTE] = (bytes[VERSION_BYTE] & 0x0f) | 0x40;
  bytes[VARIANT_BYTE] = (bytes[VARIANT_BYTE] & 0x3f) | 0x80;
  return withDashes(toHex(bytes));
};

/** A random UUID v4, also on pages served over plain http. */
export const randomId = (): string =>
  typeof crypto.randomUUID === "function" ? crypto.randomUUID() : buildUuidV4();
