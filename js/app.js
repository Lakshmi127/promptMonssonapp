/**
 * MonsoonGuard AI - Main Application Controller
 * Handles routing, initialization, and coordination of all modules
 */

function sanitizeHTML(html) {
    if (!html) return '';
    try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const forbiddenTags = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'button', 'input', 'textarea', 'select', 'option'];
        const allElements = doc.body.querySelectorAll('*');
        allElements.forEach(el => {
            if (forbiddenTags.includes(el.tagName.toLowerCase())) {
                el.remove();
                return;
            }
            Array.from(el.attributes).forEach(attr => {
                const attrName = attr.name.toLowerCase();
                const attrValue = attr.value.toLowerCase();
                if (attrName.startsWith('on') || attrValue.startsWith('javascript:')) {
                    el.removeAttribute(attr.name);
                }
            });
        });
        return doc.body.innerHTML;
    } catch (e) {
        console.error('HTML sanitization failed:', e);
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    }
}

class MonsoonGuardApp {
    constructor() {
        this.currentView = 'dashboard';
        this.userProfile = null;
        this.weatherData = null;
        this.locationData = null;
        this.isDemoMode = true;
        
        this.init();
    }
    
    async init() {
        console.log('MonsoonGuard AI initializing...');
        
        // Load user profile from storage
        await this.loadUserProfile();
        
        // Initialize router
        this.initRouter();
        
        // Initialize event listeners
        this.initEventListeners();
        
        // Initialize modules
        await this.initializeModules();
        
        // Get location and weather
        await this.initializeLocationAndWeather();
        
        // Ensure all SVGs are hidden from screen readers to improve accessibility
        document.querySelectorAll('svg').forEach(svg => {
            svg.setAttribute('aria-hidden', 'true');
        });
        
        // Observe dynamic mutations to hide newly added SVGs as well
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        if (node.tagName.toLowerCase() === 'svg') {
                            node.setAttribute('aria-hidden', 'true');
                        }
                        node.querySelectorAll('svg').forEach(svg => {
                            svg.setAttribute('aria-hidden', 'true');
                        });
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
        
        console.log('MonsoonGuard AI initialized successfully');
    }
    
