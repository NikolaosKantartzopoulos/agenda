'use client';

import DemoGuideAnchor from '@/components/demo/DemoGuideAnchor';
import { Button, type ButtonProps } from '@mui/material';

type DemoGuideQuickRangeButtonProps = ButtonProps & {
    showGuide: boolean;
    months: number;
    onQuickPick: (months: number) => void;
};

export default function DemoGuideQuickRangeButton({
    showGuide,
    months,
    onQuickPick,
    children,
    ...buttonProps
}: DemoGuideQuickRangeButtonProps) {
    return (
        <DemoGuideAnchor show={showGuide}>
            <Button
                size="small"
                variant="outlined"
                onClick={() => onQuickPick(months)}
                {...buttonProps}
            >
                {children}
            </Button>
        </DemoGuideAnchor>
    );
}
