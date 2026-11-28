/**
 * Typed sample data until the real integrations exist.
 * Each type matches what the real source returns, so it can be swapped in place.
 */

/** A Facebook page the user administers, as shown in the page picker (never includes the token). */
export type FacebookPageOption = {
  id: string;
  name: string;
  category: string;
};
