/**
 * MonsoonGuard AI - Weather Service
 * Integrates with Open-Meteo API for global weather data
 * Provides monsoon-specific weather indicators and forecasts
 */

class WeatherService {
    constructor() {
        this.apiUrl = 'https://api.open-meteo.com/v1/forecast';
        this.cache = new Map();
        this.cacheTimeout = 10 * 60 * 1000; // 10 minutes
    }
    
    /**
     * Get current weather data for a location
     */
    async getWeather(latitude, longitude) {
        const cacheKey = `${latitude},${longitude}`;
        const cached = this.cache.get(cacheKey);
        
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            console.log('Using cached weather data');
            return cached.data;
        }
        
        try {
            const url = `${this.apiUrl}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,showers,snowfall,snow_depth,weather_code,pressure_msl,surface_pressure,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,evapotranspiration,wind_speed_10m,wind_speed_80m,wind_direction_10m,wind_direction_80m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,daylight_duration,sunshine_duration,uv_index_max,uv_index_clear_sky_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&timezone=auto&forecast_days=7`;
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Cache the response
            this.cache.set(cacheKey, {
                data: this.processWeatherData(data),
                timestamp: Date.now()
            });
            
            return this.cache.get(cacheKey).data;
        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    }
    
    /**
     * Process raw weather data from API
     */
    processWeatherData(data) {
        return {
            latitude: data.latitude,
            longitude: data.longitude,
            timezone: data.timezone,
            current: {
                temperature_2m: data.current.temperature_2m,
                relative_humidity_2m: data.current.relative_humidity_2m,
                apparent_temperature: data.current.apparent_temperature,
                is_day: data.current.is_day,
                precipitation: data.current.precipitation,
                rain: data.current.rain,
                showers: data.current.showers,
                snowfall: data.current.snowfall,
                weather_code: data.current.weather_code,
                cloud_cover: data.current.cloud_cover,
                pressure_msl: data.current.pressure_msl,
                surface_pressure: data.current.surface_pressure,
                wind_speed_10m: data.current.wind_speed_10m,
                wind_direction_10m: data.current.wind_direction_10m,
                wind_gusts_10m: data.current.wind_gusts_10m
            },
            hourly: {
                time: data.hourly.time,
                temperature_2m: data.hourly.temperature_2m,
                relative_humidity_2m: data.hourly.relative_humidity_2m,
                dew_point_2m: data.hourly.dew_point_2m,
                apparent_temperature: data.hourly.apparent_temperature,
                precipitation_probability: data.hourly.precipitation_probability,
                precipitation: data.hourly.precipitation,
                rain: data.hourly.rain,
                showers: data.hourly.showers,
                snowfall: data.hourly.snowfall,
                weather_code: data.hourly.weather_code,
                pressure_msl: data.hourly.pressure_msl,
                surface_pressure: data.hourly.surface_pressure,
                cloud_cover: data.hourly.cloud_cover,
                visibility: data.hourly.visibility,
                wind_speed_10m: data.hourly.wind_speed_10m,
                wind_direction_10m: data.hourly.wind_direction_10m,
                wind_gusts_10m: data.hourly.wind_gusts_10m
            },
            daily: {
                time: data.daily.time,
                weather_code: data.daily.weather_code,
                temperature_2m_max: data.daily.temperature_2m_max,
                temperature_2m_min: data.daily.temperature_2m_min,
                apparent_temperature_max: data.daily.apparent_temperature_max,
                apparent_temperature_min: data.daily.apparent_temperature_min,
                sunrise: data.daily.sunrise,
                sunset: data.daily.sunset,
                daylight_duration: data.daily.daylight_duration,
                sunshine_duration: data.daily.sunshine_duration,
                uv_index_max: data.daily.uv_index_max,
                precipitation_sum: data.daily.precipitation_sum,
                rain_sum: data.daily.rain_sum,
                showers_sum: data.daily.showers_sum,
                snowfall_sum: data.daily.snowfall_sum,
                precipitation_hours: data.daily.precipitation_hours,
                precipitation_probability_max: data.daily.precipitation_probability_max,
                wind_speed_10m_max: data.daily.wind_speed_10m_max,
                wind_gusts_10m_max: data.daily.wind_gusts_10m_max,
                wind_direction_10m_dominant: data.daily.wind_direction_10m_dominant
            }
        };
    }
    
