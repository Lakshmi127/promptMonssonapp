/**
 * MonsoonGuard AI - PDF Exporter
 * Generates downloadable PDF reports for preparedness plans
 */

class PDFExporter {
    constructor() {
        // Using browser's print functionality for PDF generation
        // In production, you might use a library like jsPDF or html2pdf
    }
    
    /**
     * Export preparedness plan as PDF
     */
    async exportPreparednessPlan(profile, weatherData) {
        try {
            // Generate HTML content for the PDF
            const htmlContent = this.generatePlanHTML(profile, weatherData);
            
            // Create a new window for printing
            const printWindow = window.open('', '_blank');
            
            if (printWindow) {
                printWindow.document.write(this.getPrintTemplate(htmlContent));
                printWindow.document.close();
                
                // Wait for content to load, then print
                printWindow.onload = function() {
                    printWindow.print();
                };
            } else {
                throw new Error('Failed to open print window. Please allow popups for this site.');
            }
        } catch (error) {
            console.error('Error exporting PDF:', error);
            throw error;
        }
    }
    
    /**
     * Export checklist as PDF
     */
    async exportChecklist(checklistData) {
        try {
            const htmlContent = this.generateChecklistHTML(checklistData);
            
            const printWindow = window.open('', '_blank');
            
            if (printWindow) {
                printWindow.document.write(this.getPrintTemplate(htmlContent));
                printWindow.document.close();
                
                printWindow.onload = function() {
                    printWindow.print();
                };
            } else {
                throw new Error('Failed to open print window');
            }
        } catch (error) {
            console.error('Error exporting checklist PDF:', error);
            throw error;
        }
    }
    
    /**
     * Generate HTML for preparedness plan
     */
    generatePlanHTML(profile, weatherData) {
        const date = new Date().toLocaleDateString();
        const location = profile?.location || 'Your Location';
        
        let html = `
            <div class="pdf-header">
                <h1>MonsoonGuard AI Preparedness Plan</h1>
                <div class="pdf-meta">
                    <p><strong>Date:</strong> ${date}</p>
                    <p><strong>Location:</strong> ${location}</p>
                </div>
            </div>
            
            <div class="pdf-section">
                <h2>Profile Summary</h2>
                <ul>
                    <li><strong>Family Size:</strong> ${profile?.familySize || 'Not specified'}</li>
                    <li><strong>Special Needs:</strong> ${profile?.specialNeeds?.join(', ') || 'None'}</li>
                    <li><strong>Housing Type:</strong> ${profile?.housing || 'Not specified'}</li>
                </ul>
            </div>
        `;
        
        if (weatherData) {
            html += `
                <div class="pdf-section">
                    <h2>Current Weather Conditions</h2>
                    <ul>
                        <li><strong>Temperature:</strong> ${weatherData.current?.temperature_2m || 'N/A'}°C</li>
                        <li><strong>Humidity:</strong> ${weatherData.current?.relative_humidity_2m || 'N/A'}%</li>
                        <li><strong>Wind Speed:</strong> ${weatherData.current?.wind_speed_10m || 'N/A'} km/h</li>
                        <li><strong>Precipitation:</strong> ${weatherData.current?.precipitation || 'N/A'} mm</li>
                    </ul>
                </div>
            `;
        }
        
        html += `
            <div class="pdf-section">
                <h2>Before Monsoon - Preparation Checklist</h2>
                <ul>
                    <li>Inspect and repair roof leaks, cracks, and drainage systems</li>
                    <li>Clear gutters and downspouts of debris</li>
                    <li>Install flood barriers or sandbags if in flood-prone area</li>
                    <li>Secure outdoor furniture and loose items</li>
                    <li>Check electrical systems and elevate appliances if needed</li>
                    <li>Stock non-perishable food for 7 days</li>
                    <li>Store drinking water (15 liters per person)</li>
                    <li>Prepare first aid kit with medications</li>
                    <li>Keep flashlights, batteries, and portable charger</li>
                    <li>Pack important documents in waterproof bags</li>
                    <li>Save emergency contacts in phone</li>
                    <li>Identify local emergency shelters</li>
                    <li>Establish family meeting point</li>
                    <li>Download offline maps and emergency apps</li>
                </ul>
            </div>
            
            <div class="pdf-section">
                <h2>During Monsoon - Safety Guidelines</h2>
                <ul>
                    <li>Stay indoors and away from windows</li>
                    <li>Monitor weather alerts and official updates</li>
                    <li>Avoid flooded areas and fast-moving water</li>
                    <li>Unplug electrical appliances if flooding is likely</li>
                    <li>Keep emergency kit accessible</li>
                    <li>Do not attempt to drive through flooded roads</li>
                    <li>If driving, reduce speed and increase following distance</li>
                    <li>Avoid bridges and low-lying areas</li>
                    <li>Pull over safely if visibility is poor</li>
                    <li>Keep car emergency kit ready</li>
                    <li>Stay on higher floors if ground floor floods</li>
                    <li>Use stairs, not elevators, during power outages</li>
                    <li>Keep away from electrical outlets and appliances</li>
                    <li>Use battery-powered lights instead of candles</li>
                    <li>Maintain ventilation to prevent mold</li>
                </ul>
            </div>
            
            <div class="pdf-section">
                <h2>After Monsoon - Recovery Steps</h2>
                <ul>
                    <li>Inspect for structural damage before re-entering</li>
                    <li>Check for gas leaks and electrical damage</li>
                    <li>Document damage with photos for insurance</li>
                    <li>Begin drying out flooded areas immediately</li>
                    <li>Disinfect surfaces to prevent mold</li>
                    <li>Remove water-damaged items promptly</li>
                    <li>Use dehumidifiers and fans to dry spaces</li>
                    <li>Wear protective gear during cleanup</li>
                    <li>Test water quality before drinking</li>
                    <li>Check food supplies for contamination</li>
                    <li>Contact insurance company to file claims</li>
                    <li>Keep all receipts for emergency purchases</li>
                    <li>Apply for disaster assistance if available</li>
                    <li>Prioritize critical repairs first</li>
                    <li>Budget for long-term recovery needs</li>
                </ul>
            </div>
            
            <div class="pdf-section">
                <h2>Emergency Contacts</h2>
                <ul>
                    <li><strong>Emergency Services:</strong> 911</li>
                    <li><strong>Fire Department:</strong> 101</li>
                    <li><strong>Ambulance:</strong> 102</li>
                    <li><strong>Disaster Management:</strong> 108</li>
                </ul>
            </div>
            
            <div class="pdf-footer">
                <p>Generated by MonsoonGuard AI - Global Monsoon Preparedness Platform</p>
                <p>For the most current information, visit the app or check local weather services.</p>
            </div>
        `;
        
        return html;
    }
    
