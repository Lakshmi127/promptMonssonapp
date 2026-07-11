/**
 * MonsoonGuard AI - Checklist Manager
 * Handles interactive emergency checklists with progress tracking
 */

class ChecklistManager {
    constructor() {
        this.checklists = {};
        this.defaultChecklists = this.getDefaultChecklists();
        this.storage = null;
    }
    
    /**
     * Initialize checklist manager
     */
    async initialize() {
        try {
            const { StorageManager } = await import('./storage.js');
            this.storage = new StorageManager();
            
            // Load saved checklists
            const savedItems = await this.storage.getAllChecklistItems();
            
            // Organize by category
            savedItems.forEach(item => {
                if (!this.checklists[item.category]) {
                    this.checklists[item.category] = [];
                }
                this.checklists[item.category].push(item);
            });
            
            // Render checklists
            this.renderAllChecklists();
        } catch (error) {
            console.error('Error initializing checklists:', error);
            // Use default checklists if storage fails
            this.checklists = this.defaultChecklists;
            this.renderAllChecklists();
        }
    }
    
    /**
     * Get default checklist items
     */
    getDefaultChecklists() {
        return {
            food: [
                { id: 'food-1', category: 'food', text: 'Stock non-perishable food (7-day supply)', completed: false },
                { id: 'food-2', category: 'food', text: 'Store drinking water (15 liters per person)', completed: false },
                { id: 'food-3', category: 'food', text: 'Manual can opener', completed: false },
                { id: 'food-4', category: 'food', text: 'Energy bars and dried fruits', completed: false },
                { id: 'food-5', category: 'food', text: 'Comfort foods (chocolate, cookies)', completed: false },
                { id: 'food-6', category: 'food', text: 'Baby food/formula (if applicable)', completed: false },
                { id: 'food-7', category: 'food', text: 'Pet food (if applicable)', completed: false },
                { id: 'food-8', category: 'food', text: 'Waterproof food containers', completed: false }
            ],
            medical: [
                { id: 'medical-1', category: 'medical', text: 'First aid kit with bandages and antiseptics', completed: false },
                { id: 'medical-2', category: 'medical', text: 'Prescription medications (2-week supply)', completed: false },
                { id: 'medical-3', category: 'medical', text: 'Pain relievers and fever reducers', completed: false },
                { id: 'medical-4', category: 'medical', text: 'Anti-diarrheal medications', completed: false },
                { id: 'medical-5', category: 'medical', text: 'Thermometer', completed: false },
                { id: 'medical-6', category: 'medical', text: 'Medical gloves and masks', completed: false },
                { id: 'medical-7', category: 'medical', text: 'Medical history copies', completed: false },
                { id: 'medical-8', category: 'medical', text: 'Emergency contact information', completed: false }
            ],
            documents: [
                { id: 'docs-1', category: 'documents', text: 'ID documents (passport, driver\'s license)', completed: false },
                { id: 'docs-2', category: 'documents', text: 'Insurance policies (home, health, vehicle)', completed: false },
                { id: 'docs-3', category: 'documents', text: 'Property deeds and rental agreements', completed: false },
                { id: 'docs-4', category: 'documents', text: 'Medical records and prescriptions', completed: false },
                { id: 'docs-5', category: 'documents', text: 'Birth certificates and marriage certificates', completed: false },
                { id: 'docs-6', category: 'documents', text: 'Bank account information', completed: false },
                { id: 'docs-7', category: 'documents', text: 'Waterproof document bags', completed: false },
                { id: 'docs-8', category: 'documents', text: 'Digital copies on USB drive', completed: false }
            ],
            shelter: [
                { id: 'shelter-1', category: 'shelter', text: 'Identify nearest emergency shelter locations', completed: false },
                { id: 'shelter-2', category: 'shelter', text: 'Plan evacuation routes from home', completed: false },
                { id: 'shelter-3', category: 'shelter', text: 'Sleeping bags or blankets', completed: false },
                { id: 'shelter-4', category: 'shelter', text: 'Portable tent or tarp', completed: false },
                { id: 'shelter-5', category: 'shelter', text: 'Mosquito repellent and netting', completed: false },
                { id: 'shelter-6', category: 'shelter', text: 'Plastic sheeting for repairs', completed: false },
                { id: 'shelter-7', category: 'shelter', text: 'Rope and duct tape', completed: false },
                { id: 'shelter-8', category: 'shelter', text: 'Emergency whistle', completed: false }
            ],
            communication: [
                { id: 'comm-1', category: 'communication', text: 'Charge all devices fully before storm', completed: false },
                { id: 'comm-2', category: 'communication', text: 'Pack portable power banks', completed: false },
                { id: 'comm-3', category: 'communication', text: 'Battery-powered radio', completed: false },
                { id: 'comm-4', category: 'communication', text: 'Emergency contact list', completed: false },
                { id: 'comm-5', category: 'communication', text: 'Car charger for phones', completed: false },
                { id: 'comm-6', category: 'communication', text: 'Solar charger (if available)', completed: false },
                { id: 'comm-7', category: 'communication', text: 'Emergency broadcast station list', completed: false },
                { id: 'comm-8', category: 'communication', text: 'Family check-in schedule', completed: false }
            ],
            emergency: [
                { id: 'emergency-1', category: 'emergency', text: 'Flashlight with extra batteries', completed: false },
                { id: 'emergency-2', category: 'emergency', text: 'Multi-tool or Swiss army knife', completed: false },
                { id: 'emergency-3', category: 'emergency', text: 'Waterproof matches and lighters', completed: false },
                { id: 'emergency-4', category: 'emergency', text: 'Candles with holders', completed: false },
                { id: 'emergency-5', category: 'emergency', text: 'Emergency blanket', completed: false },
                { id: 'emergency-6', category: 'emergency', text: 'Work gloves', completed: false },
                { id: 'emergency-7', category: 'emergency', text: 'Dust masks', completed: false },
                { id: 'emergency-8', category: 'emergency', text: 'Plastic bags for waste', completed: false }
            ]
        };
    }
    
