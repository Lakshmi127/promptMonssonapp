/**
 * MonsoonGuard AI - AI Engine
 * Integrates with Google Gemini 1.5 Flash API for AI-powered features
 * Includes demo mode with simulated responses for users without API keys
 */

class AIEngine {
    constructor(apiKey = null) {
        this.apiKey = apiKey;
        this.isDemoMode = !apiKey;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
        
        if (this.isDemoMode) {
            console.log('AI Engine running in demo mode');
        }
    }
    
    /**
     * Generate a preparedness plan based on user profile and weather data
     */
    async generatePreparednessPlan({ planType = 'before', location, weather, profile, message }) {
        if (this.isDemoMode) {
            return this.getDemoPreparednessPlan(planType, location, profile, message);
        }
        
        try {
            const prompt = this.buildPreparednessPrompt(planType, location, weather, profile, message);
            return await this.callGeminiAPI(prompt);
        } catch (error) {
            console.error('Error generating preparedness plan:', error);
            return this.getDemoPreparednessPlan(planType, location, profile, message);
        }
    }
    
    /**
     * Chat with the AI assistant
     */
    async chat({ message, location, weather, profile }) {
        if (this.isDemoMode) {
            return this.getDemoChatResponse(message, location, weather);
        }
        
        try {
            const prompt = this.buildChatPrompt(message, location, weather, profile);
            return await this.callGeminiAPI(prompt);
        } catch (error) {
            console.error('Error in AI chat:', error);
            return this.getDemoChatResponse(message, location, weather);
        }
    }
    
    /**
     * Analyze travel safety based on route and weather conditions
     */
    async analyzeTravel({ origin, destination, date, mode, weather }) {
        if (this.isDemoMode) {
            return this.getDemoTravelAnalysis(origin, destination, mode, weather);
        }
        
        try {
            const prompt = this.buildTravelPrompt(origin, destination, date, mode, weather);
            return await this.callGeminiAPI(prompt);
        } catch (error) {
            console.error('Error analyzing travel:', error);
            return this.getDemoTravelAnalysis(origin, destination, mode, weather);
        }
    }
    
    /**
     * Translate text to target language
     */
    async translate(text, targetLanguage) {
        if (this.isDemoMode) {
            return this.getDemoTranslation(text, targetLanguage);
        }
        
        try {
            const prompt = `Translate the following text to ${targetLanguage}. Only return the translated text:\n\n${text}`;
            return await this.callGeminiAPI(prompt);
        } catch (error) {
            console.error('Error translating text:', error);
            return this.getDemoTranslation(text, targetLanguage);
        }
    }
    
    /**
     * Generate emergency checklist based on user profile
     */
    async generateChecklist(category, profile) {
        if (this.isDemoMode) {
            return this.getDemoChecklist(category, profile);
        }
        
        try {
            const prompt = this.buildChecklistPrompt(category, profile);
            return await this.callGeminiAPI(prompt);
        } catch (error) {
            console.error('Error generating checklist:', error);
            return this.getDemoChecklist(category, profile);
        }
    }
    
    // ============================================
    // API Integration
    // ============================================
    
