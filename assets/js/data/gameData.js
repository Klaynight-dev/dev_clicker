export const CONSTANTS = {
    LEVEL_BASE_XP: 100,
    LEVEL_EXPONENT: 1.5, // XP required = BASE * (Level ^ EXPONENT)
    PRESTIGE_REFUND: 0.5, // Keep 50% of lifetime earnings as bonus multiplier base
};

export const OFFICES = [
    { id: 0, name: "Garage des Parents", cost: 0, desc: "Loyer gratuit, Wi-Fi instable.", minLevel: 1, bonus: 1 },
    { id: 1, name: "Studio Étudiant", cost: 100000, desc: "Premier déménagement. Reset votre argent et LOC, mais garde les compétences.", minLevel: 5, bonus: 2 }, // x2 Multiplier
    { id: 2, name: "Coworking Space", cost: 1000000, desc: "Ambiance startup. Reset tout. Bonus x5.", minLevel: 10, bonus: 5 },
    { id: 3, name: "Locaux Startup", cost: 50000000, desc: "Série A levée. Reset tout. Bonus x10.", minLevel: 20, bonus: 10 },
    { id: 4, name: "Silicon Valley HQ", cost: 1000000000, desc: "Licorne. Reset tout. Bonus x50.", minLevel: 50, bonus: 50 },
    { id: 5, name: "Station Spatiale", cost: 100000000000, desc: "Coder en apesanteur. Reset tout. Bonus x100.", minLevel: 100, bonus: 100 }
];

export const UPGRADES = [
    { id: 1, name: "Café Noir", type: "click", cost: 50, value: 1, desc: "+1 LOC / clic", icon: "coffee" },
    { id: 2, name: "Clavier Méca", type: "click", cost: 250, value: 3, desc: "+3 LOC / clic", icon: "keyboard" },
    { id: 3, name: "Double Écran", type: "auto", cost: 500, value: 5, desc: "+5 LOC / sec", icon: "monitor" },
    
    // UI Unlocks
    { id: 100, name: "Recrutement", type: "ui_unlock", cost: 1000, unlockId: "employees", desc: "Débloque l'onglet Équipe", icon: "users" },
    { id: 101, name: "Arbre de Talents", type: "ui_unlock", cost: 5000, unlockId: "talents", desc: "Débloque l'onglet Talents", icon: "git-branch" },
    { id: 102, name: "Hardware Shop", type: "ui_unlock", cost: 15000, unlockId: "hardware", desc: "Débloque l'onglet Matos", icon: "server" },
    { id: 103, name: "Dark Web Access", type: "ui_unlock", cost: 50000, unlockId: "hack", desc: "Débloque l'onglet DarkNet", icon: "skull" },
    { id: 104, name: "Contrats Sécu", type: "ui_unlock", cost: 100000, unlockId: "security", desc: "Débloque l'onglet Sécurité", icon: "shield" },
    { id: 105, name: "Mur des Succès", type: "ui_unlock", cost: 250000, unlockId: "achievements", desc: "Débloque l'onglet Succès", icon: "trophy" },

    { id: 4, name: "GitHub Copilot", type: "click", cost: 1000, value: 15, desc: "+15 LOC / clic", icon: "code" },
    { id: 5, name: "Serveur Maison", type: "auto", cost: 2500, value: 25, desc: "+25 LOC / sec", icon: "server" },
    { id: 6, name: "IA Générative", type: "click", cost: 7500, value: 60, desc: "+60 LOC / clic", icon: "cpu" },
    { id: 7, name: "Stack Overflow", type: "auto", cost: 15000, value: 100, desc: "+100 LOC / sec", icon: "layers" },
    { id: 8, name: "Quantum Computer", type: "auto", cost: 1000000, value: 5000, desc: "+5k LOC / sec", icon: "zap" },
    { id: 9, name: "Neural Link", type: "click", cost: 5000000, value: 10000, desc: "+10k LOC / clic", icon: "brain" },
];

