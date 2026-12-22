import { Box } from '@mui/material';

export default function NotesLayout({ children }: { children: React.ReactNode }) {
    return <Box sx={{ width: '100%', maxWidth: '100%', p: 0, pt: 1.5 }}>{children}</Box>;
}
