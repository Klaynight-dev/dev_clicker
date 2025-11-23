import { OFFICES, UPGRADES, HARDWARE, SKILLS, HACKS, SECURITY_CONTRACTS, SNIPPETS, FLAVOR_LOGS, EMPLOYEES, ACHIEVEMENTS } from './data.js';

// --- GAME STATE ---

const initialState = {
    loc: 0,
    money: 0,
    reputation: 0,
    totalLocGenerated: 0,
    level: 1,
    sp: 0,
    
    clickPowerBase: 1,
    autoLocBase: 0,
    passiveIncomeBase: 0,

    officeId: 0,
    
    upgradeLevels: {}, 
    securityLevels: {},
    employees: {}, // { id: count }

    purchasedHardware: [],
    unlockedSkills: [],
    unlockedAchievements: [],
    
    hacksCompleted: 0,
    
    skillMultipliers: { click: 1, auto: 1, money: 1, hack: 1 },
    
    lastSaveTime: Date.now()
};

let gameState = JSON.parse(JSON.stringify(initialState));

let activeHacks = [];
let overclockActive = false;
let overclockCooldown = 0;
let activeBug = null;
let activeTab = 'dev';
let saveInterval = null;

// --- UI REFERENCES ---
const els = {
    loc: document.getElementById('display-loc'),
    locRate: document.getElementById('display-loc-rate'),
    money: document.getElementById('display-money'),
    moneyRate: document.getElementById('display-money-rate'),
    level: document.getElementById('display-level'),
    sp: document.getElementById('display-sp'),
    xpBar: document.getElementById('xp-bar'),
    office: document.getElementById('display-office'),
    officeBuff: document.getElementById('display-office-buff'),
    btnOfficeUp: document.getElementById('btn-office-up'),
    logs: document.getElementById('logs-container'),
    clicker: document.getElementById('btn-clicker'),
    deploy: document.getElementById('btn-deploy'),
    overclock: document.getElementById('btn-overclock'),
    overclockBar: document.getElementById('overclock-bar'),
    overclockTimer: document.getElementById('overclock-timer'),
    saveStatus: document.getElementById('btn-save'),
    panels: {
        dev: document.getElementById('panel-dev'),
        employees: document.getElementById('panel-employees'),
        talents: document.getElementById('panel-talents'),
        hardware: document.getElementById('panel-hardware'),
        hack: document.getElementById('panel-hack'),
        security: document.getElementById('panel-security'),
        system: document.getElementById('panel-system'),
        achievements: document.getElementById('panel-achievements')
    },
    tabs: {
        talents: document.getElementById('tab-btn-talents'),
        hardware: document.getElementById('tab-btn-hardware')
    }
};

// --- CORE LOGIC ---

function initGame() {
    loadGame();
    
    if (Array.isArray(gameState.purchasedUpgrades)) gameState.purchasedUpgrades = null;
    if(!gameState.upgradeLevels) gameState.upgradeLevels = {};
    if(!gameState.employees) gameState.employees = {};
    if(!gameState.unlockedAchievements) gameState.unlockedAchievements = [];

    updateSkillModifiers(); 
    recalculateStats();
    updateOfficeUnlocks();
    renderAllTabs();
    initMatrix(); // Start Console FX
    
    saveInterval = setInterval(() => { saveGame(); }, 10000);
    setInterval(tick, 100);
    
    addLog("Système initialisé. Bon retour, Dev.", "success");
    if (window.lucide) window.lucide.createIcons();

    // Attach Event Listeners
    setupEventListeners();
}

function setupEventListeners() {
    els.clicker.onclick = handleClick;
    els.deploy.onclick = sellCode;
    els.overclock.onclick = toggleOverclock;
    document.getElementById('btn-reboot').onclick = prestigeReset;
    document.getElementById('btn-hard-reset').onclick = hardReset;

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const target = e.target.closest('.tab-btn');
            if (target) {
                const tabId = target.id.replace('tab-btn-', '');
                switchTab(tabId);
            }
        });
    });
}

