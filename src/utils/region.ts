/** Pages are rendered for this country; also used when the visitor's country is unknown. */
export const DEFAULT_REGION = 'GB';

/** ISO 3166-1 alpha-2 country code, e.g. "GB". */
export const isRegionCode = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Z]{2}$/.test(value);

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

/** "GB" → "United Kingdom". */
export const regionName = (code: string): string => {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
};