    async callGeminiAPI(prompt) {
        if (!this.apiKey) {
            throw new Error('API key not provided');
        }
        
        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048
                }
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'API request failed');
        }
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }
    
    // ============================================
    // Prompt Builders
    // ============================================
    
    buildPreparednessPrompt(planType, location, weather, profile, message) {
        const locationStr = location ? `${location.city}, ${location.country}` : 'your location';
        const weatherStr = weather ? `Current: ${weather.current.temperature_2m}°C, ${weather.current.precipitation}mm rain` : 'current weather conditions';
        
        let profileStr = '';
        if (profile) {
            profileStr = `
Family: ${profile.familySize} members
Special needs: ${profile.specialNeeds.join(', ') || 'None'}
Housing: ${profile.housing}
Budget: ${profile.budget || 'medium'}
Medical: ${profile.medical || 'None specified'}
            `.trim();
        }
        
        const basePrompt = `You are MonsoonGuard AI, a global emergency preparedness expert specializing in monsoon safety. 
Provide actionable, specific advice for ${planType} monsoon conditions.

Location: ${locationStr}
Weather: ${weatherStr}
${profileStr ? `User Profile:\n${profileStr}` : ''}

${message ? `User Request: ${message}` : `Generate a comprehensive ${planType} monsoon preparedness plan.`}

Format your response as clear, actionable bullet points. Include:
- Immediate actions to take
- Supplies to gather
- Safety precautions
- Specific considerations for the user's profile

Keep the response concise but thorough (under 500 words).`;

        return basePrompt;
    }
    
    buildChatPrompt(message, location, weather, profile) {
        const locationStr = location ? `${location.city}, ${location.country}` : 'your location';
        const weatherStr = weather ? `${weather.current.temperature_2m}°C, ${weather.current.precipitation}mm rain` : 'current conditions';
        
        return `You are MonsoonGuard AI, a helpful assistant for monsoon preparedness and safety.

Location: ${locationStr}
Current Weather: ${weatherStr}

User Question: ${message}

Provide a helpful, accurate response. If the question is about emergency procedures, prioritize safety. 
If you don't have specific information for their location, provide general best practices.
Keep responses concise and actionable (under 300 words).`;
    }
    
    buildTravelPrompt(origin, destination, date, mode, weather) {
        const weatherStr = weather ? `${weather.current.temperature_2m}°C, ${weather.current.precipitation}mm rain, ${weather.current.wind_speed_10m}km/h wind` : 'current conditions';
        
        return `You are MonsoonGuard AI, a travel safety advisor for monsoon conditions.

Route: ${origin} to ${destination}
Travel Date: ${date}
Transport Mode: ${mode}
Current Weather: ${weatherStr}

Analyze the safety of this travel route. Consider:
- Current weather conditions
- Typical monsoon risks for this route
- Transport-specific risks (road, air, rail, sea)
- Recommend whether to proceed, delay, or cancel

Provide:
1. Safety assessment (Safe / Caution Advised / Not Recommended)
2. Specific risks to consider
3. Recommendations for safe travel
4. Alternative suggestions if applicable

Format as a brief travel advisory (under 400 words).`;
    }
    
    buildChecklistPrompt(category, profile) {
        let profileStr = '';
        if (profile) {
            profileStr = `
Family size: ${profile.familySize}
Special needs: ${profile.specialNeeds.join(', ') || 'None'}
Budget: ${profile.budget || 'medium'}
            `.trim();
        }
        
        return `Generate a comprehensive emergency checklist for ${category} during monsoon season.

${profileStr ? `User Context:\n${profileStr}` : ''}

Provide 8-12 specific, actionable items. Each item should be:
- Clear and specific
- Action-oriented (start with verb)
- Relevant to monsoon conditions
- Tailored to the user's profile if applicable

Format as a bulleted list. Each item should be 1-2 sentences max.`;
    }
    
    // ============================================
    // Demo Mode Responses
    // ============================================
    
    getDemoPreparednessPlan(planType, location, profile, message) {
        const plans = {
            before: `**Before Monsoon Preparedness Plan**

🏠 **Home Preparation**
- Inspect and repair roof leaks, cracks, and drainage systems
- Clear gutters and downspouts of debris
- Install flood barriers or sandbags if in flood-prone area
- Secure outdoor furniture and loose items
- Check electrical systems and elevate appliances if needed

📦 **Emergency Kit**
- Stock non-perishable food for 7 days
- Store drinking water (15 liters per person)
- Prepare first aid kit with medications
- Keep flashlights, batteries, and portable charger
- Pack important documents in waterproof bags

📱 **Communication Plan**
- Save emergency contacts in phone
- Identify local emergency shelters
- Establish family meeting point
- Download offline maps and emergency apps

${profile?.specialNeeds?.includes('elderly') ? '\n👴 **Elderly Care**\n- Ensure medications are stocked\n- Arrange for assistance if needed\n- Keep mobility aids accessible' : ''}
${profile?.specialNeeds?.includes('children') ? '\n👶 **Child Safety**\n- Pack child-specific supplies\n- Prepare entertainment for indoor time\n- Explain safety procedures simply' : ''}`,
            
            during: `**During Monsoon Safety Plan**

⚠️ **Immediate Actions**
- Stay indoors and away from windows
- Monitor weather alerts and official updates
- Avoid flooded areas and fast-moving water
- Unplug electrical appliances if flooding is likely
- Keep emergency kit accessible

🚗 **Travel Safety**
- Do not attempt to drive through flooded roads
- If driving, reduce speed and increase following distance
- Avoid bridges and low-lying areas
- Pull over safely if visibility is poor
- Keep car emergency kit ready

🏠 **Indoor Safety**
- Stay on higher floors if ground floor floods
- Use stairs, not elevators, during power outages
- Keep away from electrical outlets and appliances
- Use battery-powered lights instead of candles
- Maintain ventilation to prevent mold

📞 **Emergency Contacts**
- Call emergency services if in immediate danger
- Contact family to confirm safety
- Check on neighbors, especially elderly or disabled
- Follow local authority instructions`,
            
            after: `**After Monsoon Recovery Plan**

🏠 **Home Assessment**
- Inspect for structural damage before re-entering
- Check for gas leaks and electrical damage
- Document damage with photos for insurance
- Begin drying out flooded areas immediately
- Disinfect surfaces to prevent mold

🧹 **Cleanup and Recovery**
- Remove water-damaged items promptly
- Use dehumidifiers and fans to dry spaces
- Wear protective gear during cleanup
- Test water quality before drinking
- Check food supplies for contamination

💰 **Financial Recovery**
- Contact insurance company to file claims
- Keep all receipts for emergency purchases
- Apply for disaster assistance if available
- Prioritize critical repairs first
- Budget for long-term recovery needs

🏥 **Health Precautions**
- Watch for waterborne diseases
- Ensure proper vaccination
- Seek medical care for injuries
- Monitor for mold-related allergies
- Maintain hygiene during cleanup`
        };
        
        if (message) {
            return `Based on your request: "${message}"

${plans[planType] || plans.before}

Would you like more specific guidance on any of these areas?`;
        }
        
        return plans[planType] || plans.before;
    }
    
    getDemoChatResponse(message, location, weather) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('flood') || lowerMessage.includes('flooding')) {
            return `**Flood Safety Guidelines**

🚫 **Never walk or drive through floodwater** - Just 6 inches of moving water can knock you down, and 2 feet can float a vehicle.

🏠 **If Flooded:**
- Move to higher ground immediately
- Turn off utilities if instructed
- Don't touch electrical equipment if wet
- Avoid basement areas

📱 **After Flooding:**
- Wait for official all-clear before returning
- Document damage for insurance
- Boil water until advised it's safe
- Clean and disinfect everything

Current conditions in your area show ${weather?.current?.precipitation || 'moderate'} rainfall. Stay alert for flood warnings from local authorities.`;
        }
        
        if (lowerMessage.includes('power') || lowerMessage.includes('electricity')) {
            return `**Power Outage Safety**

🔋 **During Outage:**
- Use flashlights, not candles
- Keep refrigerator closed (food stays cold 4+ hours)
- Unplug sensitive electronics
- Use generator outdoors only, 20ft from home

📱 **Stay Connected:**
- Charge phones before storm
- Keep power bank charged
- Listen to battery radio for updates
- Check on neighbors

🏠 **When Power Returns:**
- Wait 10 minutes before turning on major appliances
- Check food for spoilage
- Reset clocks and timers
- Inspect for damage`;
        }
        
        if (lowerMessage.includes('emergency') || lowerMessage.includes('kit')) {
            return `**Emergency Kit Essentials**

💧 **Water & Food:**
- 1 gallon per person per day (3-day minimum)
- Non-perishable food (canned goods, energy bars)
- Manual can opener

🩹 **Medical:**
- First aid kit
- Prescription medications
- Hand sanitizer
- Face masks

🔦 **Tools & Supplies:**
- Flashlight & batteries
- Battery-powered radio
- Portable charger
- Multi-tool
- Whistle

📄 **Documents:**
- ID, insurance papers
- Emergency contacts
- Cash (ATMs may not work)

Customize based on your family size and specific needs.`;
        }
        
        return `I understand you're asking about: "${message}"

Here are some general monsoon safety tips:

🌧️ **Stay Informed**
- Monitor weather alerts regularly
- Follow local authority instructions
- Keep emergency contacts accessible

🏠 **Home Safety**
- Ensure proper drainage around your home
- Secure loose outdoor items
- Check emergency supplies

🚗 **Travel Caution**
- Avoid unnecessary travel during heavy rain
- Never drive through flooded roads
- Keep emergency kit in vehicle

For more specific guidance about your situation, please provide more details about your location, current conditions, or specific concerns.`;
    }
    
    getDemoTravelAnalysis(origin, destination, mode, weather) {
        const riskLevel = weather?.current?.precipitation > 10 ? 'Not Recommended' : 
                         weather?.current?.precipitation > 5 ? 'Caution Advised' : 'Safe';
        
        return `
<div class="travel-safety-score">
    <div>
        <div class="safety-score">${riskLevel === 'Safe' ? '8/10' : riskLevel === 'Caution Advised' ? '5/10' : '3/10'}</div>
        <div class="risk-badge ${riskLevel === 'Safe' ? 'low' : riskLevel === 'Caution Advised' ? 'moderate' : 'high'}">${riskLevel}</div>
    </div>
</div>

<div class="travel-recommendation ${riskLevel === 'Safe' ? '' : riskLevel === 'Caution Advised' ? 'warning' : 'danger'}">
    <h3>Route: ${origin} → ${destination}</h3>
    <p><strong>Mode:</strong> ${mode.charAt(0).toUpperCase() + mode.slice(1)}</p>
    <p><strong>Current Conditions:</strong> ${weather?.current?.temperature_2m || 25}°C, ${weather?.current?.precipitation || 0}mm rain, ${weather?.current?.wind_speed_10m || 10}km/h wind</p>
    
    <h4>Recommendations:</h4>
    <ul>
        <li>${riskLevel === 'Safe' ? 'Conditions are favorable for travel. Monitor weather updates.' : 
            riskLevel === 'Caution Advised' ? 'Exercise caution. Consider delaying if possible.' : 
            'Travel not recommended. Postpone if feasible.'}</li>
        <li>Check road conditions and closure updates before departure</li>
        <li>Inform someone of your travel itinerary and expected arrival</li>
        <li>Keep emergency supplies in your vehicle</li>
        <li>Have alternative routes planned</li>
    </ul>
    
    ${riskLevel !== 'Safe' ? '<p><strong>Alternative:</strong> Consider delaying travel until conditions improve.</p>' : ''}
</div>`;
    }
    
    getDemoTranslation(text, targetLanguage) {
        // In demo mode, return original text with a note
        const langNames = {
            'hi': 'Hindi',
            'bn': 'Bengali',
            'es': 'Spanish',
            'pt': 'Portuguese',
            'ja': 'Japanese',
            'zh': 'Chinese',
            'ar': 'Arabic'
        };
        
        return `[Demo Mode] Translation to ${langNames[targetLanguage] || targetLanguage}:\n\n${text}\n\n(Note: Add your Gemini API key in profile settings for real translations)`;
    }
    
    getDemoChecklist(category, profile) {
        const checklists = {
            food: [
                'Stock non-perishable food items (rice, pasta, canned goods)',
                'Store manual can opener',
                'Pack energy bars and dried fruits',
                'Include comfort foods (chocolate, cookies)',
                'Consider dietary restrictions and allergies',
                'Pack baby food/formula if needed',
                'Include pet food if applicable',
                'Store food in waterproof containers'
            ],
            medical: [
                'Assemble first aid kit with bandages and antiseptics',
                'Stock prescription medications (2-week supply)',
                'Include pain relievers and fever reducers',
                'Pack anti-diarrheal medications',
                'Include thermometer and tweezers',
                'Store medical gloves and masks',
                'Pack medical history copies',
                'Include emergency contact information'
            ],
            documents: [
                'Gather ID documents (passport, driver\'s license)',
                'Pack insurance policies (home, health, vehicle)',
                'Include property deeds and rental agreements',
                'Store medical records and prescriptions',
                'Pack birth certificates and marriage certificates',
                'Include bank account information',
                'Store documents in waterproof bags',
                'Keep digital copies on USB drive'
            ],
            shelter: [
                'Identify nearest emergency shelter locations',
                'Plan evacuation routes from home',
                'Pack sleeping bags or blankets',
                'Include portable tent or tarp',
                'Pack mosquito repellent and netting',
                'Include plastic sheeting for repairs',
                'Store rope and duct tape',
                'Pack emergency whistle'
            ],
            communication: [
                'Charge all devices fully before storm',
                'Pack portable power banks',
                'Include battery-powered radio',
                'Store emergency contact list',
                'Pack car charger for phones',
                'Include solar charger if available',
                'Identify emergency broadcast stations',
                'Plan check-in schedule with family'
            ],
            emergency: [
                'Pack flashlight with extra batteries',
                'Include multi-tool or Swiss army knife',
                'Store waterproof matches and lighters',
                'Pack candles with holders',
                'Include emergency blanket',
                'Store work gloves',
                'Pack dust masks',
                'Include plastic bags for waste'
            ]
        };
        
        const items = checklists[category] || checklists.emergency;
        
        return items.map(item => `- ${item}`).join('\n');
    }
}

export default AIEngine;