function tick() {
    const mults = getMultipliers();
    const tickRate = 0.1;

    if (gameState.autoLocBase > 0) {
        const gain = (gameState.autoLocBase * mults.auto * mults.global) * tickRate;
        gameState.loc += gain;
        addXP(gain);
    }
    if (gameState.passiveIncomeBase > 0) {
        gameState.money += (gameState.passiveIncomeBase * mults.global) * tickRate;
    }

    if (overclockActive) {
        overclockCooldown += 1; 
        if (overclockCooldown >= 100) {
            overclockActive = false;
            addLog("Surchauffe terminée.", "warning");
        }
    } else if (overclockCooldown > 0) {
        overclockCooldown = Math.max(0, overclockCooldown - 0.5);
    }

    activeHacks = activeHacks.map(hack => {
        const step = 100 / (hack.time / 100);
        hack.progress += step;
        if (hack.progress >= 100 && !hack.completed) {
            completeHack(hack);
            return { ...hack, completed: true };
        }
        return hack;
    }).filter(h => !h.completed);

    // Events
    if (!activeBug && Math.random() < 0.005) spawnBug();
    if (Math.random() < 0.02) addFlavorLog(); // Random logs
    if (Math.random() < 0.002) spawnConsoleEvent(); // Mini game

    checkAchievements();
    updateUI();
}

function getMultipliers() {
    let officeMult = 1;
    if (gameState.officeId >= 3) officeMult *= 2;
    if (gameState.officeId >= 4) officeMult *= 5;

    let hwGlobal = 1;
    let hwClick = 1;
    let hwAuto = 1;
    
    HARDWARE.forEach(h => {
        if(gameState.purchasedHardware.includes(h.id)) {
            if(h.type === 'global') hwGlobal *= h.multiplier;
            if(h.type === 'click') hwClick *= h.multiplier;
            if(h.type === 'auto') hwAuto *= h.multiplier;
        }
    });

    const prestigeMult = 1 + (gameState.reputation * 0.1);
    const boostMult = overclockActive ? 2 : 1;

    return {
        click: gameState.skillMultipliers.click * hwClick * prestigeMult * boostMult,
        auto: gameState.skillMultipliers.auto * hwAuto * prestigeMult * boostMult * officeMult,
        global: hwGlobal,
        money: gameState.skillMultipliers.money
    };
}

function recalculateStats() {
    let cp = 1;
    let al = 0;
    let pi = 0;

    UPGRADES.forEach(u => {
        const lvl = gameState.upgradeLevels[u.id] || 0;
        if (u.type === 'click') cp += u.value * lvl;
        if (u.type === 'auto') al += u.value * lvl;
    });

    EMPLOYEES.forEach(e => {
        const count = gameState.employees[e.id] || 0;
        al += e.locPerSec * count;
    });

    SECURITY_CONTRACTS.forEach(c => {
        const lvl = gameState.securityLevels[c.id] || 0;
        pi += c.income * lvl;
    });

    gameState.clickPowerBase = cp;
    gameState.autoLocBase = al;
    gameState.passiveIncomeBase = pi;
}

function getUpgradeCost(baseCost, level) {
    return Math.floor(baseCost * Math.pow(1.15, level));
}

function addXP(amount) {
    gameState.totalLocGenerated += amount;
    const xpNeeded = gameState.level * 1000;
    if (gameState.totalLocGenerated >= xpNeeded) {
        gameState.level++;
        gameState.sp++;
        gameState.totalLocGenerated = 0;
        showToast(`Niveau Supérieur ! Niv. ${gameState.level}`, 'success');
        renderTalents();
    }
}

function checkAchievements() {
    ACHIEVEMENTS.forEach(a => {
        if (!gameState.unlockedAchievements.includes(a.id) && a.req(gameState)) {
            gameState.unlockedAchievements.push(a.id);
            showToast(`Succès Débloqué : ${a.name}`, 'success');
            renderAchievements();
        }
    });
}

// --- ACTIONS ---

function handleClick() {
    const mults = getMultipliers();
    const gain = gameState.clickPowerBase * mults.click * mults.global;
    gameState.loc += gain;
    addXP(gain);
    
    const btn = els.clicker;
    btn.style.transform = "scale(0.95)";
    setTimeout(() => btn.style.transform = "scale(1)", 50);

    if (Math.random() > 0.9) addLog(SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)], 'code');
}

function sellCode() {
    if (gameState.loc < 10) return;
    const mults = getMultipliers();
    const exchangeRate = 0.1 * mults.money;
    const earnings = Math.floor(gameState.loc * exchangeRate);
    
    gameState.money += earnings;
    gameState.loc = 0;
    addLog(`Projet vendu : +$${earnings.toLocaleString()}`, 'success');
}

function toggleOverclock() {
    if (overclockActive || overclockCooldown > 0) return;
    overclockActive = true;
    addLog("OVERCLOCK ACTIVÉ !", "warning");
}