    async loadUserProfile() {
        try {
            const StorageManager = (await import('./storage.js')).default;
            const storage = new StorageManager();
            this.userProfile = await storage.getProfile();
            
            if (!this.userProfile) {
                // Show profile modal for first-time users
                this.showProfileModal();
            } else {
                this.isDemoMode = !this.userProfile.apiKey;
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
            this.isDemoMode = true;
        }
    }
    
    initRouter() {
        // Handle navigation buttons
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.navigateTo(view);
            });
        });
        
        // Handle quick action buttons
        const actionButtons = document.querySelectorAll('.action-btn');
        actionButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleQuickAction(action);
            });
        });
        
        // Handle browser back/forward
        window.addEventListener('popstate', (event) => {
            if (event.state && event.state.view) {
                this.navigateTo(event.state.view, false);
            }
        });
    }
    
    initEventListeners() {
        // Profile button
        const profileBtn = document.getElementById('profile-btn');
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.showProfileModal());
        }
        
        // Language toggle
        const langToggle = document.getElementById('lang-toggle');
        if (langToggle) {
            langToggle.addEventListener('click', () => this.toggleLanguage());
        }
        
        // Refresh location
        const refreshLocation = document.getElementById('refresh-location');
        if (refreshLocation) {
            refreshLocation.addEventListener('click', () => this.refreshLocation());
        }
        
        // AI Assistant button
        const aiAssistant = document.getElementById('ai-assistant');
        if (aiAssistant) {
            aiAssistant.addEventListener('click', () => this.showAIModal());
        }
        
        // Modal close buttons
        const closeButtons = document.querySelectorAll('.close-btn');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });
        
        // Profile form submission
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.handleProfileSubmit(e));
        }
        
        // Close modals on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModals();
                }
            });
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
    }
    
    async initializeModules() {
        // Modules will be initialized lazily as needed
        console.log('Modules ready for initialization');
    }
    
    async initializeLocationAndWeather() {
        try {
            const GeolocationService = (await import('./geolocation.js')).default;
            const geoService = new GeolocationService();
            
            this.locationData = await geoService.getCurrentLocation();
            
            if (this.locationData) {
                this.updateLocationDisplay(this.locationData);
                
                // Fetch weather data
                const WeatherService = (await import('./weather.js')).default;
                const weatherService = new WeatherService();
                this.weatherData = await weatherService.getWeather(
                    this.locationData.latitude,
                    this.locationData.longitude
                );
                
                if (this.weatherData) {
                    this.updateWeatherDisplay(this.weatherData);
                    this.updateRiskLevel(this.weatherData);
                    this.updateForecast(this.weatherData.daily);
                }
            }
        } catch (error) {
            console.error('Error initializing location and weather:', error);
            this.showErrorState();
        }
    }
    
    navigateTo(view, updateHistory = true) {
        // Update navigation state
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.view === view) {
                btn.classList.add('active');
            }
        });
        
        // Update view visibility
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove('active');
        });
        
        const targetView = document.getElementById(`view-${view}`);
        if (targetView) {
            targetView.classList.add('active');
            this.currentView = view;
            
            // Update browser history
            if (updateHistory) {
                history.pushState({ view }, '', `#${view}`);
            }
            
            // View-specific initialization
            this.onViewChange(view);
        }
    }
    
    onViewChange(view) {
        // Initialize view-specific components
        switch (view) {
            case 'weather':
                this.initWeatherView();
                break;
            case 'planner':
                this.initPlannerView();
                break;
            case 'checklists':
                this.initChecklistsView();
                break;
            case 'travel':
                this.initTravelView();
                break;
            case 'alerts':
                this.initAlertsView();
                break;
            case 'community':
                this.initCommunityView();
                break;
        }
    }
    
    async initWeatherView() {
        try {
            const MapService = (await import('./maps.js')).default;
            const mapService = new MapService();
            await mapService.initWeatherMap('weather-map', this.locationData);
        } catch (error) {
            console.error('Error initializing weather map:', error);
        }
    }
    
    initPlannerView() {
        // Planner view initialization
        const plannerInput = document.getElementById('planner-input');
        const plannerSend = document.getElementById('planner-send');
        
        if (plannerInput && plannerSend) {
            plannerSend.addEventListener('click', () => this.sendPlannerMessage());
            plannerInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendPlannerMessage();
                }
            });
        }
        
        // Plan option buttons
        document.querySelectorAll('.plan-option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const planType = btn.dataset.plan;
                this.generatePlan(planType);
            });
        });
        
        // Download PDF
        const downloadPdf = document.getElementById('download-pdf');
        if (downloadPdf) {
            downloadPdf.addEventListener('click', () => this.downloadPDF());
        }
    }
    
    async initChecklistsView() {
        try {
            const ChecklistManager = (await import('./checklist.js')).default;
            const checklistManager = new ChecklistManager();
            await checklistManager.initialize();
        } catch (error) {
            console.error('Error initializing checklists:', error);
        }
    }
    
    initTravelView() {
        const analyzeTravel = document.getElementById('analyze-travel');
        if (analyzeTravel) {
            analyzeTravel.addEventListener('click', () => this.analyzeTravelRoute());
        }
        
        // Set default date to today
        const travelDate = document.getElementById('travel-date');
        if (travelDate) {
            travelDate.valueAsDate = new Date();
        }
    }
    
    async initAlertsView() {
        try {
            const AlertsManager = (await import('./alerts.js')).default;
            const alertsManager = new AlertsManager();
            await alertsManager.initialize();
        } catch (error) {
            console.error('Error initializing alerts:', error);
        }
    }
    
    initCommunityView() {
        const findShelters = document.getElementById('find-shelters');
        if (findShelters) {
            findShelters.addEventListener('click', () => this.findNearbyShelters());
        }
        
        this.loadEmergencyContacts();
    }
    
    handleQuickAction(action) {
        switch (action) {
            case 'generate-plan':
                this.navigateTo('planner');
                break;
            case 'checklist':
                this.navigateTo('checklists');
                break;
            case 'travel-advisory':
                this.navigateTo('travel');
                break;
            case 'alerts':
                this.navigateTo('alerts');
                break;
        }
    }
    
    showProfileModal() {
        const modal = document.getElementById('profile-modal');
        if (modal) {
            modal.classList.add('active');
            
            // Populate form with existing data
            if (this.userProfile) {
                document.getElementById('profile-name').value = this.userProfile.name || '';
                document.getElementById('profile-family-size').value = this.userProfile.familySize || 1;
                document.getElementById('profile-housing').value = this.userProfile.housing || 'apartment';
                document.getElementById('profile-budget').value = this.userProfile.budget || 'medium';
                document.getElementById('profile-medical').value = this.userProfile.medical || '';
                document.getElementById('profile-api-key').value = this.userProfile.apiKey || '';
                document.getElementById('profile-language').value = this.userProfile.language || 'en';
                
                // Set checkboxes
                const specialNeeds = this.userProfile.specialNeeds || [];
                document.querySelectorAll('input[name="special-needs"]').forEach(checkbox => {
                    checkbox.checked = specialNeeds.includes(checkbox.value);
                });
            }
        }
    }
    
    showAIModal() {
        const modal = document.getElementById('ai-modal');
        if (modal) {
            modal.classList.add('active');
            
            // Initialize AI chat
            const aiInput = document.getElementById('ai-input');
            const aiSend = document.getElementById('ai-send');
            const voiceInput = document.getElementById('voice-input');
            
            if (aiInput && aiSend) {
                aiSend.addEventListener('click', () => this.sendAIMessage());
                aiInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.sendAIMessage();
                    }
                });
            }
            
            if (voiceInput) {
                voiceInput.addEventListener('click', () => this.toggleVoiceInput());
            }
        }
    }
    
    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }
    
    async handleProfileSubmit(event) {
        event.preventDefault();
        
        const profile = {
            name: document.getElementById('profile-name').value,
            familySize: parseInt(document.getElementById('profile-family-size').value),
            specialNeeds: Array.from(document.querySelectorAll('input[name="special-needs"]:checked')).map(cb => cb.value),
            housing: document.getElementById('profile-housing').value,
            budget: document.getElementById('profile-budget').value,
            medical: document.getElementById('profile-medical').value,
            apiKey: document.getElementById('profile-api-key').value,
            language: document.getElementById('profile-language').value
        };
        
        try {
            const StorageManager = (await import('./storage.js')).default;
            const storage = new StorageManager();
            await storage.saveProfile(profile);
            
            this.userProfile = profile;
            this.isDemoMode = !profile.apiKey;
            
            this.closeModals();
            
            // Show success message
            this.showNotification('Profile saved successfully!');
            
            // Refresh data with new profile
            await this.initializeLocationAndWeather();
        } catch (error) {
            console.error('Error saving profile:', error);
            this.showNotification('Error saving profile', 'error');
        }
    }
    
    async refreshLocation() {
        const refreshBtn = document.getElementById('refresh-location');
        refreshBtn?.classList.add('animate-spin');
        
        try {
            await this.initializeLocationAndWeather();
            this.showNotification('Location and weather updated!');
        } catch (error) {
            console.error('Error refreshing location:', error);
            this.showNotification('Error refreshing location', 'error');
        } finally {
            refreshBtn?.classList.remove('animate-spin');
        }
    }
    
    updateLocationDisplay(locationData) {
        const locationName = document.getElementById('current-location');
        const locationCoords = document.getElementById('location-coords');
        
        if (locationName) {
            locationName.textContent = locationData.city || 'Unknown Location';
        }
        
        if (locationCoords) {
            locationCoords.textContent = `${locationData.latitude.toFixed(4)}°, ${locationData.longitude.toFixed(4)}°`;
        }
    }
    
    updateWeatherDisplay(weatherData) {
        const currentTemp = document.getElementById('current-temp');
        const weatherCondition = document.getElementById('weather-condition');
        const mainTemp = document.getElementById('main-temp');
        const mainCondition = document.getElementById('main-condition');
        const humidity = document.getElementById('humidity');
        const windSpeed = document.getElementById('wind-speed');
        const precipitation = document.getElementById('precipitation');
        const pressure = document.getElementById('pressure');
        
        const current = weatherData.current;
        
        if (currentTemp) currentTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
        if (weatherCondition) weatherCondition.textContent = this.getWeatherDescription(current.weather_code);
        if (mainTemp) mainTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
        if (mainCondition) mainCondition.textContent = this.getWeatherDescription(current.weather_code);
        if (humidity) humidity.textContent = `${current.relative_humidity_2m}%`;
        if (windSpeed) windSpeed.textContent = `${current.wind_speed_10m} km/h`;
        if (precipitation) precipitation.textContent = `${current.precipitation} mm`;
        if (pressure) pressure.textContent = `${current.surface_pressure} hPa`;
    }
    
    updateRiskLevel(weatherData) {
        const riskBadge = document.getElementById('risk-badge');
        const riskDescription = document.getElementById('risk-description');
        const riskCard = document.getElementById('risk-card');
        
        const current = weatherData.current;
        const riskLevel = this.calculateRiskLevel(current);
        
        if (riskBadge) {
            riskBadge.textContent = riskLevel.level;
            riskBadge.className = 'risk-badge ' + riskLevel.class;
        }
        
        if (riskDescription) {
            riskDescription.textContent = riskLevel.description;
        }
        
        if (riskCard) {
            riskCard.className = 'card risk-card ' + riskLevel.class;
        }
    }
    
    calculateRiskLevel(current) {
        const temp = current.temperature_2m;
        const humidity = current.relative_humidity_2m;
        const wind = current.wind_speed_10m;
        const precip = current.precipitation;
        
        // Simple risk calculation algorithm
        let riskScore = 0;
        
        if (precip > 10) riskScore += 3;
        else if (precip > 5) riskScore += 2;
        else if (precip > 2) riskScore += 1;
        
        if (wind > 30) riskScore += 3;
        else if (wind > 20) riskScore += 2;
        else if (wind > 10) riskScore += 1;
        
        if (humidity > 90) riskScore += 2;
        else if (humidity > 80) riskScore += 1;
        
        if (riskScore >= 6) {
            return {
                level: 'Extreme',
                class: 'extreme',
                description: 'Severe monsoon conditions. Take immediate precautions.'
            };
        } else if (riskScore >= 4) {
            return {
                level: 'High',
                class: 'high',
                description: 'Dangerous conditions. Avoid unnecessary travel.'
            };
        } else if (riskScore >= 2) {
            return {
                level: 'Moderate',
                class: 'moderate',
                description: 'Exercise caution and stay updated on weather.'
            };
        } else {
            return {
                level: 'Low',
                class: 'low',
                description: 'Conditions are normal. Monitor for changes.'
            };
        }
    }
    
    updateForecast(dailyData) {
        const miniForecast = document.getElementById('mini-forecast');
        const fullForecast = document.getElementById('full-forecast');
        
        if (!dailyData) return;
        
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        // Mini forecast (dashboard)
        if (miniForecast) {
            miniForecast.innerHTML = sanitizeHTML(dailyData.time.slice(0, 7).map((date, index) => {
                const d = new Date(date);
                const dayName = days[d.getDay()];
                const temp = Math.round(dailyData.temperature_2m_max[index]);
                const precip = dailyData.precipitation_sum[index];
                
                return `
                    <div class="forecast-item">
                        <span class="forecast-day">${dayName}</span>
                        <svg class="forecast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            ${this.getWeatherIcon(dailyData.weather_code[index])}
                        </svg>
                        <span class="forecast-temp">${temp}°</span>
                        <span class="forecast-precip">${precip}mm</span>
                    </div>
                `;
            }).join(''));
        }
        
        // Full forecast (weather view)
        if (fullForecast) {
            fullForecast.innerHTML = sanitizeHTML(`
                <div class="forecast-row forecast-row-header">
                    <span>Day</span>
                    <span>Condition</span>
                    <span>High/Low</span>
                    <span>Rain</span>
                </div>
                ${dailyData.time.slice(0, 7).map((date, index) => {
                    const d = new Date(date);
                    const dayName = days[d.getDay()];
                    const high = Math.round(dailyData.temperature_2m_max[index]);
                    const low = Math.round(dailyData.temperature_2m_min[index]);
                    const precip = dailyData.precipitation_sum[index];
                    
                    return `
                        <div class="forecast-row">
                            <span class="forecast-day">${dayName}</span>
                            <span>${this.getWeatherDescription(dailyData.weather_code[index])}</span>
                            <span class="forecast-temp">${high}° / ${low}°</span>
                            <span class="forecast-precip">${precip}mm</span>
                        </div>
                    `;
                }).join('')}
            `);
        }
    }
    
    getWeatherDescription(code) {
        const descriptions = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Foggy',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with hail',
            99: 'Thunderstorm with heavy hail'
        };
        return descriptions[code] || 'Unknown';
    }
    
    getWeatherIcon(code) {
        // Simplified weather icons
        if (code >= 95) return '<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/>';
        if (code >= 80) return '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/>';
        if (code >= 61) return '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2"/><path d="M12 19v2"/><path d="M16 19v2"/>';
        if (code >= 45) return '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>';
        if (code >= 1) return '<path d="M17.5 19c0-1.7-1.3-3-3-3h-11c-1.7 0-3 1.3-3 3s1.3 3 3 3h11c1.7 0 3-1.3 3-3z"/>';
        return '<circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/>';
    }
    
    async sendPlannerMessage() {
        const input = document.getElementById('planner-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        const messagesContainer = document.getElementById('planner-messages');
        
        // Add user message
        messagesContainer.innerHTML += `
            <div class="message user">
                <div class="message-content">
                    <p>${this.escapeHtml(message)}</p>
                </div>
            </div>
        `;
        
        input.value = '';
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Get AI response
        try {
            const AIEngine = (await import('./ai-engine.js')).default;
            const aiEngine = new AIEngine(this.userProfile?.apiKey);
            
            const response = await aiEngine.generatePreparednessPlan({
                message,
                location: this.locationData,
                weather: this.weatherData,
                profile: this.userProfile
            });
            
            messagesContainer.innerHTML += sanitizeHTML(`
                <div class="message system">
                    <div class="message-content">
                        <p>${response}</p>
                    </div>
                </div>
            `);
            
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        } catch (error) {
            console.error('Error getting AI response:', error);
            messagesContainer.innerHTML += sanitizeHTML(`
                <div class="message system">
                    <div class="message-content">
                        <p>Sorry, I encountered an error. Please try again.</p>
                    </div>
                </div>
            `);
        }
    }
    
    async generatePlan(planType) {
        const messagesContainer = document.getElementById('planner-messages');
        
        messagesContainer.innerHTML += `
            <div class="message user">
                <div class="message-content">
                    <p>Generate a ${planType} monsoon preparedness plan</p>
                </div>
            </div>
        `;
        
        try {
            const AIEngine = (await import('./ai-engine.js')).default;
            const aiEngine = new AIEngine(this.userProfile?.apiKey);
            
            const response = await aiEngine.generatePreparednessPlan({
                planType,
                location: this.locationData,
                weather: this.weatherData,
                profile: this.userProfile
            });
            
            messagesContainer.innerHTML += sanitizeHTML(`
                <div class="message system">
                    <div class="message-content">
                        <p>${response}</p>
                    </div>
                </div>
            `);
            
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        } catch (error) {
            console.error('Error generating plan:', error);
        }
    }
    
    async sendAIMessage() {
        const input = document.getElementById('ai-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        const messagesContainer = document.getElementById('ai-messages');
        
        messagesContainer.innerHTML += `
            <div class="message user">
                <div class="message-content">
                    <p>${this.escapeHtml(message)}</p>
                </div>
            </div>
        `;
        
        input.value = '';
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        try {
            const AIEngine = (await import('./ai-engine.js')).default;
            const aiEngine = new AIEngine(this.userProfile?.apiKey);
            
            const response = await aiEngine.chat({
                message,
                location: this.locationData,
                weather: this.weatherData,
                profile: this.userProfile
            });
            
            messagesContainer.innerHTML += sanitizeHTML(`
                <div class="message system">
                    <div class="message-content">
                        <p>${response}</p>
                    </div>
                </div>
            `);
            
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        } catch (error) {
            console.error('Error getting AI response:', error);
        }
    }
    
    toggleVoiceInput() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            
            const voiceBtn = document.getElementById('voice-input');
            voiceBtn.classList.add('recording');
            
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('ai-input').value = transcript;
                voiceBtn.classList.remove('recording');
            };
            
            recognition.onerror = () => {
                voiceBtn.classList.remove('recording');
            };
            
            recognition.onend = () => {
                voiceBtn.classList.remove('recording');
            };
            
            recognition.start();
        } else {
            this.showNotification('Voice input not supported in this browser', 'error');
        }
    }
    
    async analyzeTravelRoute() {
        const origin = document.getElementById('travel-origin').value;
        const destination = document.getElementById('travel-destination').value;
        const date = document.getElementById('travel-date').value;
        const mode = document.getElementById('travel-mode').value;
        
        if (!origin || !destination) {
            this.showNotification('Please enter origin and destination', 'error');
            return;
        }
        
        const resultCard = document.getElementById('travel-result');
        const assessment = document.getElementById('travel-assessment');
        
        resultCard.style.display = 'block';
        assessment.innerHTML = sanitizeHTML('<div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text"></div>');
        
        try {
            const AIEngine = (await import('./ai-engine.js')).default;
            const aiEngine = new AIEngine(this.userProfile?.apiKey);
            
            const response = await aiEngine.analyzeTravel({
                origin,
                destination,
                date,
                mode,
                weather: this.weatherData
            });
            
            assessment.innerHTML = sanitizeHTML(response);
        } catch (error) {
            console.error('Error analyzing travel:', error);
            assessment.innerHTML = sanitizeHTML('<p>Error analyzing travel route</p>');
        }
    }
    
    async downloadPDF() {
        try {
            const PDFExporter = (await import('./pdf-export.js')).default;
            const exporter = new PDFExporter();
            await exporter.exportPreparednessPlan(this.userProfile, this.weatherData);
            this.showNotification('PDF downloaded successfully!');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            this.showNotification('Error downloading PDF', 'error');
        }
    }
    
    async findNearbyShelters() {
        if (!this.locationData) {
            this.showNotification('Location not available', 'error');
            return;
        }
        
        const sheltersList = document.getElementById('shelters-list');
        sheltersList.innerHTML = sanitizeHTML('<div class="skeleton skeleton-text"></div>');
        
        // Simulated shelter data (in production, use real API)
        const shelters = [
            { name: 'Community Center', distance: '1.2 km', address: '123 Main St' },
            { name: 'School Gymnasium', distance: '2.5 km', address: '456 Oak Ave' },
            { name: 'Sports Complex', distance: '3.8 km', address: '789 Park Rd' }
        ];
        
        sheltersList.innerHTML = sanitizeHTML(shelters.map(shelter => `
            <div class="shelter-item">
                <div class="shelter-info">
                    <h3>${this.escapeHtml(shelter.name)}</h3>
                    <p>${this.escapeHtml(shelter.address)} • ${this.escapeHtml(shelter.distance)}</p>
                </div>
                <button class="btn secondary small">Directions</button>
            </div>
        `).join(''));
    }
    
    loadEmergencyContacts() {
        const contactsContainer = document.getElementById('emergency-contacts');
        
        // Default emergency contacts (would be localized based on country)
        const contacts = [
            { name: 'Emergency Services', number: '911' },
            { name: 'Fire Department', number: '101' },
            { name: 'Ambulance', number: '102' },
            { name: 'Disaster Management', number: '108' }
        ];
        
        contactsContainer.innerHTML = sanitizeHTML(contacts.map(contact => `
            <div class="contact-item">
                <div class="contact-info">
                    <h3>${this.escapeHtml(contact.name)}</h3>
                    <p>24/7 Emergency</p>
                </div>
                <span class="contact-number">${this.escapeHtml(contact.number)}</span>
            </div>
        `).join(''));
    }
    
    toggleLanguage() {
        // Language toggle implementation
        this.showNotification('Language selection coming soon!');
    }
    
    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'error' ? 'rgba(255, 71, 87, 0.9)' : 'rgba(46, 213, 115, 0.9)'};
            color: white;
            border-radius: 0.5rem;
            z-index: 1000;
            animation: slideDown 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    showErrorState() {
        const locationName = document.getElementById('current-location');
        if (locationName) {
            locationName.textContent = 'Location unavailable';
        }
        
        const weatherCondition = document.getElementById('weather-condition');
        if (weatherCondition) {
            weatherCondition.textContent = 'Weather data unavailable';
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.monsoonGuardApp = new MonsoonGuardApp();
});

// Export for module usage
export default MonsoonGuardApp;
