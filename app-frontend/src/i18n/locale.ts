import { PREF_KEYS } from '@/lib/prefs/keys';
import { readStoredString, writeStoredString } from '@/lib/prefs/storage';

export type DeviceLanguage = 'gr' | 'en';
/** Greek uses the standard BCP 47 language code `el` in Intl and HTML. */
export type AppLocale = 'en' | 'el';
export const DEFAULT_DEVICE_LANGUAGE: DeviceLanguage = 'en';
export const LANGUAGE_CHANGE_EVENT = 'ui-language-change';

let deviceLanguage: DeviceLanguage | undefined;

export function parseDeviceLanguage(value: string | null): DeviceLanguage {
    return value === 'en' || value === 'gr' ? value : DEFAULT_DEVICE_LANGUAGE;
}

export function readDeviceLanguage(): DeviceLanguage {
    return parseDeviceLanguage(readStoredString(PREF_KEYS.uiLanguage));
}

export function applyDeviceLanguage(language: DeviceLanguage): void {
    deviceLanguage = language;
}

export function saveDeviceLanguage(language: DeviceLanguage): void {
    applyDeviceLanguage(language);
    writeStoredString(PREF_KEYS.uiLanguage, language);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

export function getAppLocale(): AppLocale {
    const language = typeof window === 'undefined'
        ? DEFAULT_DEVICE_LANGUAGE
        : deviceLanguage ?? DEFAULT_DEVICE_LANGUAGE;
    return language === 'en' ? 'en' : 'el';
}

export function intlLocale(locale: AppLocale = getAppLocale()): string {
    return locale === 'el' ? 'el-GR' : 'en-GB';
}

export function sortLocale(locale: AppLocale = getAppLocale()): string {
    return locale;
}