function buyUpgrade(u) {
    const lvl = gameState.upgradeLevels[u.id] || 0;
    let cost = getUpgradeCost(u.cost, lvl);
    if(gameState.officeId >= 2) cost = Math.floor(cost * 0.9);

    if (gameState.money >= cost) {
        gameState.money -= cost;
        gameState.upgradeLevels[u.id] = lvl + 1;
        recalculateStats();
        addLog(`Acheté: ${u.name} (Niv. ${lvl + 1})`, 'success');
        updateUpgradesUI(); // Only update UI
    }
}

function buyEmployee(e) {
    const count = gameState.employees[e.id] || 0;
    let cost = getUpgradeCost(e.cost, count);
    
    if (gameState.money >= cost) {
        gameState.money -= cost;
        gameState.employees[e.id] = count + 1;
        recalculateStats();
        addLog(`Recruté: ${e.name}`, 'success');
        updateEmployeesUI();
    }
}

function buyHardware(h) {
    if (gameState.money >= h.cost && !gameState.purchasedHardware.includes(h.id)) {
        gameState.money -= h.cost;
        gameState.purchasedHardware.push(h.id);
        addLog(`Hardware: ${h.name}`, 'success');
        renderHardware();
    }
}

function unlockSkill(s) {
    if (gameState.sp >= s.cost && !gameState.unlockedSkills.includes(s.id)) {
        if (s.parent && !gameState.unlockedSkills.includes(s.parent)) return;
        gameState.sp -= s.cost;
        gameState.unlockedSkills.push(s.id);
        updateSkillModifiers();
        renderTalents();
    }
}

function updateSkillModifiers() {
    gameState.skillMultipliers = { click: 1, auto: 1, money: 1, hack: 1 };
    gameState.unlockedSkills.forEach(id => {
        const skill = SKILLS.find(s => s.id === id);
        if (skill) skill.effect(gameState);
    });
}

function moveOffice(office) {
    if (office.id === gameState.officeId + 1 && gameState.money >= office.cost) {
        gameState.money -= office.cost;
        gameState.officeId = office.id;
        updateOfficeUnlocks();
        addLog(`Déménagement vers : ${office.name}`, 'success');
        showToast(`Nouveau QG : ${office.name}`, 'success');
        renderSystem();
    }
}

function updateOfficeUnlocks() {
    const current = OFFICES[gameState.officeId];
    els.office.innerText = current.name;
    els.officeBuff.innerText = `Bonus: ${current.bonus}`;
    OFFICES.forEach(o => {
        if (o.unlockId && gameState.officeId >= o.id) {
            els.tabs[o.unlockId].classList.remove('hidden');
        }
    });
}

function startHack(hack) {
    if (gameState.loc >= hack.costLoc) {
        gameState.loc -= hack.costLoc;
        activeHacks.push({ ...hack, instanceId: Date.now(), progress: 0, completed: false });
        addLog(`Hack lancé : ${hack.name}`, 'warning');
        renderHacks();
    }
}

function completeHack(hack) {
    const success = Math.random() * 100 > hack.risk;
    if (success) {
        const mults = getMultipliers();
        const gain = hack.reward * mults.money * (1 + gameState.skillMultipliers.hack * 0.5);
        gameState.money += gain;
        gameState.hacksCompleted++;
        addLog(`Hack réussi ! +$${Math.floor(gain)}`, 'success');
    } else {
        addLog(`Hack échoué...`, 'error');
    }
    renderHacks();
}

function signContract(c) {
    const lvl = gameState.securityLevels[c.id] || 0;
    const cost = getUpgradeCost(c.costCash, lvl);

    if (gameState.money >= cost) {
        gameState.money -= cost;
        gameState.securityLevels[c.id] = lvl + 1;
        recalculateStats();
        addLog(`Contrat Amélioré: ${c.name} (Niv. ${lvl + 1})`, 'success');
        updateSecurityUI(); 
    }
}

// --- CONSOLE EVENTS & FX ---

function initMatrix() {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');
    
    let width = canvas.width = els.logs.offsetWidth;
    let height = canvas.height = els.logs.offsetHeight;
    
    const cols = Math.floor(width / 20) + 1;
    const ypos = Array(cols).fill(0);

    function matrix() {
        ctx.fillStyle = '#0001';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#0f0';
        ctx.font = '10pt monospace';
        
        ypos.forEach((y, ind) => {
            const text = String.fromCharCode(Math.random() * 128);
            const x = ind * 20;
            ctx.fillText(text, x, y);
            if (y > 100 + Math.random() * 10000) ypos[ind] = 0;
            else ypos[ind] = y + 20;
        });
    }
    setInterval(matrix, 50);

    window.addEventListener('resize', () => {
        width = canvas.width = els.logs.offsetWidth;
        height = canvas.height = els.logs.offsetHeight;
    });
}

