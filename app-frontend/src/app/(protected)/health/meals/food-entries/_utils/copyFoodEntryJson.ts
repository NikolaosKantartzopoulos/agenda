import { translate as tr } from '@/i18n/translate';
import toast from 'react-hot-toast';

import type { FoodEntryDto } from '../../../_types/health-types';
import { copyTextToClipboard } from './foodEntryImport';

export async function copyFoodEntryJson(entry: FoodEntryDto) {
    if (await copyTextToClipboard(JSON.stringify(entry, null, 2))) {
        toast.success(tr("Copied JSON for {0}", [entry.title]));
    } else {
        toast.error(tr("Could not copy JSON"));
    }
}
