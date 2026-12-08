export const UTC_DATE_PATTERN: RegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/**
 * Validates pubDate and updatedDate fields.
 * Returns array of error messages (empty = valid).
 * Rules:
 * - pubDate/updatedDate must match UTC_DATE_PATTERN (no ms, no T00:00:00Z midnight)
 * - updatedDate must be > pubDate
 * - Duplicate dates across entries are flagged by findDuplicateDates
 */
export function validateDates(entry: { file: string; pubDate: string; updatedDate: string }): string[] {
  const errors: string[] = [];

  // Reject T00:00:00Z midnight pattern (the test expects '00:00' in error message)
  if (/T00:00:00Z$/.test(entry.pubDate)) {
    errors.push('pubDate tidak boleh T00:00:00Z (tengah malam UTC)');
  }
  if (/T00:00:00Z$/.test(entry.updatedDate)) {
    errors.push('updatedDate tidak boleh T00:00:00Z (tengah malam UTC)');
  }

  // Must match UTC_DATE_PATTERN (and not be T00:00:00Z - already handled above)
  if (!UTC_DATE_PATTERN.test(entry.pubDate)) {
    errors.push('pubDate format salah: ' + entry.pubDate);
  }
  if (!UTC_DATE_PATTERN.test(entry.updatedDate)) {
    errors.push('updatedDate format salah: ' + entry.updatedDate);
  }

  if (entry.updatedDate <= entry.pubDate) {
    errors.push('updatedDate harus lebih besar dari pubDate');
  }

  return errors;
}

/**
 * Finds duplicate dates across entries.
 * Returns array of file entries that share pubDate or updatedDate values.
 * Uses simple equality check - duplicates at field level.
 */
export function findDuplicateDates(entries: { file: string; pubDate: string; updatedDate: string }[]): string[] {
  const seenPub = new Set<string>();
  const seenUpdated = new Set<string>();
  const duplicates: string[] = [];

  for (const entry of entries) {
    if (seenPub.has(entry.pubDate)) {
      duplicates.push(entry.file);
    } else {
      seenPub.add(entry.pubDate);
    }
    if (seenUpdated.has(entry.updatedDate)) {
      duplicates.push(entry.file);
    } else {
      seenUpdated.add(entry.updatedDate);
    }
  }

  return duplicates;
}
