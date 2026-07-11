import { describe, test, expect, vi } from 'vitest';

// Mock document if not in jsdom environment (for fallback testing)
if (typeof global.document === 'undefined') {
    global.document = {
        documentElement: {
            lang: 'en',
            dir: 'ltr'
        },
        querySelectorAll: () => []
    };
}

import I18nEngine from '../js/i18n.js';

describe('I18nEngine Translation', () => {
    const engine = new I18nEngine();

    test('translates keys correctly in English', () => {
        expect(engine.translate('nav.dashboard')).toBe('Dashboard');
        expect(engine.translate('risk.low')).toBe('Low');
    });

    test('translates keys correctly in Hindi', () => {
        engine.setLanguage('hi');
        expect(engine.translate('nav.dashboard')).toBe('डैशबोर्ड');
        expect(engine.translate('risk.low')).toBe('कम');
    });

    test('falls back to English for missing translations', () => {
        engine.setLanguage('hi');
        expect(engine.translate('profile.save')).toBe('Save Profile'); // missing in hi phrase bank, falls back to en
    });

    test('detects RTL correct for Arabic', () => {
        engine.setLanguage('ar');
        expect(engine.isRTL()).toBe(true);
        expect(engine.getTextDirection()).toBe('rtl');
        expect(document.documentElement.dir).toBe('rtl');
    });

    test('detects LTR correct for English', () => {
        engine.setLanguage('en');
        expect(engine.isRTL()).toBe(false);
        expect(engine.getTextDirection()).toBe('ltr');
        expect(document.documentElement.dir).toBe('ltr');
    });
});