export const HARDWARE = [
    { id: 'h1', name: "GPU Entrée de Gamme", cost: 10000, multiplier: 1.2, type: 'global', desc: "x1.2 Production Globale", icon: "cpu" },
    { id: 'h2', name: "Chaise Ergonomique", cost: 25000, multiplier: 1.5, type: 'click', desc: "x1.5 Puissance Clic", icon: "armchair" },
    { id: 'h3', name: "Fibre Optique Pro", cost: 50000, multiplier: 1.3, type: 'auto', desc: "x1.3 Production Auto", icon: "wifi" },
    { id: 'h4', name: "Cluster de Calcul", cost: 250000, multiplier: 2.0, type: 'global', desc: "x2.0 Production Globale", icon: "server" },
    { id: 'h5', name: "Datacenter Privé", cost: 5000000, multiplier: 5.0, type: 'global', desc: "x5.0 Production Globale", icon: "database" },
];

export const SKILLS = [
    { id: 's1', name: "Dactylographie", cost: 1, desc: "+20% Puissance Clic", parent: null, row: 0, col: 1, effect: (state) => state.skillMultipliers.click *= 1.2 },
    { id: 's2', name: "Automatisation", cost: 1, desc: "+20% Production Auto", parent: null, row: 0, col: 3, effect: (state) => state.skillMultipliers.auto *= 1.2 },
    { id: 's3', name: "Négociation", cost: 2, desc: "+20% Vente de Code", parent: 's1', row: 1, col: 0, effect: (state) => state.skillMultipliers.money *= 1.2 },
    { id: 's4', name: "Black Hat", cost: 3, desc: "+50% Gains Hacking", parent: 's2', row: 1, col: 4, effect: (state) => state.skillMultipliers.hack *= 1.5 },
    { id: 's5', name: "CTO Mindset", cost: 5, desc: "x2 Tout", parent: 's3', row: 2, col: 2, effect: (state) => { state.skillMultipliers.click *= 2; state.skillMultipliers.auto *= 2; } },
    { id: 's6', name: "Agile Method", cost: 8, desc: "-10% Coût Employés", parent: 's5', row: 3, col: 1, effect: (state) => state.skillMultipliers.costReduction = (state.skillMultipliers.costReduction || 1) * 0.9 },
    { id: 's7', name: "Deep Learning", cost: 10, desc: "x3 Production Auto", parent: 's5', row: 3, col: 3, effect: (state) => state.skillMultipliers.auto *= 3 },
];

export const EMPLOYEES = [
    { id: 'e1', name: "Stagiaire", cost: 500, locPerSec: 10, desc: "Fait le café et un peu de HTML.", icon: "user" },
    { id: 'e2', name: "Junior Dev", cost: 2500, locPerSec: 50, desc: "Copie-colle depuis StackOverflow.", icon: "user-plus" },
    { id: 'e3', name: "Senior Dev", cost: 10000, locPerSec: 250, desc: "Refactorise tout le code.", icon: "user-check" },
    { id: 'e4', name: "Lead Tech", cost: 50000, locPerSec: 1500, desc: "Passe sa vie en réunion.", icon: "users" },
    { id: 'e5', name: "Architecte", cost: 250000, locPerSec: 5000, desc: "Dessine des diagrammes.", icon: "pen-tool" },
    { id: 'e6', name: "AI Researcher", cost: 1000000, locPerSec: 25000, desc: "Entraîne des modèles.", icon: "bot" },
];

