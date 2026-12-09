/**
 * Write a plain number the way a CIF field wants it.
 *
 * `String` gives the shortest text that reads back as the same double, so a
 * value written here and read by `parseCifNumber` is bit-identical.
 * @param value - the value to write.
 * @returns the field text.
 */
export function formatNumber(value: number): string {
  return Object.is(value, -0) ? '0' : String(value);
}