function addFlavorLog() {
    const msg = FLAVOR_LOGS[Math.floor(Math.random() * FLAVOR_LOGS.length)];
    addLog(msg, 'info');
}

function spawnConsoleEvent() {
    const div = document.createElement('div');
    div.className = "critical-error text-white font-bold text-xs p-2 mb-1 rounded text-center shadow-lg";
    div.innerHTML = "⚠️ FATAL ERROR: MEMORY LEAK! CLIQUEZ POUR RÉPARER ⚠️";
    
    let clicked = false;
    div.onclick = () => {
        if(clicked) return;
        clicked = true;
        const bonus = (gameState.autoLocBase * 60) + 500;
        gameState.loc += bonus;
        addLog(`PATCHÉ ! +${Math.floor(bonus)} LOC`, 'success');
        div.remove();
    };

    els.logs.appendChild(div);
    els.logs.scrollTop = els.logs.scrollHeight;

    setTimeout(() => {
        if(!clicked && div.parentNode) {
            div.remove();
            addLog("Erreur système ignorée. Performance instable.", 'error');
        }
    }, 3000);
}

// --- SAVE SYSTEM ---

function saveGame() {
    gameState.lastSaveTime = Date.now();
    localStorage.setItem('devEmpireSave_v2_2', JSON.stringify(gameState));
    els.saveStatus.innerText = "SAUVEGARDÉ";
    els.saveStatus.classList.add('text-green-500');
    setTimeout(() => {
        els.saveStatus.innerText = "SAUVEGARDE AUTO";
        els.saveStatus.classList.remove('text-green-500');
    }, 2000);
}

function loadGame() {
    const saved = localStorage.getItem('devEmpireSave_v2_2');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            gameState = { ...initialState, ...parsed };
        } catch (e) { console.error("Save file corrupted"); }
    }
}

function hardReset() {
    if(confirm("Tu es sûr ? Ça efface TOUT.")) {
        localStorage.removeItem('devEmpireSave_v2_2');
        location.reload();
    }
}

function prestigeReset() {
    if(gameState.money < 100000) return;
    const gain = Math.floor(gameState.money / 100000);
    if(confirm(`Reboot ? Vous gagnez +${gain} Savoir (Prestige).`)) {
        gameState.reputation += gain;
        gameState.loc = 0;
        gameState.money = 0;
        gameState.level = 1;
        gameState.sp = 0;
        gameState.totalLocGenerated = 0;
        gameState.officeId = 0;
        gameState.upgradeLevels = {};
        gameState.securityLevels = {};
        gameState.employees = {};
        gameState.purchasedHardware = [];
        gameState.unlockedSkills = [];
        gameState.skillMultipliers = { click: 1, auto: 1, money: 1, hack: 1 };
        
        recalculateStats();
        saveGame();
        location.reload();
    }
}

// --- RENDERING ---

function updateUI() {
    const mults = getMultipliers();
    
    els.loc.innerText = Math.floor(gameState.loc).toLocaleString();
    els.locRate.innerText = `+${(gameState.autoLocBase * mults.auto * mults.global).toFixed(1)}/s`;
    
    els.money.innerText = `$${Math.floor(gameState.money).toLocaleString()}`;
    els.moneyRate.innerText = `+${(gameState.passiveIncomeBase * mults.global).toFixed(1)}/s`;

    const xpNeeded = gameState.level * 1000;
    const progress = (gameState.totalLocGenerated / xpNeeded) * 100;
    els.xpBar.style.width = `${Math.min(100, progress)}%`;
    els.level.innerText = `Niveau ${gameState.level}`;
    els.sp.innerText = `${gameState.sp} SP`;
    document.getElementById('talents-sp-display').innerText = `${gameState.sp} SP`;

    els.deploy.disabled = gameState.loc < 10;

    if (overclockActive) {
        els.overclockBar.style.width = `${overclockCooldown}%`;
        els.overclockBar.classList.replace('bg-blue-600/20', 'bg-red-600');
        els.overclockTimer.innerText = "SURCHAUFFE";
    } else {
        els.overclockBar.style.width = `${100 - overclockCooldown}%`;
        els.overclockBar.classList.replace('bg-red-600', 'bg-blue-600/20');
        els.overclockTimer.innerText = overclockCooldown > 0 ? "REFROIDISSEMENT" : "PRÊT";
    }

    const nextOffice = OFFICES[gameState.officeId + 1];
    if (nextOffice && gameState.money >= nextOffice.cost) {
        els.btnOfficeUp.classList.remove('hidden');
        els.btnOfficeUp.onclick = () => { switchTab('system'); };
    } else {
        els.btnOfficeUp.classList.add('hidden');
    }

    // Selective Renders
    if (activeTab === 'dev') updateUpgradesUI();
    if (activeTab === 'employees') updateEmployeesUI();
    if (activeTab === 'hack') renderHacks();
    if (activeTab === 'security') updateSecurityUI();
    if (activeTab === 'system') updateSystemUI();
    if (activeTab === 'achievements') renderAchievements();
}