    /**
     * Generate HTML for checklist
     */
    generateChecklistHTML(checklistData) {
        const date = new Date().toLocaleDateString();
        
        let html = `
            <div class="pdf-header">
                <h1>MonsoonGuard Emergency Checklist</h1>
                <p><strong>Date:</strong> ${date}</p>
            </div>
        `;
        
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        const categoryNames = {
            food: 'Food & Water',
            medical: 'Medical Supplies',
            documents: 'Documents',
            shelter: 'Shelter & Safety',
            communication: 'Communication',
            emergency: 'Emergency Kit'
        };
        
        categories.forEach(category => {
            const items = checklistData[category] || [];
            const completed = items.filter(item => item.completed).length;
            const total = items.length;
            
            html += `
                <div class="pdf-section">
                    <h2>${categoryNames[category]} (${completed}/${total} completed)</h2>
                    <ul>
                        ${items.map(item => `
                            <li>
                                <input type="checkbox" ${item.completed ? 'checked' : ''} disabled>
                                ${item.text}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        });
        
        html += `
            <div class="pdf-footer">
                <p>Generated by MonsoonGuard AI - Global Monsoon Preparedness Platform</p>
            </div>
        `;
        
        return html;
    }
    
    /**
     * Get print template with styles
     */
    getPrintTemplate(content) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>MonsoonGuard AI - Preparedness Plan</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    
                    body {
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        font-size: 12pt;
                        line-height: 1.6;
                        color: #333;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 40px;
                    }
                    
                    .pdf-header {
                        text-align: center;
                        margin-bottom: 40px;
                        padding-bottom: 20px;
                        border-bottom: 2px solid #00D4FF;
                    }
                    
                    .pdf-header h1 {
                        font-size: 24pt;
                        color: #0A1628;
                        margin-bottom: 10px;
                    }
                    
                    .pdf-meta p {
                        font-size: 10pt;
                        color: #666;
                        margin: 5px 0;
                    }
                    
                    .pdf-section {
                        margin-bottom: 30px;
                    }
                    
                    .pdf-section h2 {
                        font-size: 16pt;
                        color: #0A1628;
                        margin-bottom: 15px;
                        padding-bottom: 5px;
                        border-bottom: 1px solid #ddd;
                    }
                    
                    .pdf-section ul {
                        list-style: none;
                        padding-left: 0;
                    }
                    
                    .pdf-section li {
                        padding: 8px 0;
                        padding-left: 25px;
                        position: relative;
                    }
                    
                    .pdf-section li::before {
                        content: "✓";
                        position: absolute;
                        left: 0;
                        color: #00D4FF;
                        font-weight: bold;
                    }
                    
                    .pdf-section input[type="checkbox"] {
                        margin-right: 10px;
                    }
                    
                    .pdf-footer {
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        text-align: center;
                        font-size: 9pt;
                        color: #666;
                    }
                    
                    @media print {
                        body {
                            padding: 20px;
                        }
                        
                        .pdf-section {
                            page-break-inside: avoid;
                        }
                    }
                </style>
            </head>
            <body>
                ${content}
            </body>
            </html>
        `;
    }
    
    /**
     * Export as plain text
     */
    exportAsText(content, filename = 'monsoonguard-plan.txt') {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    /**
     * Export as JSON
     */
    exportAsJSON(data, filename = 'monsoonguard-data.json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

export default PDFExporter;
