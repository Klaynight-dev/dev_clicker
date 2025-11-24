import { gameState, saveGame, loadGame, resetGame } from './core/gameState.js';
import { audioManager } from './core/audioManager.js';
import * as UI from './ui/uiManager.js';
import { CONSTANTS, UPGRADES, EMPLOYEES, SKILLS, OFFICES, MINIGAMES, FLAVOR_LOGS, HARDWARE, HACKS, SECURITY_CONTRACTS } from './data/gameData.js';

// --- GAME LOOP ---
const TICK_RATE = 100; // ms
let lastTick = Date.now();

function gameLoop() {
    const now = Date.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;

    // Calculate Production
    let autoLoc = 0;
    
    // Employee Production
    EMPLOYEES.forEach(e => {
        const count = gameState.employees[e.id] || 0;
        autoLoc += count * e.locPerSec;
    });

    // Apply Multipliers
    let globalMult = gameState.prestigeMultiplier;
    // Add hardware/skill multipliers here if implemented
    
    autoLoc *= globalMult;

    // Add to State
    const generated = autoLoc * dt;
    gameState.loc += generated;
    // gameState.money += generated; // REMOVED: Money comes from Deploy now
    gameState.totalLocGenerated += generated;
    gameState.lifetimeEarnings += generated; // Simplified: LOC = Money potential

    // Passive Income (Contracts)
    let passiveCash = 0;
    SECURITY_CONTRACTS.forEach(c => {
        const count = gameState.securityLevels[c.id] || 0;
        passiveCash += count * c.income;
    });
    if (passiveCash > 0) {
        gameState.money += passiveCash * dt;
        gameState.lifetimeEarnings += passiveCash * dt;
    }

    // Level Up Check
    checkLevelUp();

    // Mini-game Spawn
    if (Math.random() < (MINIGAMES.BUG_SMASHER.chance * dt)) {
        UI.spawnBug(() => {
            const bonus = autoLoc * MINIGAMES.BUG_SMASHER.rewardMultiplier;
            gameState.loc += bonus;
            UI.log(`Bug Smashed! +${Math.floor(bonus)} LOC`);
        });
    }

    // Random Flavor Logs
    if (Math.random() < 0.01) {
        const msg = FLAVOR_LOGS[Math.floor(Math.random() * FLAVOR_LOGS.length)];
        UI.log(msg);
    }

    // Update UI
    UI.updateUI(gameState);
    
    // Update Rates Display
    document.getElementById('display-loc-rate').innerText = `+${Math.floor(autoLoc)}/s`;
}

// --- ACTIONS ---

window.clickBtn = function() {
    // Audio: Keyboard sound for every interaction
    audioManager.play('keyboard');
    audioManager.startMusic(); // Ensure music is playing

    // Visual: Type code
    const lineCompleted = UI.renderCodeLine(); 

    // Logic: Only award LOC if line is finished
    if (lineCompleted) {
        let clickPower = gameState.clickPowerBase * gameState.prestigeMultiplier;
        
        gameState.loc += clickPower;
        // gameState.money += clickPower; // REMOVED: Money comes from Deploy now
        gameState.totalLocGenerated += clickPower;
        gameState.xp += clickPower; 
        
        // Optional: specific sound for line completion (Enter key)
        // audioManager.play('enter'); 
    }
    
    checkLevelUp();
    UI.updateUI(gameState);
    
    // Particle FX could go here
};

function checkLevelUp() {
    const xpReq = CONSTANTS.LEVEL_BASE_XP * Math.pow(CONSTANTS.LEVEL_EXPONENT, gameState.level - 1);
    if (gameState.xp >= xpReq) {
        gameState.level++;
        gameState.xp -= xpReq;
        gameState.sp++;
        audioManager.play('levelUp');
        UI.showToast(`Niveau ${gameState.level} atteint! +1 SP`, 'success');
        UI.log(`LEVEL UP! You are now level ${gameState.level}`);
    }
}

window.buyUpgrade = function(id) {
    const upg = UPGRADES.find(u => u.id === id);
    if (!upg) return;
    
    // Cost logic (scaling?)
    const cost = upg.cost; // Simple for now
    
    if (gameState.money >= cost) {
        gameState.money -= cost;
        gameState.upgradeLevels[id] = (gameState.upgradeLevels[id] || 0) + 1;
        
        // Apply Effect
        if (upg.type === 'click') gameState.clickPowerBase += upg.value;
        if (upg.type === 'auto') gameState.autoLocBase += upg.value; // Need to implement this in loop if not already
        if (upg.type === 'ui_unlock') {
            if (!gameState.unlockedPanels.includes(upg.unlockId)) {
                gameState.unlockedPanels.push(upg.unlockId);
                UI.showToast(`Onglet ${upg.name} débloqué !`, 'success');
                UI.initUI(); // Re-render to show tab and hide upgrade
            }
        }
        
        audioManager.play('upgrade');
        UI.updateUI(gameState);
        UI.initUI(); // Re-render to update levels
    }
};

window.buyEmployee = function(id) {
    const emp = EMPLOYEES.find(e => e.id === id);
    if (!emp) return;
    
    const count = gameState.employees[id] || 0;
    const cost = Math.floor(emp.cost * Math.pow(1.15, count));
    
    if (gameState.money >= cost) {
        gameState.money -= cost;
        gameState.employees[id] = count + 1;
        audioManager.play('success');
        UI.updateUI(gameState);
        // Re-render list to update costs
        UI.initUI(); 
    }
};

