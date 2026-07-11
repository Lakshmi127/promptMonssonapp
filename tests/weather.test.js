import { describe, test, expect } from 'vitest';
import WeatherService from '../js/weather.js';

describe('WeatherService Risk Calculation', () => {
    const service = new WeatherService();
    
    test('calculateRainfallIntensity categorizes precipitation correctly', () => {
        expect(service.calculateRainfallIntensity(0).level).toBe('None');
        expect(service.calculateRainfallIntensity(5).level).toBe('Light');
        expect(service.calculateRainfallIntensity(15).level).toBe('Moderate');
        expect(service.calculateRainfallIntensity(35).level).toBe('Heavy');
        expect(service.calculateRainfallIntensity(60).level).toBe('Extreme');
    });

    test('assessFloodRisk categorizes flood risk correctly', () => {
        expect(service.assessFloodRisk(0, [0]).level).toBe('Minimal');
        expect(service.assessFloodRisk(5, [10]).level).toBe('Low');
        expect(service.assessFloodRisk(10, [20]).level).toBe('Moderate');
        expect(service.assessFloodRisk(20, [40]).level).toBe('High');
        expect(service.assessFloodRisk(50, [60]).level).toBe('Extreme');
    });

    test('assessWindRisk categorizes wind danger correctly', () => {
        expect(service.assessWindRisk(10, 15).level).toBe('Calm');
        expect(service.assessWindRisk(25, 35).level).toBe('Low');
        expect(service.assessWindRisk(40, 55).level).toBe('Moderate');
        expect(service.assessWindRisk(60, 75).level).toBe('High');
        expect(service.assessWindRisk(80, 95).level).toBe('Extreme');
    });

    test('categorizeHumidity categorizes humidity correctly', () => {
        expect(service.categorizeHumidity(30).level).toBe('Dry');
        expect(service.categorizeHumidity(50).level).toBe('Comfortable');
        expect(service.categorizeHumidity(70).level).toBe('Moderate');
        expect(service.categorizeHumidity(85).level).toBe('High');
        expect(service.categorizeHumidity(95).level).toBe('Very High');
    });
});