function renderUpgrades() {
    const container = els.panels.dev;
    container.innerHTML = '';
    UPGRADES.forEach(u => {
        const btn = document.createElement('button');
        btn.id = `upgrade-btn-${u.id}`;
        btn.className = `p-4 rounded-xl border text-left flex justify-between items-center transition-all w-full`;
        btn.onclick = () => buyUpgrade(u);
        
        btn.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="p-2 bg-slate-800 rounded relative">
                    <i data-lucide="${u.icon}" class="w-5 h-5 text-emerald-400"></i>
                    <div id="upgrade-lvl-${u.id}" class="absolute -top-1 -right-1 bg-emerald-600 text-[8px] px-1 rounded-full text-white">0</div>
                </div>
                <div>
                    <div class="font-bold text-sm text-white">${u.name}</div>
                    <div class="text-[10px] text-slate-400">${u.desc}</div>
                </div>
            </div>
            <div class="text-right">
                <div id="upgrade-cost-${u.id}" class="font-mono font-bold text-emerald-400">$0</div>
                <div id="upgrade-next-${u.id}" class="text-[9px] text-slate-500">Niveau 1</div>
            </div>
        `;
        container.appendChild(btn);
    });
    updateUpgradesUI();
    if (window.lucide) window.lucide.createIcons();
}

function updateUpgradesUI() {
    UPGRADES.forEach(u => {
        const btn = document.getElementById(`upgrade-btn-${u.id}`);
        if(!btn) return;

        const lvl = gameState.upgradeLevels[u.id] || 0;
        let cost = getUpgradeCost(u.cost, lvl);
        if(gameState.officeId >= 2) cost = Math.floor(cost * 0.9);
        const canAfford = gameState.money >= cost;

        // Update classes
        btn.className = `p-4 rounded-xl border text-left flex justify-between items-center transition-all w-full ${canAfford ? 'bg-slate-800/60 border-slate-700 hover:border-emerald-500' : 'bg-slate-900/40 border-slate-800 opacity-70 cursor-not-allowed'}`;
        
        // Update text content only
        document.getElementById(`upgrade-lvl-${u.id}`).innerText = lvl;
        const costEl = document.getElementById(`upgrade-cost-${u.id}`);
        costEl.innerText = `$${cost.toLocaleString()}`;
        costEl.className = `font-mono font-bold ${canAfford ? 'text-emerald-400' : 'text-red-400'}`;
        document.getElementById(`upgrade-next-${u.id}`).innerText = `Niveau ${lvl + 1}`;
    });
}

function renderEmployees() {
    const container = els.panels.employees;
    container.innerHTML = '';
    EMPLOYEES.forEach(e => {
        const btn = document.createElement('button');
        btn.id = `employee-btn-${e.id}`;
        btn.className = `p-4 rounded-xl border text-left flex justify-between items-center transition-all w-full`;
        btn.onclick = () => buyEmployee(e);
        
        btn.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="p-2 bg-slate-800 rounded relative">
                    <i data-lucide="${e.icon}" class="w-5 h-5 text-blue-400"></i>
                    <div id="employee-count-${e.id}" class="absolute -top-1 -right-1 bg-blue-600 text-[8px] px-1 rounded-full text-white">0</div>
                </div>
                <div>
                    <div class="font-bold text-sm text-white">${e.name}</div>
                    <div class="text-[10px] text-slate-400">${e.desc}</div>
                </div>
            </div>
            <div class="text-right">
                <div id="employee-cost-${e.id}" class="font-mono font-bold text-blue-400">$0</div>
                <div class="text-[9px] text-slate-500">+${e.locPerSec} LOC/s</div>
            </div>
        `;
        container.appendChild(btn);
    });
    updateEmployeesUI();
    if (window.lucide) window.lucide.createIcons();
}

