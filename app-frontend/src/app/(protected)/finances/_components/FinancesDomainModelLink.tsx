'use client';

import SchemaOutlinedIcon from '@mui/icons-material/SchemaOutlined';
import { Button } from '@mui/material';
import Link from 'next/link';
import { translate as tr } from '@/i18n/translate';

export default function FinancesDomainModelLink() {
    return (
        <Button
            component={Link}
            href="/finances/domain-model"
            startIcon={<SchemaOutlinedIcon />}
            size="small"
            sx={{ display: { xs: 'none', md: 'inline-flex' }, flexShrink: 0 }}
        >
            {tr("Domain model")}
        </Button>
    );
}
