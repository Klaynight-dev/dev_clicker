import { gameState } from '../core/gameState.js';
import { UPGRADES, EMPLOYEES, SKILLS, ACHIEVEMENTS, SECURITY_CONTRACTS, HARDWARE, OFFICES, CODE_LINES, HACKS } from '../data/gameData.js';
import { audioManager } from '../core/audioManager.js';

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
    bugContainer: document.getElementById('bug-container'),
    toastContainer: document.getElementById('toast-container')
};

export function initUI() {
    // Tab Switching
    window.switchTab = (tabId) => {
        // Update Sidebar Buttons
        document.querySelectorAll('.tab-btn').forEach(b => {
            b.classList.remove('active', 'text-blue-400');
            b.classList.add('text-slate-500');
        });
        const btn = document.getElementById(`tab-btn-${tabId}`);
        if(btn) {
            btn.classList.add('active', 'text-blue-400');
            btn.classList.remove('text-slate-500');
        }

        // Update Panel Visibility
        Object.values(els.panels).forEach(p => p.classList.add('hidden'));
        const target = document.getElementById(`panel-${tabId}`);
        if(target) target.classList.remove('hidden');

        // Update Panel Title
        const titles = {
            dev: 'Logiciels & Upgrades',
            employees: 'Équipe & Recrutement',
            talents: 'Arbre de Compétences',
            hardware: 'Matériel & Serveurs',
            hack: 'DarkNet & Exploits',
            security: 'Sécurité & Contrats',
            achievements: 'Succès & Trophées',
            system: 'Système & Options'
        };
        const icons = {
            dev: 'cpu', employees: 'users', talents: 'git-branch', hardware: 'server',
            hack: 'skull', security: 'shield', achievements: 'trophy', system: 'settings'
        };
        
        const titleEl = document.getElementById('panel-title');
        if(titleEl) {
            titleEl.innerHTML = `<i data-lucide="${icons[tabId]}" class="w-4 h-4 text-blue-400"></i> ${titles[tabId]}`;
            if(window.lucide) window.lucide.createIcons();
        }
        
        if(tabId === 'talents') setTimeout(drawSkillLines, 50);
    };

    // Initial Render
    renderStaticLists();
    updateUnlockedTabs();
}

export function updateUnlockedTabs() {
    const unlocked = gameState.unlockedPanels || ['dev', 'system'];
    
    // Hide all tabs first (except dev and system which are always visible in HTML but let's manage them)
    // Actually, let's just toggle the 'hidden' class on the buttons
    ['employees', 'talents', 'hardware', 'hack', 'security', 'achievements'].forEach(tabId => {
        const btn = document.getElementById(`tab-btn-${tabId}`);
        if (btn) {
            if (unlocked.includes(tabId)) {
                btn.classList.remove('hidden');
            } else {
                btn.classList.add('hidden');
            }
        }
    });
}