function updateEmployeesUI() {
    EMPLOYEES.forEach(e => {
        const btn = document.getElementById(`employee-btn-${e.id}`);
        if(!btn) return;

        const count = gameState.employees[e.id] || 0;
        let cost = getUpgradeCost(e.cost, count);
        const canAfford = gameState.money >= cost;

        btn.className = `p-4 rounded-xl border text-left flex justify-between items-center transition-all w-full ${canAfford ? 'bg-slate-800/60 border-slate-700 hover:border-blue-500' : 'bg-slate-900/40 border-slate-800 opacity-70 cursor-not-allowed'}`;
        
        document.getElementById(`employee-count-${e.id}`).innerText = count;
        const costEl = document.getElementById(`employee-cost-${e.id}`);
        costEl.innerText = `$${cost.toLocaleString()}`;
        costEl.className = `font-mono font-bold ${canAfford ? 'text-blue-400' : 'text-red-400'}`;
    });
}

function renderTalents() {
    const container = document.getElementById('skills-grid');
    const svg = document.getElementById('skills-svg');
    container.innerHTML = '';
    svg.innerHTML = '';

    // Draw Nodes
    SKILLS.forEach(s => {
        const isUnlocked = gameState.unlockedSkills.includes(s.id);
        const parentUnlocked = s.parent ? gameState.unlockedSkills.includes(s.parent) : true;
        const canAfford = gameState.sp >= s.cost;
        const locked = !parentUnlocked && !isUnlocked;

        const div = document.createElement('div');
        div.id = `skill-node-${s.id}`;
        // Grid positioning based on row/col
        div.style.gridRow = s.row + 1;
        div.style.gridColumn = s.col + 1;
        
        div.className = `skill-node p-4 rounded-xl border-2 transition-all flex flex-col justify-between h-32 relative z-10 ${isUnlocked ? 'bought' : locked ? 'locked bg-slate-900 border-slate-800' : canAfford ? 'unlocked bg-slate-800 border-slate-600 hover:bg-slate-700 cursor-pointer' : 'bg-slate-900 border-slate-700 opacity-70 cursor-not-allowed'}`;
        
        div.innerHTML = `
            <div>
                <div class="font-bold text-sm ${isUnlocked ? 'text-emerald-300' : 'text-white'}">${s.name}</div>
                <div class="text-[10px] text-slate-400 mt-1">${s.desc}</div>
            </div>
            <div class="text-right font-bold text-xs ${isUnlocked ? 'hidden' : 'text-blue-400'}">${s.cost} SP</div>
        `;
        if(!isUnlocked && parentUnlocked) div.onclick = () => unlockSkill(s);
        container.appendChild(div);
    });

    // Draw Lines (after a slight delay to ensure layout is done)
    setTimeout(() => {
        SKILLS.forEach(s => {
            if (s.parent) {
                const startNode = document.getElementById(`skill-node-${s.parent}`);
                const endNode = document.getElementById(`skill-node-${s.id}`);
                if (startNode && endNode) {
                    const startRect = startNode.getBoundingClientRect();
                    const endRect = endNode.getBoundingClientRect();
                    const containerRect = container.getBoundingClientRect();

                    const x1 = startRect.left + startRect.width / 2 - containerRect.left;
                    const y1 = startRect.top + startRect.height / 2 - containerRect.top;
                    const x2 = endRect.left + endRect.width / 2 - containerRect.left;
                    const y2 = endRect.top + endRect.height / 2 - containerRect.top;

                    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                    line.setAttribute('x1', x1);
                    line.setAttribute('y1', y1);
                    line.setAttribute('x2', x2);
                    line.setAttribute('y2', y2);
                    
                    const isUnlocked = gameState.unlockedSkills.includes(s.id);
                    const parentUnlocked = gameState.unlockedSkills.includes(s.parent);
                    
                    line.setAttribute('stroke', isUnlocked ? '#10b981' : parentUnlocked ? '#475569' : '#1e293b');
                    line.setAttribute('stroke-width', '2');
                    svg.appendChild(line);
                }
            }
        });
    }, 50);
}

function renderAchievements() {
    const container = els.panels.achievements;
    container.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
        const unlocked = gameState.unlockedAchievements.includes(a.id);
        const div = document.createElement('div');
        div.className = `p-4 rounded-xl border flex items-center gap-4 ${unlocked ? 'bg-amber-900/20 border-amber-500/50' : 'bg-slate-900/50 border-slate-800 opacity-50'}`;
        div.innerHTML = `
            <div class="p-3 rounded-full ${unlocked ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-600'}">
                <i data-lucide="trophy" class="w-6 h-6"></i>
            </div>
            <div>
                <div class="font-bold ${unlocked ? 'text-amber-200' : 'text-slate-500'}">${a.name}</div>
                <div class="text-xs text-slate-400">${a.desc}</div>
            </div>
        `;
        container.appendChild(div);
    });
    if (window.lucide) window.lucide.createIcons();
}