export const ACHIEVEMENTS = [
    { id: 'a1', name: "Hello World", desc: "Produire 1,000 LOC", req: (s) => s.totalLocGenerated >= 1000 },
    { id: 'a2', name: "Script Kiddie", desc: "Réussir 5 Hacks", req: (s) => s.hacksCompleted >= 5 },
    { id: 'a3', name: "Millionnaire", desc: "Avoir 1,000,000 $", req: (s) => s.money >= 1000000 },
    { id: 'a4', name: "Empire", desc: "Atteindre le niveau 10", req: (s) => s.level >= 10 },
    { id: 'a5', name: "Unicorn", desc: "Avoir 1 Milliard $", req: (s) => s.money >= 1000000000 },
    { id: 'a6', name: "Singularity", desc: "Produire 1M LOC/sec", req: (s) => s.locPerSecond >= 1000000 },
];

export const HACKS = [
    { id: 1, name: "Script Kiddie", costLoc: 150, risk: 10, reward: 100, time: 2000, desc: "Rapide et peu risqué." },
    { id: 2, name: "Phishing Corp", costLoc: 1000, risk: 25, reward: 800, time: 4000, desc: "Vol d'identifiants." },
    { id: 3, name: "Ransomware", costLoc: 5000, risk: 45, reward: 4500, time: 8000, desc: "Gros risque, gros gain." },
    { id: 4, name: "Banque Centrale", costLoc: 50000, risk: 75, reward: 50000, time: 15000, desc: "L'attaque ultime." },
    { id: 5, name: "Satellite Hack", costLoc: 500000, risk: 90, reward: 1000000, time: 30000, desc: "Contrôle orbital." },
];

export const SECURITY_CONTRACTS = [
    { id: 1, name: "Audit Junior", costCash: 500, income: 10, desc: "+10$/sec" },
    { id: 2, name: "Firewall Admin", costCash: 2500, income: 60, desc: "+60$/sec" },
    { id: 3, name: "Consultant NSA", costCash: 15000, income: 400, desc: "+400$/sec" },
    { id: 4, name: "Cyber Defense", costCash: 100000, income: 2500, desc: "+2.5k$/sec" },
];

export const SNIPPETS = [ 
    "git push -f", "sudo !!", "npm install", "Compiling...", "Docker fail", "Coffee empty", "Bug found",
    "rm -rf /", "Segmentation fault", "Stack Overflow", "404 Not Found", "Kernel Panic", "Blue Screen",
    "Deploying...", "Unit Test Failed", "Merge Conflict", "git blame", "yarn start"
];

export const FLAVOR_LOGS = [
    "Scanning ports...", "Defragging RAM...", "Updating Kernel...", "Downloading RAM...", 
    "Compiling assets...", "Breach detected...", "Firewall active...", "Ping: 1ms", "Deploying to Prod...",
    "Mining crypto...", "Training AI...", "Optimizing database...", "Refactoring legacy code...",
    "Attending useless meeting...", "Drinking coffee...", "Fixing typo...", "Googling error...",
    "Copying from StackOverflow...", "Asking ChatGPT...", "Rebooting server..."
];

export const MINIGAMES = {
    BUG_SMASHER: {
        chance: 0.05, // 5% chance per tick
        duration: 5000, // 5 seconds to click
        rewardMultiplier: 10 // 10x current LOC production
    }
};

export const CODE_LINES = [
    "import React, { useState } from 'react';",
    "const [count, setCount] = useState(0);",
    "function handleClick() {",
    "  setCount(count + 1);",
    "}",
    "if (err) throw new Error('Critical Failure');",
    "while (true) { hack(network); }",
    "// TODO: Fix this memory leak",
    "public static void main(String[] args) {",
    "System.out.println('Hello World');",
    "return 0;",
    "await fetch('/api/data');",
    "docker-compose up -d",
    "git commit -m 'Fix bug'",
    "npm install left-pad",
    "sudo rm -rf / --no-preserve-root",
    "console.log('Debugging...');",
    "for(let i=0; i<9999; i++) { process(i); }",
    "class User extends Person { constructor() { super(); } }",
    "SELECT * FROM users WHERE id = 1;",
    "chmod 777 script.sh",
    "./deploy.sh --prod"
];
