// The few sentences this build adds to the design's copy. Each one states a real
// condition in plain words (DESIGN.md §6). Hebrew here needs the same
// native-speaker pass as the rest of the Hebrew copy.

export type Line = { en: string; he: string };

/** Shown next to a switched-off pay button while paid plans are closed. */
export const PAYMENTS_CLOSED: Line = {
  en: "Paid plans aren't open yet. Join the list and we'll email you.",
  he: "התוכניות בתשלום עדיין לא נפתחו. הצטרפו לרשימה ונשלח לכם מייל.",
};

/** A plan whose price is not set yet cannot be bought. */
export const PRICE_OPEN: Line = {
  en: "The price is OPEN, so this plan can't be bought yet.",
  he: "המחיר עדיין פתוח, ולכן אי אפשר לקנות את התוכנית הזאת.",
};

/** The join form could not save the address. */
export const JOIN_FAILED: Line = {
  en: "That didn't save. Try again in a minute.",
  he: "זה לא נשמר. נסו שוב בעוד דקה.",
};

export const JOIN_BAD_EMAIL: Line = {
  en: "That doesn't look like an email address.",
  he: "זאת לא נראית כמו כתובת מייל.",
};

export const JOIN_TOO_MANY: Line = {
  en: "Too many tries from here. Give it ten minutes.",
  he: "יותר מדי ניסיונות מכאן. נסו שוב בעוד עשר דקות.",
};

/** The chosen coin cannot carry an amount this small. */
export const COIN_TOO_SMALL: Line = {
  en: "This coin can't send an amount that small. Pick another coin.",
  he: "במטבע הזה אי אפשר לשלוח סכום כל כך קטן. בחרו מטבע אחר.",
};

/** Before a coin is chosen there is no address to show yet. */
export const PICK_COIN: Line = {
  en: "Pick a coin to get the address.",
  he: "בחרו מטבע כדי לקבל כתובת.",
};
