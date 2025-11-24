import { CONSTANTS } from '../data/gameData.js';

export const initialState = {
    loc: 0,
    money: 0,
    reputation: 0,
    totalLocGenerated: 0,
    lifetimeEarnings: 0, // For prestige
    level: 1,
    xp: 0, // Current level XP
    sp: 0,
    
    clickPowerBase: 1,
    autoLocBase: 0,
    passiveIncomeBase: 0,

    officeId: 0,
    prestigeMultiplier: 1, // From "Rebirth"
    
    upgradeLevels: {}, 
    securityLevels: {},
    employees: {}, 
    unlockedSkills: [],
    unlockedPanels: ['dev', 'system'], // Default unlocked tabs
    
    hacksCompleted: 0,
    
    settings: {
        sound: true,
        particles: true
    },

    lastSaveTime: Date.now()
};

export let gameState = JSON.parse(JSON.stringify(initialState));

export function loadGame() {
    const saved = localStorage.getItem('devClickerSave_v2');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            gameState = { ...initialState, ...parsed };
            // Merge deep objects if necessary
            gameState.upgradeLevels = { ...initialState.upgradeLevels, ...parsed.upgradeLevels };
            gameState.employees = { ...initialState.employees, ...parsed.employees };
            gameState.unlockedSkills = parsed.unlockedSkills || [];
            gameState.unlockedPanels = parsed.unlockedPanels || ['dev', 'system'];
        } catch (e) {
            console.error("Save file corrupted", e);
        }
    }
}

export function saveGame() {
    gameState.lastSaveTime = Date.now();
    localStorage.setItem('devClickerSave_v2', JSON.stringify(gameState));
}

export function resetGame(hard = false) {
    if (hard) {
        localStorage.removeItem('devClickerSave_v2');
        location.reload();
    } else {
        // Prestige Reset
        const bonus = calculatePrestigeBonus();
        const newPrestige = gameState.prestigeMultiplier + bonus;
        
        gameState = JSON.parse(JSON.stringify(initialState));
        gameState.prestigeMultiplier = newPrestige;
        gameState.officeId = 0; // Back to garage
        saveGame();
        location.reload();
    }
}

export function calculatePrestigeBonus() {
    // Simple formula: 1 point per 1M lifetime earnings * CONSTANT
    return Math.floor(gameState.lifetimeEarnings / 1000000) * CONSTANTS.PRESTIGE_REFUND;
}
