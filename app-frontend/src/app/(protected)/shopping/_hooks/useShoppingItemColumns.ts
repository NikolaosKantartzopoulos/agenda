import { chipClasses } from '@mui/material/Chip';
import { useLayoutEffect, useRef } from 'react';

export type ShoppingItemLayout = 'wrap' | 'columns';

export const shoppingItemColumnsSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(var(--shopping-column-width, 100%), 1fr))',
    minWidth: 0,
    overflowX: 'auto',
    [`& > .${chipClasses.root}`]: {
        width: '100%',
        justifyContent: 'var(--shopping-grid-item-alignment, flex-start)',
        [`& > .${chipClasses.label}`]: {
            width: 'max-content',
            flexShrink: 0,
        },
    },
} as const;

export function useShoppingItemColumns(layout: ShoppingItemLayout, items: readonly unknown[]) {
    const ref = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const group = ref.current;
        if (layout !== 'columns' || !group || items.length === 0) return;

        const labels = group.querySelectorAll<HTMLElement>(`.${chipClasses.root} > .${chipClasses.label}`);
        const measure = () => {
            // Measure intrinsic labels since the chips stretch to their assigned columns.
            let width = 0;
            for (const label of labels) {
                if (!label.parentElement) continue;
                const chipStyle = getComputedStyle(label.parentElement);
                const borders = parseFloat(chipStyle.borderLeftWidth) + parseFloat(chipStyle.borderRightWidth);
                width = Math.max(width, label.getBoundingClientRect().width + borders);
            }
            group.style.setProperty('--shopping-column-width', `${Math.ceil(width)}px`);
        };

        measure();
        const observer = new ResizeObserver(measure);
        for (const label of labels) {
            observer.observe(label, { box: 'border-box' });
        }
        return () => {
            observer.disconnect();
            group.style.removeProperty('--shopping-column-width');
        };
    }, [layout, items]);

    return ref;
}
