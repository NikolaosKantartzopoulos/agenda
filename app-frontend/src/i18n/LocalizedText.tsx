'use client';

import { useI18n } from './I18nProvider';
import { translate } from './translate';

/** Lets server-rendered layouts display device-local interface text. */
export default function LocalizedText({ text }: { text: string }) {
    const { locale } = useI18n();
    return translate(text, [], locale);
}
