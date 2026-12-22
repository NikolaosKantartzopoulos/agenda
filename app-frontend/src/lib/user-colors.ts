import type { MeContextDto } from '@/contexts/me-context';

export function getUserColors(me?: MeContextDto | null) {
    const primary  = me?.currentUser?.primaryColorHex;
    const secondary = me?.currentUser?.secondaryColorHex;

    return {
        primary:  typeof primary === 'string'  && primary  ? primary  : 'var(--color-primary)',
        secondary: typeof secondary === 'string' && secondary ? secondary : '#ffffff',
    };
}
