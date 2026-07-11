/**
 * MonsoonGuard AI - Maps Service
 * Integrates with Leaflet.js for interactive weather maps
 */

class MapService {
    constructor() {
        this.map = null;
        this.markers = [];
        this.weatherLayer = null;
        this.currentLocation = null;
    }
    
    /**
     * Initialize weather map
     */
    async initWeatherMap(containerId, locationData) {
        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`Map container ${containerId} not found`);
            return;
        }
        
        // Clean up existing map
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.markers = [];
        }
        
        // Initialize Leaflet map
        this.map = L.map(containerId).setView(
            [locationData?.latitude || 20, locationData?.longitude || 0],
            6
        );
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(this.map);
        
        // Add current location marker
        if (locationData) {
            this.addLocationMarker(locationData);
            this.currentLocation = locationData;
        }
        
        // Add weather overlay
        await this.addWeatherOverlay();
        
        // Add flood risk zones (simulated)
        this.addFloodRiskZones();
    }
    
    /**
     * Add location marker
     */
    addLocationMarker(locationData) {
        const marker = L.marker([locationData.latitude, locationData.longitude])
            .addTo(this.map)
            .bindPopup(`
                <div class="map-popup">
                    <h3>${locationData.city || 'Your Location'}</h3>
                    <p>${locationData.formattedAddress || `${locationData.latitude.toFixed(4)}, ${locationData.longitude.toFixed(4)}`}</p>
                </div>
            `);
        
        this.markers.push(marker);
        
        // Center map on location
        this.map.setView([locationData.latitude, locationData.longitude], 8);
    }
    
    /**
     * Add weather overlay (rainfall, wind, etc.)
     */
    async addWeatherOverlay() {
        // Using OpenWeatherMap free tile layer for weather data
        // Note: In production, you'd want to use a proper API key
        
        // Rainfall layer
        try {
            const rainLayer = L.tileLayer(
                'https://tile.openweathermap.org/map/precipipation_new/{z}/{x}/{y}.png?appid=YOUR_API_KEY',
                {
                    opacity: 0.5,
                    attribution: 'Weather data © OpenWeatherMap'
                }
            );
            
            // Only add if API key is available (commented out for demo)
            // rainLayer.addTo(this.map);
            // this.weatherLayer = rainLayer;
            
            console.log('Weather overlay ready (add API key to enable)');
        } catch (error) {
            console.warn('Could not add weather overlay:', error);
        }
    }
    
    /**
     * Add simulated flood risk zones
     */
    addFloodRiskZones() {
        // Simulated flood risk zones (in production, use real flood data)
        const floodZones = [
            {
                center: [this.currentLocation?.latitude || 20, this.currentLocation?.longitude || 0],
                radius: 20000,
                color: '#FF4757',
                fillColor: 'rgba(255, 71, 87, 0.2)',
                risk: 'High'
            },
            {
                center: [(this.currentLocation?.latitude || 20) + 0.1, (this.currentLocation?.longitude || 0) + 0.1],
                radius: 15000,
                color: '#FFB830',
                fillColor: 'rgba(255, 184, 48, 0.2)',
                risk: 'Moderate'
            }
        ];
        
        floodZones.forEach(zone => {
            const circle = L.circle(zone.center, {
                color: zone.color,
                fillColor: zone.fillColor,
                fillOpacity: 0.5,
                radius: zone.radius
            }).addTo(this.map);
            
            circle.bindPopup(`
                <div class="map-popup">
                    <h3>Flood Risk Zone</h3>
                    <p><strong>Risk Level:</strong> ${zone.risk}</p>
                    <p><strong>Radius:</strong> ${(zone.radius / 1000).toFixed(1)} km</p>
                </div>
            `);
            
            this.markers.push(circle);
        });
    }
    
    /**
     * Add shelter markers
     */
    addShelterMarkers(shelters) {
        shelters.forEach(shelter => {
            const marker = L.marker([shelter.latitude, shelter.longitude], {
                icon: L.divIcon({
                    className: 'shelter-marker',
                    html: `
                        <div style="
                            background: #2ED573;
                            color: white;
                            padding: 8px 12px;
                            border-radius: 4px;
                            font-size: 12px;
                            font-weight: bold;
                            white-space: nowrap;
                        ">
                            🏠 Shelter
                        </div>
                    `
                })
            })
                .addTo(this.map)
                .bindPopup(`
                    <div class="map-popup">
                        <h3>${shelter.name}</h3>
                        <p>${shelter.address}</p>
                        <p><strong>Capacity:</strong> ${shelter.capacity || 'Unknown'}</p>
                        <p><strong>Status:</strong> ${shelter.status || 'Open'}</p>
                    </div>
                `);
            
            this.markers.push(marker);
        });
    }
    
    /**
     * Add weather station markers
     */
    addWeatherStationMarkers(stations) {
        stations.forEach(station => {
            const marker = L.marker([station.latitude, station.longitude], {
                icon: L.divIcon({
                    className: 'weather-station-marker',
                    html: `
                        <div style="
                            background: #00D4FF;
                            color: #0A1628;
                            padding: 8px 12px;
                            border-radius: 4px;
                            font-size: 12px;
                            font-weight: bold;
                            white-space: nowrap;
                        ">
                            🌡️ ${station.temperature}°C
                        </div>
                    `
                })
            })
                .addTo(this.map)
                .bindPopup(`
                    <div class="map-popup">
                        <h3>${station.name}</h3>
                        <p><strong>Temperature:</strong> ${station.temperature}°C</p>
                        <p><strong>Humidity:</strong> ${station.humidity}%</p>
                        <p><strong>Wind:</strong> ${station.windSpeed} km/h</p>
                        <p><strong>Rainfall:</strong> ${station.rainfall} mm</p>
                    </div>
                `);
            
            this.markers.push(marker);
        });
    }
    
    /**
     * Clear all markers
     */
    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }
    
    /**
     * Fit map to show all markers
     */
    fitToMarkers() {
        if (this.markers.length > 0) {
            const group = L.featureGroup(this.markers);
            this.map.fitBounds(group.getBounds().pad(0.1));
        }
    }
    
    /**
     * Set map view
     */
    setView(latitude, longitude, zoom = 10) {
        this.map.setView([latitude, longitude], zoom);
    }
    
    /**
     * Get map bounds
     */
    getBounds() {
        return this.map.getBounds();
    }
    
    /**
     * Add click handler
     */
    onMapClick(callback) {
        this.map.on('click', (event) => {
            callback({
                latitude: event.latlng.lat,
                longitude: event.latlng.lng
            });
        });
    }
    
    /**
     * Search for location on map
     */
    async searchLocation(query) {
        try {
            const { GeolocationService } = await import('./geolocation.js');
            const geoService = new GeolocationService();
            const results = await geoService.searchLocation(query);
            
            if (results.length > 0) {
                const location = results[0];
                this.setView(location.latitude, location.longitude, 12);
                
                // Add marker for searched location
                const marker = L.marker([location.latitude, location.longitude])
                    .addTo(this.map)
                    .bindPopup(`
                        <div class="map-popup">
                            <h3>${location.displayName}</h3>
                        </div>
                    `);
                
                this.markers.push(marker);
                
                return location;
            }
        } catch (error) {
            console.error('Location search error:', error);
        }
        
        return null;
    }
    
    /**
     * Get user's current location and center map
     */
    async centerOnUserLocation() {
        try {
            const { GeolocationService } = await import('./geolocation.js');
            const geoService = new GeolocationService();
            const location = await geoService.getCurrentLocation();
            
            if (location) {
                this.setView(location.latitude, location.longitude, 12);
                this.addLocationMarker(location);
                this.currentLocation = location;
            }
        } catch (error) {
            console.error('Error getting user location:', error);
        }
    }
    
    /**
     * Add custom layer control
     */
    addLayerControl() {
        const baseLayers = {
            'Street Map': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }),
            'Satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri'
            }),
            'Terrain': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
                attribution: 'Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap'
            })
        };
        
        const overlayLayers = {
            'Flood Risk Zones': L.layerGroup(this.markers.filter(m => m instanceof L.Circle))
        };
        
        L.control.layers(baseLayers, overlayLayers).addTo(this.map);
    }
    
    /**
     * Add scale control
     */
    addScaleControl() {
        L.control.scale({
            imperial: false,
            metric: true
        }).addTo(this.map);
    }
    
    /**
     * Enable user location on map
     */
    enableUserLocation() {
        if (navigator.geolocation) {
            const locationMarker = L.marker([], {
                icon: L.divIcon({
                    className: 'user-location-marker',
                    html: `
                        <div style="
                            background: #00D4FF;
                            border: 3px solid white;
                            border-radius: 50%;
                            width: 20px;
                            height: 20px;
                            box-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
                        "></div>
                    `
                })
            });
            
            navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    locationMarker.setLatLng([latitude, longitude]);
                    
                    if (!this.markers.includes(locationMarker)) {
                        locationMarker.addTo(this.map);
                        this.markers.push(locationMarker);
                    }
                },
                (error) => {
                    console.error('Geolocation error:', error);
                },
                {
                    enableHighAccuracy: true
                }
            );
        }
    }
    
    /**
     * Destroy map instance
     */
    destroy() {
        if (this.map) {
            this.map.remove();
            this.map = null;
            this.markers = [];
        }
    }
}

export default MapService;
