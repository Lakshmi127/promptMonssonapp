/**
 * MonsoonGuard AI - Internationalization Engine
 * Handles multilingual support using Gemini API for translation
 * Includes phrase banks for common UI elements
 */

class I18nEngine {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = this.getPhraseBanks();
        this.fallbackLanguage = 'en';
    }
    
    /**
     * Get phrase banks for common UI elements
     */
    getPhraseBanks() {
        return {
            en: {
                // Navigation
                'nav.dashboard': 'Dashboard',
                'nav.weather': 'Weather',
                'nav.planner': 'AI Planner',
                'nav.checklists': 'Checklists',
                'nav.travel': 'Travel',
                'nav.alerts': 'Alerts',
                'nav.community': 'Community',
                
                // Dashboard
                'dashboard.title': 'Monsoon Preparedness Dashboard',
                'dashboard.subtitle': 'Real-time weather monitoring and personalized guidance',
                'location.title': 'Your Location',
                'location.detecting': 'Detecting location...',
                'weather.current': 'Current Conditions',
                'weather.loading': 'Loading...',
                'risk.title': 'Monsoon Risk Level',
                'risk.loading': 'Loading weather data...',
                'actions.title': 'Quick Actions',
                'actions.generate': 'Generate Plan',
                'actions.checklist': 'Checklist',
                'actions.travel': 'Travel Advisory',
                'actions.alerts': 'Alerts',
                'forecast.title': '7-Day Forecast',
                
                // Risk Levels
                'risk.low': 'Low',
                'risk.low.desc': 'Conditions are normal. Monitor for changes.',
                'risk.moderate': 'Moderate',
                'risk.moderate.desc': 'Exercise caution and stay updated on weather.',
                'risk.high': 'High',
                'risk.high.desc': 'Dangerous conditions. Avoid unnecessary travel.',
                'risk.extreme': 'Extreme',
                'risk.extreme.desc': 'Severe monsoon conditions. Take immediate precautions.',
                
                // Weather
                'weather.title': 'Weather Center',
                'weather.subtitle': 'Detailed monsoon indicators and forecasts',
                'humidity': 'Humidity',
                'wind': 'Wind Speed',
                'precipitation': 'Precipitation',
                'pressure': 'Pressure',
                
                // Planner
                'planner.title': 'AI Preparedness Planner',
                'planner.subtitle': 'Generate personalized monsoon preparedness plans',
                'planner.placeholder': 'Ask about preparedness or request a plan...',
                'planner.send': 'Send',
                'plan.before': 'Before Monsoon',
                'plan.during': 'During Monsoon',
                'plan.after': 'After Monsoon',
                'plan.download': 'Download PDF',
                
                // Checklists
                'checklists.title': 'Emergency Checklists',
                'checklists.subtitle': 'Interactive checklists tailored to your profile',
                'checklist.food': 'Food & Water',
                'checklist.medical': 'Medical Supplies',
                'checklist.documents': 'Documents',
                'checklist.shelter': 'Shelter & Safety',
                'checklist.communication': 'Communication',
                'checklist.emergency': 'Emergency Kit',
                
                // Travel
                'travel.title': 'Travel Advisor',
                'travel.subtitle': 'AI-powered travel safety analysis',
                'travel.origin': 'Origin',
                'travel.destination': 'Destination',
                'travel.date': 'Travel Date',
                'travel.mode': 'Transport Mode',
                'travel.analyze': 'Analyze Route Safety',
                'travel.road': 'Road',
                'travel.air': 'Air',
                'travel.rail': 'Rail',
                'travel.sea': 'Sea',
                
                // Alerts
                'alerts.title': 'Alert Center',
                'alerts.subtitle': 'Real-time weather alerts and notifications',
                'alerts.settings': 'Notification Settings',
                'alerts.push': 'Push Notifications',
                'alerts.push.desc': 'Receive browser push notifications for severe weather',
                'alerts.severe': 'Severe Weather Only',
                'alerts.severe.desc': 'Only notify for high and extreme risk levels',
                'alerts.daily': 'Daily Forecast',
                'alerts.daily.desc': 'Receive daily weather summary',
                'alerts.active': 'Active Alerts',
                'alerts.no': 'No active alerts for your location',
                'alerts.history': 'Alert History',
                
                // Community
                'community.title': 'Community Hub',
                'community.subtitle': 'Local shelters, emergency contacts, and resources',
                'shelters.title': 'Nearby Shelters',
                'shelters.find': 'Find Near Me',
                'contacts.title': 'Emergency Contacts',
                'resources.title': 'Community Resources',
                
                // Profile
                'profile.title': 'Profile Setup',
                'profile.name': 'Full Name',
                'profile.family': 'Family Size',
                'profile.special': 'Family Members with Special Needs',
                'profile.elderly': 'Elderly (65+)',
                'profile.disabled': 'Disabled',
                'profile.children': 'Children (under 5)',
                'profile.pregnant': 'Pregnant',
                'profile.pets': 'Pets',
                'profile.housing': 'Housing Type',
                'profile.apartment': 'Apartment',
                'profile.house': 'House',
                'profile.temporary': 'Temporary/Shelter',
                'profile.other': 'Other',
                'profile.medical': 'Medical Conditions',
                'profile.medical.placeholder': 'List any medical conditions or medications...',
                'profile.apikey': 'Gemini API Key (Optional)',
                'profile.apikey.placeholder': 'Enter your Gemini API key for AI features',
                'profile.apikey.note': 'Leave blank to use demo mode with simulated responses',
                'profile.language': 'Preferred Language',
                'profile.save': 'Save Profile',
                'profile.budget': 'Preparedness Budget',
                'profile.budget.low': 'Low (Essential supplies only)',
                'profile.budget.medium': 'Medium (Standard preparedness kit)',
                'profile.budget.high': 'High (Comprehensive backup systems & supplies)',
                
                // Common
                'common.skip_link': 'Skip to Main Content',
                'common.loading': 'Loading...',
                'common.error': 'Error',
                'common.success': 'Success',
                'common.cancel': 'Cancel',
                'common.save': 'Save',
                'common.delete': 'Delete',
                'common.edit': 'Edit',
                'common.close': 'Close',
                'common.search': 'Search',
                'common.filter': 'Filter',
                'common.sort': 'Sort',
                'common.refresh': 'Refresh',
                'common.settings': 'Settings',
                'common.help': 'Help',
                'common.about': 'About'
            },
            
            hi: {
                'nav.dashboard': 'डैशबोर्ड',
                'nav.weather': 'मौसम',
                'nav.planner': 'AI प्लानर',
                'nav.checklists': 'चेकलिस्ट',
                'nav.travel': 'यात्रा',
                'nav.alerts': 'अलर्ट',
                'nav.community': 'समुदाय',
                'dashboard.title': 'मॉनसून तैयारी डैशबोर्ड',
                'dashboard.subtitle': 'रियल-टाइम मौसम निगरानी और व्यक्तिगत मार्गदर्शन',
                'location.title': 'आपका स्थान',
                'location.detecting': 'स्थान का पता लगा रहा है...',
                'weather.current': 'वर्तमान स्थिति',
                'weather.loading': 'लोड हो रहा है...',
                'risk.title': 'मॉनसून जोखिम स्तर',
                'risk.loading': 'मौसम डेटा लोड हो रहा है...',
                'actions.title': 'त्वरित कार्य',
                'actions.generate': 'योजना बनाएं',
                'actions.checklist': 'चेकलिस्ट',
                'actions.travel': 'यात्रा सलाह',
                'actions.alerts': 'अलर्ट',
                'forecast.title': '7-दिन का पूर्वानुमान',
                'risk.low': 'कम',
                'risk.low.desc': 'स्थितियां सामान्य हैं। बदलाव के लिए निगरानी करें।',
                'risk.moderate': 'मध्यम',
                'risk.moderate.desc': 'सावधानी बरतें और मौसम पर अपडेट रहें।',
                'risk.high': 'उच्च',
                'risk.high.desc': 'खतरनाक स्थितियां। अनावश्यक यात्रा से बचें।',
                'risk.extreme': 'चरम',
                'risk.extreme.desc': 'गंभीर मॉनसून स्थितियां। तुरंत सावधानी बरतें।'
            },
            
            bn: {
                'nav.dashboard': 'ড্যাশবোর্ড',
                'nav.weather': 'আবহাওয়া',
                'nav.planner': 'AI প্ল্যানার',
                'nav.checklists': 'চেকলিস্ট',
                'nav.travel': 'ভ্রমণ',
                'nav.alerts': 'সতর্কতা',
                'nav.community': 'সম্প্রদায়',
                'dashboard.title': 'মৌসুমি প্রস্তুতি ড্যাশবোর্ড',
                'dashboard.subtitle': 'রিয়েল-টাইম আবহাওয়া নিরীক্ষণ এবং ব্যক্তিগত নির্দেশনা',
                'location.title': 'আপনার অবস্থান',
                'location.detecting': 'অবস্থান সনাক্ত করা হচ্ছে...',
                'weather.current': 'বর্তমান অবস্থা',
                'weather.loading': 'লোড হচ্ছে...',
                'risk.title': 'মৌসুমি ঝুঁকি স্তর',
                'risk.loading': 'আবহাওয়া ডেটা লোড হচ্ছে...',
                'actions.title': 'দ্রুত কর্ম',
                'actions.generate': 'পরিকল্পনা তৈরি করুন',
                'actions.checklist': 'চেকলিস্ট',
                'actions.travel': 'ভ্রমণ পরামর্শ',
                'actions.alerts': 'সতর্কতা',
                'forecast.title': '7-দিনের পূর্বাভাস',
                'risk.low': 'নিম্ন',
                'risk.low.desc': 'অবস্থা স্বাভাবিক। পরিবর্তনের জন্য নজর রাখুন।',
                'risk.moderate': 'মাঝারি',
                'risk.moderate.desc': 'সতর্ক থাকুন এবং আবহাওয়া আপডেট রাখুন।',
                'risk.high': 'উচ্চ',
                'risk.high.desc': 'বিপজ্জনক অবস্থা। অপ্রয়োজনীয় ভ্রমণ এড়িয়ে চলুন।',
                'risk.extreme': 'চরম',
                'risk.extreme.desc': 'গুরুতর মৌসুমি অবস্থা। তাৎক্ষণিক সতর্কতা নিন।'
            },
            
            es: {
                'nav.dashboard': 'Panel',
                'nav.weather': 'Clima',
                'nav.planner': 'Planificador IA',
                'nav.checklists': 'Listas',
                'nav.travel': 'Viajes',
                'nav.alerts': 'Alertas',
                'nav.community': 'Comunidad',
                'dashboard.title': 'Panel de Preparación Monzón',
                'dashboard.subtitle': 'Monitoreo climático en tiempo real y orientación personalizada',
                'location.title': 'Tu Ubicación',
                'location.detecting': 'Detectando ubicación...',
                'weather.current': 'Condiciones Actuales',
                'weather.loading': 'Cargando...',
                'risk.title': 'Nivel de Riesgo Monzón',
                'risk.loading': 'Cargando datos climáticos...',
                'actions.title': 'Acciones Rápidas',
                'actions.generate': 'Generar Plan',
                'actions.checklist': 'Lista',
                'actions.travel': 'Asesoría Viajes',
                'actions.alerts': 'Alertas',
                'forecast.title': 'Pronóstico 7 Días',
                'risk.low': 'Bajo',
                'risk.low.desc': 'Condiciones normales. Monitorear cambios.',
                'risk.moderate': 'Moderado',
                'risk.moderate.desc': 'Ejercer precaución y mantenerse actualizado.',
                'risk.high': 'Alto',
                'risk.high.desc': 'Condiciones peligrosas. Evitar viajes innecesarios.',
                'risk.extreme': 'Extremo',
                'risk.extreme.desc': 'Condiciones severas. Tomar precauciones inmediatas.'
            },
            
            pt: {
                'nav.dashboard': 'Painel',
                'nav.weather': 'Clima',
                'nav.planner': 'Planejador IA',
                'nav.checklists': 'Listas',
                'nav.travel': 'Viagens',
                'nav.alerts': 'Alertas',
                'nav.community': 'Comunidade',
                'dashboard.title': 'Painel de Preparação Monção',
                'dashboard.subtitle': 'Monitoramento climático em tempo real e orientação personalizada',
                'location.title': 'Sua Localização',
                'location.detecting': 'Detectando localização...',
                'weather.current': 'Condições Atuais',
                'weather.loading': 'Carregando...',
                'risk.title': 'Nível de Risco Monção',
                'risk.loading': 'Carregando dados climáticos...',
                'actions.title': 'Ações Rápidas',
                'actions.generate': 'Gerar Plano',
                'actions.checklist': 'Lista',
                'actions.travel': 'Assessoria Viagens',
                'actions.alerts': 'Alertas',
                'forecast.title': 'Previsão 7 Dias',
                'risk.low': 'Baixo',
                'risk.low.desc': 'Condições normais. Monitorar mudanças.',
                'risk.moderate': 'Moderado',
                'risk.moderate.desc': 'Exercer cautela e manter-se atualizado.',
                'risk.high': 'Alto',
                'risk.high.desc': 'Condições perigosas. Evitar viagens desnecessárias.',
                'risk.extreme': 'Extremo',
                'risk.extreme.desc': 'Condições severas. Tomar precauções imediatas.'
            },
            
            ja: {
                'nav.dashboard': 'ダッシュボード',
                'nav.weather': '天気',
                'nav.planner': 'AIプランナー',
                'nav.checklists': 'チェックリスト',
                'nav.travel': '旅行',
                'nav.alerts': 'アラート',
                'nav.community': 'コミュニティ',
                'dashboard.title': 'モンスーン準備ダッシュボード',
                'dashboard.subtitle': 'リアルタイム気象監視とパーソナライズされたガイダンス',
                'location.title': '現在地',
                'location.detecting': '位置を検出中...',
                'weather.current': '現在の状況',
                'weather.loading': '読み込み中...',
                'risk.title': 'モンスーンリスクレベル',
                'risk.loading': '気象データを読み込み中...',
                'actions.title': 'クイックアクション',
                'actions.generate': '計画を生成',
                'actions.checklist': 'チェックリスト',
                'actions.travel': '旅行アドバイス',
                'actions.alerts': 'アラート',
                'forecast.title': '7日予報',
                'risk.low': '低',
                'risk.low.desc': '状態は正常。変化を監視。',
                'risk.moderate': '中',
                'risk.moderate.desc': '注意を払い、天気を確認。',
                'risk.high': '高',
                'risk.high.desc': '危険な状態。不要な旅行を避ける。',
                'risk.extreme': '極',
                'risk.extreme.desc': '深刻な状態。即座の対策が必要。'
            },
            
            zh: {
                'nav.dashboard': '仪表板',
                'nav.weather': '天气',
                'nav.planner': 'AI规划器',
                'nav.checklists': '清单',
                'nav.travel': '旅行',
                'nav.alerts': '警报',
                'nav.community': '社区',
                'dashboard.title': '季风准备仪表板',
                'dashboard.subtitle': '实时天气监控和个性化指导',
                'location.title': '您的位置',
                'location.detecting': '检测位置中...',
                'weather.current': '当前状况',
                'weather.loading': '加载中...',
                'risk.title': '季风风险等级',
                'risk.loading': '加载天气数据中...',
                'actions.title': '快速操作',
                'actions.generate': '生成计划',
                'actions.checklist': '清单',
                'actions.travel': '旅行建议',
                'actions.alerts': '警报',
                'forecast.title': '7天预报',
                'risk.low': '低',
                'risk.low.desc': '状况正常。监控变化。',
                'risk.moderate': '中',
                'risk.moderate.desc': '保持谨慎，关注天气更新。',
                'risk.high': '高',
                'risk.high.desc': '危险状况。避免不必要的旅行。',
                'risk.extreme': '极高',
                'risk.extreme.desc': '严重季风状况。立即采取预防措施。'
            },
            
            ar: {
                'nav.dashboard': 'لوحة التحكم',
                'nav.weather': 'الطقس',
                'nav.planner': 'مخطط الذكاء الاصطناعي',
                'nav.checklists': 'قوائم التحقق',
                'nav.travel': 'السفر',
                'nav.alerts': 'التنبيهات',
                'nav.community': 'المجتمع',
                'dashboard.title': 'لوحة تحكم الاستعداد لموسم الرياح',
                'dashboard.subtitle': 'مراقبة الطقس في الوقت الفعلي وإرشادات مخصصة',
                'location.title': 'موقعك',
                'location.detecting': 'جاري تحديد الموقع...',
                'weather.current': 'الظروف الحالية',
                'weather.loading': 'جاري التحميل...',
                'risk.title': 'مستوى خطر موسم الرياح',
                'risk.loading': 'جاري تحميل بيانات الطقس...',
                'actions.title': 'إجراءات سريعة',
                'actions.generate': 'إنشاء خطة',
                'actions.checklist': 'قائمة التحقق',
                'actions.travel': 'مشورة السفر',
                'actions.alerts': 'التنبيهات',
                'forecast.title': 'توقعات 7 أيام',
                'risk.low': 'منخفض',
                'risk.low.desc': 'الظروف طبيعية. راقب التغييرات.',
                'risk.moderate': 'متوسط',
                'risk.moderate.desc': 'توخ الحذر وابق على اطلاع بالطقس.',
                'risk.high': 'عالي',
                'risk.high.desc': 'ظروف خطيرة. تجنب السفر غير الضروري.',
                'risk.extreme': 'شديد',
                'risk.extreme.desc': 'ظروف موسم رياح شديدة. اتخذ احتياطات فورية.'
            }
        };
    }
    
    /**
     * Set current language
     */
    setLanguage(language) {
        if (this.translations[language]) {
            this.currentLanguage = language;
            this.updateDocumentLanguage();
            this.translateUI();
        } else {
            console.warn(`Language ${language} not supported, falling back to ${this.fallbackLanguage}`);
            this.currentLanguage = this.fallbackLanguage;
        }
    }
    
    /**
     * Get current language
     */
    getLanguage() {
        return this.currentLanguage;
    }
    
    /**
     * Get supported languages
     */
    getSupportedLanguages() {
        return Object.keys(this.translations).map(code => ({
            code,
            name: this.getLanguageName(code)
        }));
    }
    
    /**
     * Get language name from code
     */
    getLanguageName(code) {
        const names = {
            en: 'English',
            hi: 'हिन्दी (Hindi)',
            bn: 'বাংলা (Bengali)',
            es: 'Español (Spanish)',
            pt: 'Português (Portuguese)',
            ja: '日本語 (Japanese)',
            zh: '中文 (Chinese)',
            ar: 'العربية (Arabic)'
        };
        return names[code] || code;
    }
    
    /**
     * Translate a key
     */
    translate(key, fallback = null) {
        const langData = this.translations[this.currentLanguage];
        
        if (langData && langData[key]) {
            return langData[key];
        }
        
        // Try fallback language
        const fallbackData = this.translations[this.fallbackLanguage];
        if (fallbackData && fallbackData[key]) {
            return fallbackData[key];
        }
        
        // Return provided fallback or the key itself
        return fallback || key;
    }
    
    /**
     * Translate text using AI (for dynamic content)
     */
    async translateText(text, targetLanguage, apiKey = null) {
        if (targetLanguage === this.currentLanguage) {
            return text;
        }
        
        if (!apiKey) {
            // Return original text with note in demo mode
            return `${text} [Translation to ${this.getLanguageName(targetLanguage)} requires API key]`;
        }
        
        try {
            const { AIEngine } = await import('./ai-engine.js');
            const aiEngine = new AIEngine(apiKey);
            return await aiEngine.translate(text, targetLanguage);
        } catch (error) {
            console.error('Translation error:', error);
            return text;
        }
    }
    
    /**
     * Update document language attribute
     */
    updateDocumentLanguage() {
        document.documentElement.lang = this.currentLanguage;
        
        // Update text direction for RTL languages
        if (this.currentLanguage === 'ar') {
            document.documentElement.dir = 'rtl';
        } else {
            document.documentElement.dir = 'ltr';
        }
    }
    
    /**
     * Translate all UI elements with data-i18n attribute
     */
    translateUI() {
        const elements = document.querySelectorAll('[data-i18n]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.translate(key);
            
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });
    }
    
    /**
     * Detect browser language
     */
    detectBrowserLanguage() {
        const browserLang = navigator.language || navigator.userLanguage;
        const langCode = browserLang.split('-')[0];
        
        if (this.translations[langCode]) {
            return langCode;
        }
        
        return this.fallbackLanguage;
    }
    
    /**
     * Auto-detect and set language
     */
    autoDetectLanguage() {
        const detected = this.detectBrowserLanguage();
        this.setLanguage(detected);
        return detected;
    }
    
    /**
     * Format number according to locale
     */
    formatNumber(number, options = {}) {
        try {
            return new Intl.NumberFormat(this.currentLanguage, options).format(number);
        } catch (error) {
            return number.toString();
        }
    }
    
    /**
     * Format date according to locale
     */
    formatDate(date, options = {}) {
        try {
            return new Intl.DateTimeFormat(this.currentLanguage, options).format(date);
        } catch (error) {
            return date.toString();
        }
    }
    
    /**
     * Format time according to locale
     */
    formatTime(date, options = {}) {
        try {
            return new Intl.DateTimeFormat(this.currentLanguage, {
                ...options,
                hour: 'numeric',
                minute: 'numeric'
            }).format(date);
        } catch (error) {
            return date.toString();
        }
    }
    
    /**
     * Get text direction for current language
     */
    getTextDirection() {
        return this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
    }
    
    /**
     * Check if current language is RTL
     */
    isRTL() {
        return this.getTextDirection() === 'rtl';
    }
}

export default I18nEngine;
