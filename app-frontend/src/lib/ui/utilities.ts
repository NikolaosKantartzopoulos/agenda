export function normalizeGreek(s?: string | null) {
    if (!s) return '';
    let normalized = s.toLocaleLowerCase('el');
    normalized = normalized.normalize('NFD').replace(/\p{M}+/gu, '');
    normalized = normalized.replace(/ς/g, 'σ');
    return normalized.trim();
}