function renderStaticLists() {
    // Render Upgrades
    els.panels.dev.innerHTML = UPGRADES.map(u => {
        const isBought = gameState.upgradeLevels[u.id] > 0;
        if (u.type === 'ui_unlock' && isBought) return '';
        const currentLvl = gameState.upgradeLevels[u.id] || 0;

        return `
        <button id="upgrade-btn-${u.id}" onclick="window.buyUpgrade(${u.id})" class="w-full p-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500/50 text-left flex items-center gap-3 transition-all group">
            <div class="p-2 bg-slate-900 rounded-md text-slate-400 group-hover:text-blue-400 transition-colors">
                <i data-lucide="${u.icon}" class="w-5 h-5"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex justify-between items-center mb-1">
                    <div class="font-bold text-sm text-slate-200 group-hover:text-white truncate">${u.name}</div>
                    <div id="upgrade-lvl-${u.id}" class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-600 text-[9px] font-mono text-blue-400">
                        ${u.type === 'ui_unlock' ? 'UNIQUE' : 'Lvl ' + currentLvl}
                    </div>
                </div>
                <div class="text-[10px] text-slate-500 truncate">${u.desc}</div>
            </div>
            <div class="text-right shrink-0 pl-2">
                <div id="upgrade-cost-${u.id}" class="font-mono font-bold text-emerald-400 text-xs">$${u.cost.toLocaleString()}</div>
            </div>
        </button>
    `}).join('');

    // Render Employees
    els.panels.employees.innerHTML = EMPLOYEES.map(e => {
        const count = gameState.employees[e.id] || 0;
        const currentCost = Math.floor(e.cost * Math.pow(1.15, count));
        
        return `
        <button id="employee-btn-${e.id}" onclick="window.buyEmployee('${e.id}')" class="w-full p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-purple-500/50 text-left flex items-center gap-3 transition-all group">
            <div class="p-2 bg-slate-900 rounded-md text-slate-400 group-hover:text-purple-400 transition-colors relative">
                <i data-lucide="${e.icon}" class="w-5 h-5"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex justify-between items-center mb-1">
                    <div class="font-bold text-sm text-slate-200 group-hover:text-white truncate">${e.name}</div>
                    <div id="employee-count-${e.id}" class="px-1.5 py-0.5 rounded bg-purple-900/50 border border-purple-500/30 text-[9px] font-mono text-purple-300">
                        x${count}
                    </div>
                </div>
                <div class="text-[10px] text-slate-500 truncate">${e.desc}</div>
            </div>
            <div class="text-right shrink-0 pl-2">
                <div id="employee-cost-${e.id}" class="font-mono font-bold text-blue-400 text-xs">$${currentCost.toLocaleString()}</div>
                <div class="text-[9px] text-slate-600">+${e.locPerSec} LOC/s</div>
            </div>
        </button>
    `}).join('');

    // Render Achievements
    els.panels.achievements.innerHTML = ACHIEVEMENTS.map(a => `
        <div id="ach-card-${a.id}" class="p-3 rounded-lg border border-slate-800 bg-slate-900/50 flex items-center gap-3 opacity-50 grayscale transition-all hover:bg-slate-800">
            <div class="p-2 bg-yellow-500/10 rounded-full text-yellow-500">
                <i data-lucide="trophy" class="w-4 h-4"></i>
            </div>
            <div>
                <div class="font-bold text-xs text-white">${a.name}</div>
                <div class="text-[10px] text-slate-400">${a.desc}</div>
            </div>
        </div>
    `).join('');

    // Render Skills
    const skillContainer = document.getElementById('skills-grid');
    skillContainer.innerHTML = SKILLS.map(s => `
        <div id="skill-node-${s.id}" style="grid-row: ${s.row + 1}; grid-column: ${s.col + 1};" 
             class="skill-node p-4 rounded-xl border bg-slate-800 border-slate-700 transition-all flex flex-col justify-between h-28 relative z-10 cursor-pointer hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-900/20 group">
            <div>
                <div class="font-bold text-sm text-slate-300 group-hover:text-white transition-colors">${s.name}</div>
                <div class="text-[10px] text-slate-500 mt-1 leading-tight">${s.desc}</div>
            </div>
            <div class="text-right font-bold text-xs text-blue-500 group-hover:text-blue-400">${s.cost} SP</div>
        </div>
    `).join('');

    // Render Office List
    const officeList = document.getElementById('office-list');
    officeList.innerHTML = OFFICES.map(o => `
        <div class="p-3 rounded-lg border border-slate-800 bg-slate-900/50 flex justify-between items-center hover:border-slate-700 transition-colors">
            <div>
                <div class="font-bold text-sm text-white">${o.name}</div>
                <div class="text-[10px] text-slate-500">${o.desc}</div>
                <div class="text-[10px] text-purple-400 mt-0.5">Bonus: x${o.bonus} (Requis: Lvl ${o.minLevel})</div>
            </div>
            <div class="text-right">
                <div class="font-mono font-bold text-white text-xs">$${o.cost.toLocaleString()}</div>
                <button onclick="window.moveOffice(${o.id})" class="mt-1 px-2 py-1 bg-purple-600 hover:bg-purple-500 text-white text-[10px] rounded font-bold transition-colors">Déménager</button>
            </div>
        </div>
    `).join('');

    // Render Hardware
    els.panels.hardware.innerHTML = HARDWARE.map(h => `
        <button id="hw-btn-${h.id}" onclick="window.buyHardware('${h.id}')" class="w-full p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-cyan-500/50 text-left flex items-center gap-3 transition-all group">
            <div class="p-2 bg-slate-900 rounded-md text-slate-400 group-hover:text-cyan-400 transition-colors">
                <i data-lucide="${h.icon}" class="w-5 h-5"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="font-bold text-sm text-slate-200 group-hover:text-white truncate">${h.name}</div>
                <div class="text-[10px] text-slate-500 truncate">${h.desc}</div>
            </div>
            <div class="text-right shrink-0">
                <div class="font-mono font-bold text-cyan-400 text-xs">$${h.cost.toLocaleString()}</div>
                <div class="text-[9px] text-slate-600">x${h.multiplier}</div>
            </div>
        </button>
    `).join('');

    // Render Hacks (Available)
    const hacksContainer = document.getElementById('available-hacks');
    if(hacksContainer) {
        hacksContainer.innerHTML = HACKS.map(h => `
            <div class="p-3 rounded-lg border border-red-900/30 bg-red-950/10 hover:bg-red-900/20 transition-colors flex justify-between items-center group">
                <div>
                    <div class="font-bold text-sm text-red-200 group-hover:text-red-100">${h.name}</div>
                    <div class="text-[10px] text-red-400/70">${h.desc}</div>
                    <div class="flex gap-2 mt-1 text-[9px]">
                        <span class="text-slate-500">Risque: <span class="text-red-400">${h.risk}%</span></span>
                        <span class="text-slate-500">Temps: <span class="text-slate-300">${h.time/1000}s</span></span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-mono font-bold text-emerald-400 text-xs">Gain: $${h.reward.toLocaleString()}</div>
                    <button onclick="window.startHack(${h.id})" class="mt-1 px-3 py-1 bg-red-900/50 hover:bg-red-600 text-red-200 hover:text-white border border-red-800 hover:border-red-500 text-[10px] rounded font-bold transition-all">HACKER</button>
                    <div class="text-[9px] text-slate-600 mt-0.5">Coût: ${h.costLoc} LOC</div>
                </div>
            </div>
        `).join('');
    }

    // Render Security Contracts
    els.panels.security.innerHTML = SECURITY_CONTRACTS.map(c => `
        <button id="sec-btn-${c.id}" onclick="window.buySecurity(${c.id})" class="w-full p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-emerald-500/50 text-left flex items-center gap-3 transition-all group">
            <div class="p-2 bg-slate-900 rounded-md text-slate-400 group-hover:text-emerald-400 transition-colors">
                <i data-lucide="shield" class="w-5 h-5"></i>
            </div>
            <div class="flex-1 min-w-0">
                <div class="font-bold text-sm text-slate-200 group-hover:text-white truncate">${c.name}</div>
                <div class="text-[10px] text-slate-500 truncate">${c.desc}</div>
            </div>
            <div class="text-right shrink-0">
                <div class="font-mono font-bold text-emerald-400 text-xs">$${c.costCash.toLocaleString()}</div>
                <div class="text-[9px] text-slate-600">+${c.income}$/s</div>
            </div>
        </button>
    `).join('');

    if(window.lucide) window.lucide.createIcons();
}