    /**
     * Get monsoon-specific indicators
     */
    getMonsoonIndicators(weatherData) {
        const current = weatherData.current;
        const daily = weatherData.daily;
        
        return {
            rainfallIntensity: this.calculateRainfallIntensity(current.precipitation),
            floodRisk: this.assessFloodRisk(current.precipitation, daily.precipitation_sum),
            windRisk: this.assessWindRisk(current.wind_speed_10m, current.wind_gusts_10m),
            humidityLevel: this.categorizeHumidity(current.relative_humidity_2m),
            stormProbability: this.calculateStormProbability(current.weather_code, current.precipitation),
            visibilityRisk: this.assessVisibilityRisk(current.cloud_cover, current.precipitation),
            overallRisk: this.calculateOverallRisk(current, daily)
        };
    }
    
    /**
     * Calculate rainfall intensity category
     */
    calculateRainfallIntensity(precipitation) {
        if (precipitation >= 50) return { level: 'Extreme', color: '#FF4757', description: 'Very heavy rainfall' };
        if (precipitation >= 30) return { level: 'Heavy', color: '#FF6B7A', description: 'Heavy rainfall' };
        if (precipitation >= 10) return { level: 'Moderate', color: '#FFB830', description: 'Moderate rainfall' };
        if (precipitation >= 2.5) return { level: 'Light', color: '#00D4FF', description: 'Light rainfall' };
        return { level: 'None', color: '#2ED573', description: 'No significant rainfall' };
    }
    
    /**
     * Assess flood risk based on precipitation
     */
    assessFloodRisk(currentPrecip, dailyPrecipSum) {
        const totalRisk = currentPrecip + (dailyPrecipSum[0] || 0);
        
        if (totalRisk >= 100) return { level: 'Extreme', color: '#FF4757', description: 'Severe flood risk' };
        if (totalRisk >= 50) return { level: 'High', color: '#FF6B7A', description: 'High flood risk' };
        if (totalRisk >= 25) return { level: 'Moderate', color: '#FFB830', description: 'Moderate flood risk' };
        if (totalRisk >= 10) return { level: 'Low', color: '#00D4FF', description: 'Low flood risk' };
        return { level: 'Minimal', color: '#2ED573', description: 'Minimal flood risk' };
    }
    
    /**
     * Assess wind risk
     */
    assessWindRisk(windSpeed, windGusts) {
        const maxWind = Math.max(windSpeed, windGusts);
        
        if (maxWind >= 90) return { level: 'Extreme', color: '#FF4757', description: 'Dangerous wind speeds' };
        if (maxWind >= 70) return { level: 'High', color: '#FF6B7A', description: 'High wind danger' };
        if (maxWind >= 50) return { level: 'Moderate', color: '#FFB830', description: 'Moderate winds' };
        if (maxWind >= 30) return { level: 'Low', color: '#00D4FF', description: 'Breezy conditions' };
        return { level: 'Calm', color: '#2ED573', description: 'Calm conditions' };
    }
    
    /**
     * Categorize humidity level
     */
    categorizeHumidity(humidity) {
        if (humidity >= 90) return { level: 'Very High', color: '#FF4757', description: 'Extremely humid' };
        if (humidity >= 80) return { level: 'High', color: '#FFB830', description: 'Very humid' };
        if (humidity >= 60) return { level: 'Moderate', color: '#00D4FF', description: 'Moderately humid' };
        if (humidity >= 40) return { level: 'Comfortable', color: '#2ED573', description: 'Comfortable humidity' };
        return { level: 'Dry', color: '#00D4FF', description: 'Dry conditions' };
    }
    
    /**
     * Calculate storm probability based on weather code and precipitation
     */
    calculateStormProbability(weatherCode, precipitation) {
        // Storm codes: 95, 96, 99 (thunderstorm)
        if (weatherCode >= 95) return { level: 'Storm Active', color: '#FF4757', probability: 100 };
        if (weatherCode >= 80) return { level: 'High', color: '#FF6B7A', probability: 75 };
        if (precipitation > 20) return { level: 'Moderate', color: '#FFB830', probability: 50 };
        if (precipitation > 5) return { level: 'Low', color: '#00D4FF', probability: 25 };
        return { level: 'Minimal', color: '#2ED573', probability: 5 };
    }
    
