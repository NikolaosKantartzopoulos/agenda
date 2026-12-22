import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

const TREASURY_VIEW_MODES = ['DATES', 'YEARLY_AVERAGES'] as const;

export default function useTreasuryViewMode() {
    return useStoredEnumPreference(PREF_KEYS.financesTreasuryViewMode, 'DATES', TREASURY_VIEW_MODES);
}