function renderHardware() {
    const container = els.panels.hardware;
    container.innerHTML = '';
    HARDWARE.forEach(h => {
        const isBought = gameState.purchasedHardware.includes(h.id);
        const btn = document.createElement('button');
        btn.className = `p-4 rounded-xl border text-left transition-all ${isBought ? 'bg-blue-900/20 border-blue-900 opacity-60' : gameState.money >= h.cost ? 'bg-slate-800 border-slate-700 hover:border-blue-500' : 'opacity-50 cursor-not-allowed bg-slate-900 border-slate-800'}`;
        
        btn.innerHTML = `
            <div class="flex justify-between mb-2">
                <span class="font-bold text-white">${h.name}</span>
                <span class="font-mono text-blue-400">${isBought ? 'INSTALLÉ' : '$' + h.cost.toLocaleString()}</span>
            </div>
            <div class="text-xs text-slate-400 flex items-center gap-2">
                <i data-lucide="${h.icon}" class="w-4 h-4"></i> ${h.desc}
            </div>
        `;
        if(!isBought) btn.onclick = () => buyHardware(h);
        container.appendChild(btn);
    });
    if (window.lucide) window.lucide.createIcons();
}

function renderHacks() {
    const activeContainer = document.getElementById('active-hacks-container');
    const listContainer = document.getElementById('available-hacks');
    
    activeContainer.innerHTML = '';
    if (activeHacks.length > 0) {
        activeContainer.classList.remove('hidden');
        activeHacks.forEach(h => {
            const div = document.createElement('div');
            div.className = "bg-slate-800 border border-red-500/30 p-2 rounded text-xs text-white";
            div.innerHTML = `
                <div class="flex justify-between mb-1"><span>${h.name}</span><span>${Math.floor(h.progress)}%</span></div>
                <div class="h-1 bg-slate-700 rounded overflow-hidden"><div class="h-full bg-red-500" style="width:${h.progress}%"></div></div>
            `;
            activeContainer.appendChild(div);
        });
    } else {
        activeContainer.classList.add('hidden');
    }

    if(listContainer.innerHTML === '') {
        HACKS.forEach(h => {
            const btn = document.createElement('button');
            btn.className = "bg-slate-900/50 border border-slate-700 hover:border-red-500 p-3 rounded-lg text-left w-full group transition-all";
            btn.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="font-bold text-red-200">${h.name}</span>
                    <span class="text-[10px] bg-red-900/30 px-2 rounded text-red-400">Risque ${h.risk}%</span>
                </div>
                <div class="flex justify-between text-xs text-slate-500 mt-2">
                    <span>Coût: ${h.costLoc} LOC</span>
                    <span class="text-emerald-500">Gain: $${h.reward}</span>
                </div>
            `;
            btn.onclick = () => startHack(h);
            listContainer.appendChild(btn);
        });
    }
}

function renderSecurity() {
    const container = document.getElementById('security-list');
    container.innerHTML = '';
    SECURITY_CONTRACTS.forEach(c => {
        const div = document.createElement('div');
        div.id = `sec-div-${c.id}`;
        container.appendChild(div);
    });
    updateSecurityUI();
}

function updateSecurityUI() {
        SECURITY_CONTRACTS.forEach(c => {
        const div = document.getElementById(`sec-div-${c.id}`);
        if(!div) return;

        const lvl = gameState.securityLevels[c.id] || 0;
        const cost = getUpgradeCost(c.costCash, lvl);
        const canAfford = gameState.money >= cost;

        div.className = "bg-slate-800 p-4 rounded-xl border border-slate-700 flex justify-between items-center";
        div.innerHTML = `
            <div>
                <div class="font-bold text-amber-100">${c.name} <span class="text-[10px] bg-slate-900 px-2 rounded text-slate-500 ml-2">Lvl ${lvl}</span></div>
                <div class="text-xs text-slate-400">${c.desc}</div>
            </div>
            <button id="sec-btn-${c.id}" class="px-4 py-2 ${canAfford ? 'bg-amber-700 hover:bg-amber-600' : 'bg-slate-700 cursor-not-allowed opacity-50'} text-white text-xs font-bold rounded">
                SIGNER $${cost.toLocaleString()}
            </button>
        `;
        const btn = document.getElementById(`sec-btn-${c.id}`);
        if(canAfford) btn.onclick = () => signContract(c);
    });
}

function renderSystem() {
    const officeContainer = document.getElementById('office-list');
    officeContainer.innerHTML = '';
    OFFICES.forEach(o => {
        const div = document.createElement('div');
        div.id = `office-div-${o.id}`;
        officeContainer.appendChild(div);
    });

    document.getElementById('prestige-current').innerText = `+${(gameState.reputation * 10)}%`;
    const gain = Math.floor(gameState.money / 100000);
    document.getElementById('prestige-gain').innerText = `+${gain}`;
    document.getElementById('btn-reboot').disabled = gain < 1;

    updateSystemUI();
}

function updateSystemUI() {
        OFFICES.forEach(o => {
        const div = document.getElementById(`office-div-${o.id}`);
        if(!div) return;

        const current = gameState.officeId === o.id;
        const locked = gameState.officeId < o.id - 1;
        const canAfford = gameState.money >= o.cost;
        
        div.className = `p-4 rounded border flex justify-between items-center ${current ? 'bg-purple-900/20 border-purple-500/50' : locked ? 'opacity-30 bg-slate-900 border-slate-800' : 'bg-slate-800 border-slate-700'}`;
        div.innerHTML = `
            <div>
                <div class="font-bold ${current ? 'text-purple-300' : 'text-white'}">${o.name} ${current ? '(Actuel)' : ''}</div>
                <div class="text-xs text-slate-400">${o.desc}</div>
                <div class="text-[10px] text-emerald-400 mt-1">Bonus: ${o.bonus}</div>
            </div>
            ${!current && !locked ? `<button id="office-btn-${o.id}" class="px-3 py-1 text-xs font-bold rounded ${canAfford ? 'bg-purple-600 text-white hover:bg-purple-500' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}" ${canAfford ? '' : 'disabled'}>${o.cost === 0 ? 'Gratuit' : '$'+o.cost.toLocaleString()}</button>` : ''}
        `;
        
        const btn = document.getElementById(`office-btn-${o.id}`);
        if(btn && canAfford) btn.onclick = () => moveOffice(o);
        });
}

function renderAllTabs() {
    renderUpgrades();
    renderTalents();
    renderHardware();
    renderHacks();
    renderSecurity();
    renderSystem();
}

// --- UTILS ---

function switchTab(id) {
    activeTab = id;
    Object.values(els.panels).forEach(p => p.classList.add('hidden'));
    els.panels[id].classList.remove('hidden');
    
    document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('text-white', 'bg-slate-800');
        b.classList.add('text-slate-500');
    });
    document.getElementById('tab-btn-' + id).classList.add('text-white', 'bg-slate-800');

    if(id === 'hack') renderHacks();
}

function addLog(msg, type = 'info') {
    const div = document.createElement('div');
    let color = 'text-slate-400';
    if (type === 'success') color = 'text-emerald-400';
    if (type === 'warning') color = 'text-amber-400';
    if (type === 'error') color = 'text-red-400';
    if (type === 'code') color = 'text-cyan-500 opacity-60';
    
    div.className = `${color} text-[10px] mb-1 font-mono console-line`;
    div.innerText = `> ${msg}`;
    els.logs.appendChild(div);
    els.logs.scrollTop = els.logs.scrollHeight;
}

function showToast(msg, type='info') {
    const t = document.createElement('div');
    t.className = "bg-slate-800 border border-slate-600 text-white px-4 py-2 rounded shadow-xl text-xs font-bold animate-bounce";
    t.innerText = msg;
    document.getElementById('toast-container').appendChild(t);
    setTimeout(() => t.remove(), 3000);
}

function spawnBug() {
    activeBug = document.createElement('div');
    activeBug.innerHTML = '<i data-lucide="bug" class="w-8 h-8 text-red-500 drop-shadow-lg animate-pulse"></i>';
    activeBug.className = "absolute z-50 cursor-pointer transition-transform hover:scale-125";
    activeBug.style.top = Math.random() * 80 + 10 + '%';
    activeBug.style.left = Math.random() * 80 + 10 + '%';
    
    activeBug.onclick = (e) => {
        e.stopPropagation();
        const bonus = (gameState.autoLocBase * 20) + (gameState.clickPowerBase * 100);
        gameState.loc += bonus;
        showToast(`Bug corrigé: +${Math.floor(bonus)} LOC`, 'success');
        activeBug.remove();
        activeBug = null;
    };

    document.getElementById('bug-container').appendChild(activeBug);
    if (window.lucide) window.lucide.createIcons();
    
    setTimeout(() => {
        if(activeBug) { activeBug.remove(); activeBug = null; }
    }, 4000);
}

// Start
initGame();
