/**
 * Phone numbers the team can actually dial.
 *
 * Visitors type them every way there is: `9841 234 567`, `०९८...`, `977-98...`,
 * `01-4412345`, `+44 20 ...`. This turns the ones that look real into
 * `+<country><number>` and rejects the rest, so what lands in the enquiry can
 * be tapped to call or opened in WhatsApp.
 *
 * It checks the shape, not that the number rings. That needs an SMS code.
 *
 * Shared by the chat form in the browser and the assistant's tools on the
 * server, so keep it free of server-only imports.
 */

/** `९८४१` → `9841`. Nepali voice input and keyboards produce these. */
export function asciiDigits(text: string): string {
  return text.replace(/[\u0966-\u096F]/g, (d) =>
    String(d.charCodeAt(0) - 0x0966),
  );
}

/** Nepal, after +977: a mobile (96/97/98...) or an area code and landline. */
const NEPAL = /^\+977(9[678]\d{8}|[1-9]\d{7})$/;
const INTERNATIONAL = /^\+[1-9]\d{7,14}$/;

export function normalisePhone(raw: string): string | null {
  let n = asciiDigits(raw).replace(/[\s().-]/g, '');
  n = n.replace(/^00/, '+');

  if (/^977\d{8,10}$/.test(n)) n = `+${n}`;
  else if (/^9[678]\d{8}$/.test(n)) n = `+977${n}`;
  else if (/^0[1-9]\d{7}$/.test(n)) n = `+977${n.slice(1)}`;

  // 9800000000 and friends: typed to get past the box, not to be called.
  if (/(\d)\1{7}/.test(n)) return null;
  if (n.startsWith('+977')) return NEPAL.test(n) ? n : null;
  return INTERNATIONAL.test(n) ? n : null;
}

export const PHONE_HELP =
  'That number does not look right. A Nepali mobile has 10 digits, like 98XXXXXXXX. For other countries, start with + and the country code.';