window.moveOffice = function(id) {
    const office = OFFICES.find(o => o.id === id);
    if (!office) return;
    
    if (gameState.money >= office.cost && gameState.level >= office.minLevel) {
        if (confirm(`Déménager vers ${office.name} ?\nCela va RÉINITIALISER votre progression (LOC, Argent, Employés) mais vous gagnerez un bonus x${office.bonus} permanent !`)) {
            // Prestige Reset
            gameState.loc = 0;
            gameState.money = 0;
            gameState.employees = {};
            gameState.upgradeLevels = {};
            gameState.officeId = id;
            gameState.prestigeMultiplier = office.bonus;
            
            audioManager.play('levelUp');
            UI.showToast(`Déménagement réussi ! Bonus x${office.bonus} actif.`, 'success');
            saveGame();
            UI.initUI();
        }
    }
};

window.buyHardware = function(id) {
    const hw = HARDWARE.find(h => h.id === id);
    if (!hw) return;
    
    // Check if already bought (Hardware is unique usually, or stackable?)
    // Assuming unique for now based on UI
    if (gameState.upgradeLevels[id]) return;

    if (gameState.money >= hw.cost) {
        gameState.money -= hw.cost;
        gameState.upgradeLevels[id] = 1;
        
        // Apply Effect
        if (hw.type === 'click') gameState.clickPowerBase *= hw.multiplier;
        if (hw.type === 'auto') gameState.autoLocBase *= hw.multiplier; // Need to handle this multiplier in loop
        if (hw.type === 'global') gameState.prestigeMultiplier *= hw.multiplier; // Stacking with prestige? Or separate global mult?
        
        audioManager.play('upgrade');
        UI.showToast(`${hw.name} installé !`, 'success');
        UI.updateUI(gameState);
        UI.initUI(); // Re-render to show bought state
    }
};

window.startHack = function(id) {
    const hack = HACKS.find(h => h.id === id);
    if (!hack) return;
    
    if (gameState.loc >= hack.costLoc) {
        gameState.loc -= hack.costLoc;
        
        UI.showToast(`Hack ${hack.name} lancé...`, 'info');
        
        setTimeout(() => {
            const success = Math.random() * 100 > hack.risk;
            if (success) {
                gameState.money += hack.reward;
                gameState.hacksCompleted++;
                audioManager.play('success');
                UI.showToast(`Hack Réussi ! +$${hack.reward}`, 'success');
            } else {
                audioManager.play('error');
                UI.showToast(`Hack Échoué... Vous avez été repéré.`, 'error');
            }
            UI.updateUI(gameState);
        }, hack.time);
        
        UI.updateUI(gameState);
    }
};

window.buySecurity = function(id) {
    const sec = SECURITY_CONTRACTS.find(s => s.id === id);
    if (!sec) return;
    
    if (gameState.money >= sec.costCash) {
        gameState.money -= sec.costCash;
        gameState.securityLevels[id] = (gameState.securityLevels[id] || 0) + 1;
        
        // Passive Income Logic needs to be added to Game Loop
        
        audioManager.play('success');
        UI.showToast(`Contrat ${sec.name} signé !`, 'success');
        UI.updateUI(gameState);
    }
};

window.deployProject = function() {
    if (gameState.loc >= 100) { // Minimum to deploy
        const bonus = Math.floor(gameState.loc * 0.5); // 50% bonus on top of what was already generated (since 1 LOC = $1 already)
        // Actually, let's make it a "Sell" action.
        // If 1 LOC = $1 is automatic, maybe Deploy is a "Big Release" that gives a chunk of money based on LOC accumulated?
        // Let's say Deploy consumes LOC and gives Money * 1.5
        
        const moneyEarned = Math.floor(gameState.loc * 1.5);
        gameState.money += moneyEarned;
        gameState.lifetimeEarnings += moneyEarned;
        
        const oldLoc = gameState.loc;
        gameState.loc = 0; // Reset LOC for next project
        
        audioManager.play('success'); // Or a specific deploy sound
        UI.showToast(`Projet Déployé ! +$${moneyEarned.toLocaleString()} (x1.5 Bonus)`, 'success');
        UI.log(`Deployed project with ${Math.floor(oldLoc)} LOC.`);
        
        UI.updateUI(gameState);
    } else {
        UI.showToast("Pas assez de code pour déployer (Min: 100 LOC)", 'warning');
    }
};

// --- INITIALIZATION ---

window.onload = () => {
    loadGame();
    UI.initUI();
    
    // Bind Clicker
    document.getElementById('btn-clicker').onclick = window.clickBtn;
    
    // Bind Deploy
    const btnDeploy = document.getElementById('btn-deploy');
    if (btnDeploy) {
        btnDeploy.onclick = window.deployProject;
    }

    // Bind Keyboard (Hacker Typer Effect)
    document.addEventListener('keydown', (e) => {
        // Ignore if user is typing in an input or holding modifier keys
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        
        // Only trigger on printable characters or Enter/Space
        if (e.key.length === 1 || e.key === 'Enter' || e.key === ' ') {
            window.clickBtn();
            
            // Add a visual press effect to the button
            const btn = document.getElementById('btn-clicker');
            btn.classList.add('scale-95', 'border-cyan-400/50');
            setTimeout(() => btn.classList.remove('scale-95', 'border-cyan-400/50'), 50);
        }
    });
    
    // Bind Save
    setInterval(saveGame, 30000);
    
    // Start Loop
    setInterval(gameLoop, TICK_RATE);
    
    console.log("Dev Clicker v3.0 Loaded");
};