    /**
     * Render all checklists
     */
    renderAllChecklists() {
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        
        categories.forEach(category => {
            this.renderChecklist(category);
        });
    }
    
    /**
     * Render a specific checklist
     */
    renderChecklist(category) {
        const container = document.getElementById(`checklist-${category}`);
        if (!container) return;
        
        const items = this.checklists[category] || this.defaultChecklists[category] || [];
        
        container.innerHTML = items.map(item => `
            <li class="checklist-item ${item.completed ? 'completed' : ''}" data-id="${item.id}">
                <input 
                    type="checkbox" 
                    id="${item.id}" 
                    ${item.completed ? 'checked' : ''}
                    data-category="${category}"
                >
                <span>${item.text}</span>
            </li>
        `).join('');
        
        // Add event listeners
        container.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleItemToggle(e));
        });
        
        // Update progress
        this.updateProgress(category);
    }
    
    /**
     * Handle item toggle
     */
    async handleItemToggle(event) {
        const checkbox = event.target;
        const itemId = checkbox.id;
        const category = checkbox.dataset.category;
        const completed = checkbox.checked;
        
        // Update local state
        const item = this.checklists[category]?.find(i => i.id === itemId);
        if (item) {
            item.completed = completed;
        } else {
            // Add to local state if not present
            if (!this.checklists[category]) {
                this.checklists[category] = [];
            }
            const defaultItem = this.defaultChecklists[category]?.find(i => i.id === itemId);
            if (defaultItem) {
                this.checklists[category].push({ ...defaultItem, completed });
            }
        }
        
        // Update UI
        const listItem = checkbox.closest('.checklist-item');
        if (listItem) {
            listItem.classList.toggle('completed', completed);
        }
        
        // Update progress
        this.updateProgress(category);
        
        // Save to storage
        if (this.storage) {
            try {
                await this.storage.saveChecklistItem({
                    id: itemId,
                    category,
                    text: item?.text || defaultItem?.text,
                    completed
                });
            } catch (error) {
                console.error('Error saving checklist item:', error);
            }
        }
    }
    
    /**
     * Update progress bar for a category
     */
    updateProgress(category) {
        const progressBar = document.getElementById(`progress-${category}`);
        if (!progressBar) return;
        
        const items = this.checklists[category] || this.defaultChecklists[category] || [];
        const completed = items.filter(item => item.completed).length;
        const total = items.length;
        const percentage = total > 0 ? (completed / total) * 100 : 0;
        
        progressBar.style.width = `${percentage}%`;
    }
    
    /**
     * Get overall progress across all categories
     */
    getOverallProgress() {
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        let totalItems = 0;
        let completedItems = 0;
        
        categories.forEach(category => {
            const items = this.checklists[category] || this.defaultChecklists[category] || [];
            totalItems += items.length;
            completedItems += items.filter(item => item.completed).length;
        });
        
        return {
            total: totalItems,
            completed: completedItems,
            percentage: totalItems > 0 ? (completedItems / totalItems) * 100 : 0
        };
    }
    
    /**
     * Reset a checklist category
     */
    async resetChecklist(category) {
        const items = this.checklists[category] || [];
        
        items.forEach(item => {
            item.completed = false;
        });
        
        // Re-render
        this.renderChecklist(category);
        
        // Save to storage
        if (this.storage) {
            try {
                for (const item of items) {
                    await this.storage.saveChecklistItem(item);
                }
            } catch (error) {
                console.error('Error resetting checklist:', error);
            }
        }
    }
    
    /**
     * Reset all checklists
     */
    async resetAllChecklists() {
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        
        for (const category of categories) {
            await this.resetChecklist(category);
        }
    }
    
    /**
     * Generate AI-powered checklist based on profile
     */
    async generatePersonalizedChecklist(profile) {
        if (!profile) {
            console.warn('No profile provided for personalized checklist');
            return;
        }
        
        try {
            const { AIEngine } = await import('./ai-engine.js');
            const aiEngine = new AIEngine(profile.apiKey);
            
            const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
            
            for (const category of categories) {
                const aiItems = await aiEngine.generateChecklist(category, profile);
                
                // Parse AI response and add to checklist
                const parsedItems = this.parseAIResponse(aiItems, category);
                
                if (parsedItems.length > 0) {
                    this.checklists[category] = parsedItems;
                    this.renderChecklist(category);
                    
                    // Save to storage
                    if (this.storage) {
                        for (const item of parsedItems) {
                            await this.storage.saveChecklistItem(item);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error generating personalized checklist:', error);
        }
    }
    
    /**
     * Parse AI response for checklist items
     */
    parseAIResponse(response, category) {
        const lines = response.split('\n').filter(line => line.trim());
        const items = [];
        
        lines.forEach((line, index) => {
            // Remove bullet points and numbers
            const text = line.replace(/^[-*•]\s*/, '').replace(/^\d+\.\s*/, '').trim();
            
            if (text) {
                items.push({
                    id: `${category}-ai-${index}`,
                    category,
                    text,
                    completed: false
                });
            }
        });
        
        return items;
    }
    
    /**
     * Export checklist as text
     */
    exportAsText() {
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        let text = 'MonsoonGuard Emergency Checklist\n';
        text += '================================\n\n';
        
        categories.forEach(category => {
            const items = this.checklists[category] || this.defaultChecklists[category] || [];
            const completed = items.filter(item => item.completed).length;
            const total = items.length;
            
            text += `${category.charAt(0).toUpperCase() + category.slice(1)} (${completed}/${total} completed)\n`;
            text += '--------------------------------\n';
            
            items.forEach(item => {
                const status = item.completed ? '[x]' : '[ ]';
                text += `${status} ${item.text}\n`;
            });
            
            text += '\n';
        });
        
        return text;
    }
    
    /**
     * Get checklist summary
     */
    getSummary() {
        const categories = ['food', 'medical', 'documents', 'shelter', 'communication', 'emergency'];
        const summary = {};
        
        categories.forEach(category => {
            const items = this.checklists[category] || this.defaultChecklists[category] || [];
            const completed = items.filter(item => item.completed).length;
            const total = items.length;
            
            summary[category] = {
                completed,
                total,
                percentage: total > 0 ? (completed / total) * 100 : 0
            };
        });
        
        return summary;
    }
}

export default ChecklistManager;
