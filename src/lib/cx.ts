/**
 * Safely joins CSS module class names (which may be `undefined` under
 * `noUncheckedIndexedAccess`) and conditional class names.
 */
export function cx(
  ...classes: ReadonlyArray<string | false | null | undefined>
): string {
  return classes.filter((value): value is string => Boolean(value)).join(" ");
}
