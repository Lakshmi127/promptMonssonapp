import { describe, test, expect, vi, beforeEach } from 'vitest';

// Mock storage.js to prevent IndexedDB errors in Node
vi.mock('../js/storage.js', () => {
    return {
        default: class MockStorageManager {
            async getAllChecklistItems() {
                return [
                    { id: 'food-1', category: 'food', text: 'Stock non-perishable food (7-day supply)', completed: true }
                ];
            }
            async saveChecklistItem() {
                return {};
            }
        }
    };
});

import ChecklistManager from '../js/checklist.js';

describe('ChecklistManager', () => {
    let manager;

    beforeEach(async () => {
        // Mock DOM elements required by checklist.js
        document.body.innerHTML = `
            <div id="checklist-food"></div>
            <div id="checklist-medical"></div>
            <div id="checklist-documents"></div>
            <div id="checklist-shelter"></div>
            <div id="checklist-communication"></div>
            <div id="checklist-emergency"></div>
            <div id="progress-food"></div>
            <div id="progress-medical"></div>
            <div id="progress-documents"></div>
            <div id="progress-shelter"></div>
            <div id="progress-communication"></div>
            <div id="progress-emergency"></div>
        `;
        manager = new ChecklistManager();
        await manager.initialize();
    });

    test('initializes default checklist items', () => {
        const defaults = manager.getDefaultChecklists();
        expect(defaults.food.length).toBeGreaterThan(0);
        expect(defaults.medical.length).toBeGreaterThan(0);
    });

    test('calculates progress correctly', () => {
        // Set checklist food items
        manager.checklists.food = [
            { id: 'food-1', category: 'food', text: 'Item 1', completed: true },
            { id: 'food-2', category: 'food', text: 'Item 2', completed: false }
        ];
        
        manager.updateProgress('food');
        const progressBar = document.getElementById('progress-food');
        expect(progressBar.style.width).toBe('50%');
    });

    test('calculates overall progress correctly', () => {
        manager.checklists.food = [
            { id: 'food-1', category: 'food', text: 'Item 1', completed: true }
        ];
        manager.checklists.medical = [
            { id: 'med-1', category: 'medical', text: 'Item 1', completed: true },
            { id: 'med-2', category: 'medical', text: 'Item 2', completed: false }
        ];
        
        const progress = manager.getOverallProgress();
        expect(progress.total).toBeGreaterThan(0);
        expect(progress.percentage).toBeLessThan(100);
    });

    test('parses AI response correctly into checklist items', () => {
        const aiResponse = "- Buy bottled water\n- Prepare medical kit\n3. Back up records";
        const parsed = manager.parseAIResponse(aiResponse, 'emergency');
        
        expect(parsed.length).toBe(3);
        expect(parsed[0].text).toBe('Buy bottled water');
        expect(parsed[0].category).toBe('emergency');
        expect(parsed[0].completed).toBe(false);
        expect(parsed[2].text).toBe('Back up records');
    });
});
