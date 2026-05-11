/**
 * Parses a raw API response string into a discriminated union ParsedResponse.
 *
 * @param {string} rawString - The raw response string from the API
 * @returns {{ kind: 'email'|'summary'|'keyvalue'|'text', data: * }}
 */
export function parseResponse(rawString) {
  try {
    const parsed = JSON.parse(rawString);

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      if (
        parsed.type === 'email' &&
        typeof parsed.subject === 'string' &&
        typeof parsed.greeting === 'string' &&
        typeof parsed.body === 'string' &&
        typeof parsed.closing === 'string'
      ) {
        return { kind: 'email', data: parsed };
      }

      if (
        parsed.type === 'summary' &&
        typeof parsed.title === 'string' &&
        Array.isArray(parsed.points)
      ) {
        return { kind: 'summary', data: parsed };
      }

      return { kind: 'keyvalue', data: parsed };
    }

    // Valid JSON but not an object (e.g. array, number, string, null) — treat as text
    return { kind: 'text', data: rawString };
  } catch {
    return { kind: 'text', data: rawString };
  }
}
