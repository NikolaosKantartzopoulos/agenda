import type { MeContextDto } from '@/contexts/me-types';
import { loadMeContext } from '@/server/loadMeContext';

export async function getMeOnServer(): Promise<MeContextDto | null> {
    return loadMeContext();
}