    /**
     * Assess visibility risk
     */
    assessVisibilityRisk(cloudCover, precipitation) {
        if (precipitation > 10 || cloudCover > 90) {
            return { level: 'Poor', color: '#FF4757', description: 'Reduced visibility' };
        }
        if (precipitation > 5 || cloudCover > 75) {
            return { level: 'Moderate', color: '#FFB830', description: 'Somewhat reduced visibility' };
        }
        return { level: 'Good', color: '#2ED573', description: 'Good visibility' };
    }
    
    /**
     * Calculate overall monsoon risk
     */
    calculateOverallRisk(current, daily) {
        let riskScore = 0;
        
        // Precipitation risk
        if (current.precipitation > 20) riskScore += 3;
        else if (current.precipitation > 10) riskScore += 2;
        else if (current.precipitation > 5) riskScore += 1;
        
        // Wind risk
        if (current.wind_speed_10m > 40) riskScore += 3;
        else if (current.wind_speed_10m > 30) riskScore += 2;
        else if (current.wind_speed_10m > 20) riskScore += 1;
        
        // Humidity risk
        if (current.relative_humidity_2m > 90) riskScore += 2;
        else if (current.relative_humidity_2m > 80) riskScore += 1;
        
        // Weather code risk
        if (current.weather_code >= 95) riskScore += 4; // Thunderstorm
        else if (current.weather_code >= 80) riskScore += 2; // Rain showers
        
        // Daily accumulation
        if (daily.precipitation_sum[0] > 50) riskScore += 2;
        
        if (riskScore >= 8) {
            return { level: 'Extreme', class: 'extreme', score: riskScore, description: 'Severe monsoon conditions. Take immediate precautions.' };
        } else if (riskScore >= 5) {
            return { level: 'High', class: 'high', score: riskScore, description: 'Dangerous conditions. Avoid unnecessary travel.' };
        } else if (riskScore >= 3) {
            return { level: 'Moderate', class: 'moderate', score: riskScore, description: 'Exercise caution and stay updated on weather.' };
        } else {
            return { level: 'Low', class: 'low', score: riskScore, description: 'Conditions are normal. Monitor for changes.' };
        }
    }
    
    /**
     * Get weather description from WMO code
     */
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
            56: 'Light freezing drizzle',
            57: 'Dense freezing drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Light freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        return descriptions[code] || 'Unknown';
    }
    
    /**
     * Get weather icon SVG path
     */
    getWeatherIconPath(code) {
        if (code >= 95) {
            // Thunderstorm
            return '<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/><path d="M13 11l-4 6h6l-4 6"/>';
        } else if (code >= 80) {
            // Rain showers
            return '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2"/><path d="M12 19v2"/><path d="M16 19v2"/>';
        } else if (code >= 61) {
            // Rain
            return '<path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2"/><path d="M12 19v2"/><path d="M16 19v2"/>';
        } else if (code >= 45) {
            // Fog
            return '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>';
        } else if (code >= 1) {
            // Cloudy
            return '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>';
        } else {
            // Clear
            return '<circle cx="12" cy="12" r="5"/><path d="M12 1v2"/><path d="M12 21v2"/><path d="M4.22 4.22l1.42 1.42"/><path d="M18.36 18.36l1.42 1.42"/><path d="M1 12h2"/><path d="M21 12h2"/><path d="M4.22 19.78l1.42-1.42"/><path d="M18.36 5.64l1.42-1.42"/>';
        }
    }
    
    /**
     * Get hourly forecast for next 24 hours
     */
    getHourlyForecast(weatherData, hours = 24) {
        if (!weatherData.hourly) return [];
        
        const now = new Date();
        const currentHour = now.getHours();
        
        return weatherData.hourly.time.slice(0, hours).map((time, index) => ({
            time: new Date(time),
            temperature: weatherData.hourly.temperature_2m[index],
            humidity: weatherData.hourly.relative_humidity_2m[index],
            precipitation: weatherData.hourly.precipitation[index],
            precipitationProbability: weatherData.hourly.precipitation_probability[index],
            weatherCode: weatherData.hourly.weather_code[index],
            windSpeed: weatherData.hourly.wind_speed_10m[index]
        }));
    }
    
    /**
     * Check if severe weather is expected
     */
    hasSevereWeather(weatherData) {
        const indicators = this.getMonsoonIndicators(weatherData);
        
        return indicators.overallRisk.level === 'Extreme' || 
               indicators.overallRisk.level === 'High' ||
               indicators.stormProbability.level === 'Storm Active';
    }
    
    /**
     * Clear weather cache
     */
    clearCache() {
        this.cache.clear();
    }
}

export default WeatherService;
