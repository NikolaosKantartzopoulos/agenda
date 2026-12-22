'use client';

import { useId, useState } from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Link,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { translate as tr } from '@/i18n/translate';

export default function DemoLoginBottomHints() {
    const [activeTopicIndex, setActiveTopicIndex] = useState<number | null>(null);
    const dialogTitleId = useId();
    const topics = [
        {
            title: tr("Tech stack"),
            summary: tr("A Next.js frontend and Spring Boot backend backed by PostgreSQL."),
            description: tr("The Next.js frontend and Java backend are built and released separately. The backend is organized into domain modules and uses Flyway to manage PostgreSQL schema changes."),
            docsHref: '/docs/pages/architecture.html',
            docsLabel: tr("Read the architecture guide"),
        },
        {
            title: tr("Hosting & WAN"),
            summary: tr("The hosted demo runs in containers on Kubernetes."),
            description: tr("The browser uses the same site for the app and its API. You can also run the demo locally with Docker Compose."),
            docsHref: '/docs/pages/infrastructure.html',
            docsLabel: tr("Read the deployment guide"),
        },
        {
            title: tr("Testing & QA"),
            summary: tr("Spock, Testcontainers, and frontend checks in CI."),
            description: tr("GitHub Actions runs backend unit tests and PostgreSQL integration tests, plus frontend logic tests, TypeScript checks, a production build, and Compose validation."),
            docsHref: '/docs/pages/testing.html',
            docsLabel: tr("Read the testing guide"),
        },
    ];
    const activeTopic = activeTopicIndex === null ? null : topics[activeTopicIndex];

    return (
        <Stack spacing={2} sx={{ mt: 2.5 }}>
            {topics.map((topic, index) => (
                <Paper
                    key={topic.docsHref}
                    component="button"
                    type="button"
                    elevation={1}
                    onClick={() => setActiveTopicIndex(index)}
                    aria-haspopup="dialog"
                    sx={{
                        width: '100%',
                        p: 2,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'text.primary',
                        border: '1px solid',
                        borderColor: 'divider',
                        '&:hover': { borderColor: 'primary.main', boxShadow: 2 },
                        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
                    }}
                >
                    <Typography component="span" variant="subtitle2" sx={{ display: 'block', fontWeight: 700 }}>
                        {topic.title}
                    </Typography>
                    <Typography component="span" variant="body2" sx={{ display: 'block', color: 'text.secondary' }}>
                        {topic.summary}
                    </Typography>
                </Paper>
            ))}

            {activeTopic && (
                <Dialog open onClose={() => setActiveTopicIndex(null)} aria-labelledby={dialogTitleId} maxWidth="xs" fullWidth>
                    <DialogTitle id={dialogTitleId}>{activeTopic.title}</DialogTitle>
                    <DialogContent dividers>
                        <Typography variant="body2" sx={{ mb: 2 }}>{activeTopic.description}</Typography>
                        <Link href={activeTopic.docsHref} target="_blank" rel="noopener noreferrer">
                            {activeTopic.docsLabel}
                        </Link>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setActiveTopicIndex(null)}>{tr("Got it")}</Button>
                    </DialogActions>
                </Dialog>
            )}
        </Stack>
    );
}