export function updateUI(state) {
    els.loc.innerText = Math.floor(state.loc).toLocaleString();
    els.money.innerText = '$' + Math.floor(state.money).toLocaleString();
    els.level.innerText = state.level;
    els.sp.innerText = `${state.sp} SP`;
    
    // XP Bar
    // Need to calculate max XP for current level
    const maxXP = 100 * Math.pow(1.5, state.level - 1); // Using the formula from gameData
    const percent = Math.min(100, (state.xp / maxXP) * 100);
    els.xpBar.style.width = `${percent}%`;

    // Rates
    // These should be passed or calculated. For now assuming state has them or we calc them.
    // We'll update them in the game loop.

    // Update Deploy Button
    const btnDeploy = document.getElementById('btn-deploy');
    if (btnDeploy) {
        if (state.loc >= 100) {
            btnDeploy.disabled = false;
            btnDeploy.classList.remove('opacity-50', 'hover:bg-slate-800'); // Remove disabled styles if manual
            // Actually the class list in HTML handles disabled state via CSS usually, but Tailwind 'disabled:' modifier works.
            // We just need to set the property.
        } else {
            btnDeploy.disabled = true;
        }
    }
}

export function drawSkillLines() {
    const container = document.getElementById('skills-grid');
    const svg = document.getElementById('skills-svg');
    svg.innerHTML = '';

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
                line.setAttribute('stroke', '#334155');
                line.setAttribute('stroke-width', '2');
                svg.appendChild(line);
            }
        }
    });
}

