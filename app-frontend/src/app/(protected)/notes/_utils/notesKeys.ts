export const notesKeys = {
    all: ['notes'] as const,
    folders: (teamId: string) => [...notesKeys.all, 'folders', teamId] as const,
};
