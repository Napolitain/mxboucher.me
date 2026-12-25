const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONES = [
    /\+\d{1,3}[\s().-]*\d(?:[\s().-]*\d){7,12}/g,
    /\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/g,
];
const PERSONAL = /green card|citizen|immigration|passport|date of birth/gi;
/** Drawing instructions are long lists of numbers that can look like anything. */
const DRAWING = /\sd="[^"]*"/g;

/** Finds personal details that must not be published. Returns what it found, for the error message. */
export function findPrivateData(text: string, allowedEmails: readonly string[]): string[] {
    const readable = text.replace(DRAWING, '');
    const emails = (readable.match(EMAIL) ?? []).filter((email) => !allowedEmails.includes(email));
    const rest = [...PHONES, PERSONAL].flatMap((pattern) => readable.match(pattern) ?? []);
    return [...new Set([...emails, ...rest])];
}
