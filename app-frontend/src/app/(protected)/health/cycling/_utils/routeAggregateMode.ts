import { translate as tr } from '@/i18n/translate';
import type { RouteAggregateMode } from '../../_utils/routeAggregateMode';
import type { NumericSpan } from './routeStats';

export type { RouteAggregateMode } from '../../_utils/routeAggregateMode';

export function spanCenter(span: NumericSpan, mode: RouteAggregateMode): number | null {
    return mode === 'median' ? span.median : span.avg;
}

function centerSuffix(mode: RouteAggregateMode): string {
    return mode === 'median' ? 'med' : 'avg';
}

export function perRideSectionTitle(mode: RouteAggregateMode): string {
    return tr("Per ride (min · {0} · max)", [centerSuffix(mode)]);
}