export function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const colors = {
        info: 'bg-blue-600',
        success: 'bg-emerald-600',
        error: 'bg-red-600',
        warning: 'bg-amber-600'
    };
    toast.className = `${colors[type]} text-white px-4 py-2 rounded shadow-lg text-xs font-bold animate-slide-in`;
    toast.innerText = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

export function spawnBug(callback) {
    const bug = document.createElement('div');
    bug.className = 'absolute w-8 h-8 bg-red-500 rounded-full cursor-pointer animate-bounce z-50 flex items-center justify-center pointer-events-auto shadow-lg shadow-red-500/50 hover:scale-110 transition-transform';
    bug.style.left = Math.random() * 80 + 10 + '%';
    bug.style.top = Math.random() * 80 + 10 + '%';
    bug.innerHTML = '<i data-lucide="bug" class="w-4 h-4 text-white"></i>';
    
    bug.onclick = () => {
        callback();
        bug.remove();
        audioManager.play('success');
        showToast("Bug Corrigé ! Bonus !", "success");
    };

    els.bugContainer.appendChild(bug);
    if(window.lucide) window.lucide.createIcons();
    
    setTimeout(() => {
        if(bug.parentElement) bug.remove();
    }, 5000);
}

// Hacker Typer State
let typeState = {
    line: '',
    index: 0,
    element: null
};

export function renderCodeLine() {
    // Initialize new line if needed
    if (!typeState.line || typeState.index >= typeState.line.length) {
        typeState.line = CODE_LINES[Math.floor(Math.random() * CODE_LINES.length)];
        typeState.index = 0;
        
        const div = document.createElement('div');
        div.className = 'text-slate-300 font-mono text-[10px] whitespace-nowrap overflow-hidden text-ellipsis border-r-2 border-slate-500';
        
        // Remove cursor from previous active line if exists
        if (typeState.element) {
            typeState.element.classList.remove('border-r-2', 'border-slate-500');
        }

        els.logs.prepend(div);
        typeState.element = div;
        
        if (els.logs.children.length > 25) els.logs.lastChild.remove();
    }

    // Add next character
    const char = typeState.line[typeState.index];
    typeState.element.innerText += char;
    typeState.index++;

    // Check if line is complete
    if (typeState.index >= typeState.line.length) {
        typeState.element.classList.remove('border-r-2', 'border-slate-500'); // Remove cursor
        
        // Apply Syntax Highlighting
        typeState.element.innerHTML = syntaxHighlight(typeState.line);
        
        return true; // Line completed
    }
    return false;
}

function syntaxHighlight(text) {
    let safe = text.replace(/[&<>"']/g, function(m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });

    // Comments
    if (safe.includes('//')) {
        const parts = safe.split('//');
        const codePart = parts.shift();
        const commentPart = '//' + parts.join('//');
        return syntaxHighlightCode(codePart) + `<span class="text-slate-500 italic">${commentPart}</span>`;
    }
    
    return syntaxHighlightCode(safe);
}

function syntaxHighlightCode(text) {
    let html = text;
    const strings = [];
    
    // Extract strings
    html = html.replace(/(['"])(.*?)\1/g, (match) => {
        strings.push(match);
        return `__STR${strings.length-1}__`;
    });
    
    // Keywords & Commands
    html = html.replace(/\b(const|let|var|function|import|from|return|if|else|for|while|class|extends|new|this|super|public|static|void|await|async|throw|try|catch|switch|case|break|default|export|git|npm|sudo|docker-compose|chmod)\b/g, '<span class="text-purple-400">$1</span>');
    
    // Numbers
    html = html.replace(/\b(\d+)\b/g, '<span class="text-orange-400">$1</span>');
    
    // Booleans / Null
    html = html.replace(/\b(true|false|null|undefined)\b/g, '<span class="text-red-400">$1</span>');
    
    // Function Calls (word followed by paren)
    html = html.replace(/\b([a-zA-Z_]\w*)(?=\()/g, '<span class="text-blue-400">$1</span>');

    // Restore strings
    html = html.replace(/__STR(\d+)__/g, (match, i) => {
        return `<span class="text-emerald-400">${strings[i]}</span>`;
    });
    
    return html;
}

export function log(msg) {
    const div = document.createElement('div');
    div.className = 'text-emerald-400 font-mono';
    div.innerText = `> ${msg}`;
    els.logs.prepend(div);
    if (els.logs.children.length > 20) els.logs.lastChild.remove();
}
