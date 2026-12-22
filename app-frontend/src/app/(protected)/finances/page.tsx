'use client';

import { translate as tr } from '@/i18n/translate';
import Link from 'next/link';
import {
    Box,
    Button,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Paper,
    Typography,
} from '@mui/material';

import { useMeContext } from '@/contexts/me-context';
import FinancesDomainModelLink from '@/app/(protected)/finances/_components/FinancesDomainModelLink';
import { financesDashboardSections, MONTHLY_WIZARD_HREF } from './_data/dashboardSections';
import DemoGuideBadge from '@/components/demo/DemoGuideBadge';
import { useDemoFinancesTour } from '@/contexts/demo-finances-tour-context';

export default function FinancesDashboardPage() {
    const { activeTeamId } = useMeContext();
    const { showMonthlyWizardGuide } = useDemoFinancesTour();

    return (
        <Box sx={{ px: { xs: 0, md: 3 }, py: { xs: 0, md: 3 }, width: '100%' }}>
            <Typography
                component="h1"
                variant="body1"
                gutterBottom
                sx={{
                    fontWeight: 700,
                    px: { xs: 1.5, md: 0 },
                    pt: { xs: 1.5, md: 0 }
                }}>

                {tr("Finances")}
            </Typography>
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    mb: 3,
                    display: { xs: 'none', md: 'block' }
                }}>

                {tr("Budget tools, models, and transactions for your team.")}
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
                    gap: { xs: 1, md: 2 },
                }}
            >
                {financesDashboardSections.map((section) => (
                    <Paper
                        key={section.title}
                        variant="outlined"
                        sx={(theme) => ({
                            p: 0,
                            overflow: 'hidden',
                            [theme.breakpoints.down('md')]: {
                                borderRadius: 0,
                                borderLeft: 'none',
                                borderRight: 'none',
                            },
                        })}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1,
                                px: { xs: 1, md: 2 },
                                pt: { xs: 1, md: 2 },
                                pb: 0.5,
                            }}
                        >
                            <Typography
                                variant="overline"
                                sx={{
                                    color: "text.secondary",
                                    fontSize: { xs: '0.65rem', md: 'inherit' },
                                    lineHeight: { xs: 1.2, md: 'inherit' },
                                }}
                            >
                                {section.title}
                            </Typography>
                            {section.title === tr("Models") ? (
                                <FinancesDomainModelLink />
                            ) : null}
                        </Box>
                        <List dense disablePadding>
                            {section.links.map((link) => {
                                const twelveMonthHref = link.twelveMonthHref?.(link.href, activeTeamId);
                                const { iconColor } = link;
                                return (
                                    <ListItem key={link.href} disablePadding>
                                        <ListItemButton
                                            component={Link}
                                            href={link.href}
                                            sx={{
                                                py: { xs: 0.75, md: 1 },
                                                px: { xs: 1, md: 2 },
                                                minWidth: 0,
                                            }}
                                        >
                                            <ListItemIcon sx={(theme) => ({
                                                minWidth: { xs: 28, md: 36 },
                                                ...(iconColor && {
                                                    color: iconColor.light,
                                                    ...theme.applyStyles('dark', { color: iconColor.dark }),
                                                }),
                                            })}>
                                                {link.icon}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={link.label}
                                                slotProps={{
                                                    primary: {
                                                        sx: {
                                                            lineHeight: { xs: 1.25, md: 1.5 },
                                                            overflowWrap: 'anywhere',
                                                        },
                                                    }
                                                }}
                                            />
                                            {showMonthlyWizardGuide && link.href === MONTHLY_WIZARD_HREF && (
                                                <Box sx={{ position: 'relative', width: 17, ml: 0.5, flexShrink: 0 }}>
                                                    <DemoGuideBadge compact sx={{ top: -8.5, right: 0 }} />
                                                </Box>
                                            )}
                                        </ListItemButton>
                                        {twelveMonthHref && (
                                            <Button
                                                component={Link}
                                                href={twelveMonthHref}
                                                size="small"
                                                variant="outlined"
                                                aria-label={`${link.label} · ${tr("12m")}`}
                                                sx={{ minWidth: 0, px: 0.75, mr: { xs: 0.75, md: 2 }, flexShrink: 0, textTransform: 'none' }}
                                            >
                                                {tr("12m")}
                                            </Button>
                                        )}
                                    </ListItem>
                                );
                            })}
                        </List>
                    </Paper>
                ))}
            </Box>
        </Box>
    );
}
