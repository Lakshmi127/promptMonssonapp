/**
 * MonsoonGuard AI - Geolocation Service
 * Handles browser geolocation API and reverse geocoding
 */

class GeolocationService {
    constructor() {
        this.currentLocation = null;
        this.watchId = null;
        this.opencageApiKey = null; // Optional: Add your OpenCage API key for reverse geocoding
    }
    
    /**
     * Get current user location
     */
    async getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported by this browser'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const locationData = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        altitude: position.coords.altitude,
                        altitudeAccuracy: position.coords.altitudeAccuracy,
                        heading: position.coords.heading,
                        speed: position.coords.speed,
                        timestamp: position.timestamp
                    };
                    
                    // Get city/country from reverse geocoding
                    try {
                        const locationDetails = await this.reverseGeocode(
                            locationData.latitude,
                            locationData.longitude
                        );
                        Object.assign(locationData, locationDetails);
                    } catch (error) {
                        console.warn('Reverse geocoding failed:', error);
                        locationData.city = 'Unknown';
                        locationData.country = 'Unknown';
                    }
                    
                    this.currentLocation = locationData;
                    resolve(locationData);
                },
                (error) => {
                    reject(this.handleGeolocationError(error));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes cache
                }
            );
        });
    }
    
    /**
     * Watch location changes
     */
    watchLocation(callback) {
        if (!navigator.geolocation) {
            throw new Error('Geolocation not supported by this browser');
        }
        
        this.watchId = navigator.geolocation.watchPosition(
            async (position) => {
                const locationData = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp
                };
                
                try {
                    const locationDetails = await this.reverseGeocode(
                        locationData.latitude,
                        locationData.longitude
                    );
                    Object.assign(locationData, locationDetails);
                } catch (error) {
                    console.warn('Reverse geocoding failed:', error);
                }
                
                this.currentLocation = locationData;
                callback(locationData);
            },
            (error) => {
                console.error('Geolocation watch error:', error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    }
    
    /**
     * Stop watching location
     */
    stopWatching() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }
    
    /**
     * Reverse geocode coordinates to get location name
     */
    async reverseGeocode(latitude, longitude) {
        // Try OpenCage API if key is available
        if (this.opencageApiKey) {
            try {
                const response = await fetch(
                    `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=${this.opencageApiKey}&language=en`
                );
                const data = await response.json();
                
                if (data.results && data.results.length > 0) {
                    const components = data.results[0].components;
                    return {
                        city: components.city || components.town || components.village || components.county || 'Unknown',
                        state: components.state || components.province || '',
                        country: components.country ?? 'Unknown',
                        countryCode: components.country_code || '',
                        formattedAddress: data.results[0].formatted
                    };
                }
            } catch (error) {
                console.warn('OpenCage API error:', error);
            }
        }
        
        // Fallback to OpenStreetMap Nominatim (free, rate-limited)
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`,
                {
                    headers: {
                        'User-Agent': 'MonsoonGuardPreparednessPlatform/1.0 (contact: support@monsoonguard.org)'
                    }
                }
            );
            const data = await response.json();
            
            if (data.address) {
                return {
                    city: data.address.city || data.address.town || data.address.village || data.address.county || 'Unknown',
                    state: data.address.state || data.address.province || '',
                    country: data.address.country || 'Unknown',
                    countryCode: data.address.country_code || '',
                    formattedAddress: data.display_name
                };
            }
        } catch (error) {
            console.warn('Nominatim API error:', error);
        }
        
        // Return basic location if all APIs fail
        return {
            city: 'Unknown',
            state: '',
            country: 'Unknown',
            countryCode: '',
            formattedAddress: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        };
    }
    
    /**
     * Search for a location by name
     */
    async searchLocation(query) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
                {
                    headers: {
                        'User-Agent': 'MonsoonGuardPreparednessPlatform/1.0 (contact: support@monsoonguard.org)'
                    }
                }
            );
            const data = await response.json();
            
            return data.map(result => ({
                latitude: parseFloat(result.lat),
                longitude: parseFloat(result.lon),
                displayName: result.display_name,
                city: result.address?.city || result.address?.town || result.address?.village || '',
                country: result.address?.country || ''
            }));
        } catch (error) {
            console.error('Location search error:', error);
            throw error;
        }
    }
    
    /**
     * Calculate distance between two coordinates (Haversine formula)
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return R * c; // Distance in km
    }
    
    /**
     * Convert degrees to radians
     */
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
    
    /**
     * Get bounding box for a radius around a point
     */
    getBoundingBox(latitude, longitude, radiusKm) {
        const R = 6371;
        const latDelta = (radiusKm / R) * (180 / Math.PI);
        const lonDelta = (radiusKm / R) * (180 / Math.PI) / Math.cos(this.toRadians(latitude));
        
        return {
            minLat: latitude - latDelta,
            maxLat: latitude + latDelta,
            minLon: longitude - lonDelta,
            maxLon: longitude + lonDelta
        };
    }
    
    /**
     * Check if a point is within a bounding box
     */
    isWithinBoundingBox(lat, lon, bbox) {
        return lat >= bbox.minLat && lat <= bbox.maxLat &&
               lon >= bbox.minLon && lon <= bbox.maxLon;
    }
    
    /**
     * Handle geolocation errors
     */
    handleGeolocationError(error) {
        switch (error.code) {
            case error.PERMISSION_DENIED:
                return new Error('Location permission denied. Please enable location services.');
            case error.POSITION_UNAVAILABLE:
                return new Error('Location information unavailable.');
            case error.TIMEOUT:
                return new Error('Location request timed out.');
            default:
                return new Error('An unknown error occurred getting location.');
        }
    }
    
    /**
     * Request location permission
     */
    async requestPermission() {
        if (!navigator.geolocation) {
            throw new Error('Geolocation not supported');
        }
        
        return new Promise((resolve, reject) => {
            navigator.permissions.query({ name: 'geolocation' }).then(result => {
                if (result.state === 'granted') {
                    resolve(true);
                } else if (result.state === 'prompt') {
                    // Try to get location to trigger permission prompt
                    this.getCurrentLocation()
                        .then(() => resolve(true))
                        .catch(() => reject(new Error('Permission denied')));
                } else {
                    reject(new Error('Permission denied'));
                }
            }).catch(() => {
                // Fallback: try to get location directly
                this.getCurrentLocation()
                    .then(() => resolve(true))
                    .catch(() => reject(new Error('Permission denied')));
            });
        });
    }
    
    /**
     * Get cached location
     */
    getCachedLocation() {
        return this.currentLocation;
    }
}

export default GeolocationService;
