export const OFFICES = [
    { id: 0, name: "Garage des Parents", cost: 0, desc: "Loyer gratuit, Wi-Fi instable.", unlockId: null, bonus: "Aucun" },
    { id: 1, name: "Studio Étudiant", cost: 5000, desc: "Débloque l'Arbre de Talents.", unlockId: 'talents', bonus: "+10% XP Gain" },
    { id: 2, name: "Coworking Space", cost: 25000, desc: "Débloque le Shop Hardware.", unlockId: 'hardware', bonus: "-10% Coût Upgrades" },
    { id: 3, name: "Locaux Startup", cost: 100000, desc: "Ça commence à devenir sérieux.", unlockId: null, bonus: "x2 Production Totale" },
    { id: 4, name: "Silicon Valley HQ", cost: 1000000, desc: "Le sommet du monde tech.", unlockId: null, bonus: "x5 Production Totale" }
];

export const UPGRADES = [
    { id: 1, name: "Café Noir", type: "click", cost: 50, value: 1, desc: "+1 LOC / clic", icon: "coffee" },
    { id: 2, name: "Clavier Méca", type: "click", cost: 250, value: 3, desc: "+3 LOC / clic", icon: "keyboard" },
    { id: 3, name: "Double Écran", type: "auto", cost: 500, value: 5, desc: "+5 LOC / sec", icon: "monitor" },
    { id: 4, name: "GitHub Copilot", type: "click", cost: 1000, value: 15, desc: "+15 LOC / clic", icon: "code" },
    { id: 5, name: "Serveur Maison", type: "auto", cost: 2500, value: 25, desc: "+25 LOC / sec", icon: "server" },
    { id: 6, name: "IA Générative", type: "click", cost: 7500, value: 60, desc: "+60 LOC / clic", icon: "cpu" },
    { id: 7, name: "Stack Overflow", type: "auto", cost: 15000, value: 100, desc: "+100 LOC / sec", icon: "layers" },
];

export const HARDWARE = [
    { id: 'h1', name: "GPU Entrée de Gamme", cost: 10000, multiplier: 1.2, type: 'global', desc: "x1.2 Production Globale", icon: "cpu" },
    { id: 'h2', name: "Chaise Ergonomique", cost: 25000, multiplier: 1.5, type: 'click', desc: "x1.5 Puissance Clic", icon: "armchair" },
    { id: 'h3', name: "Fibre Optique Pro", cost: 50000, multiplier: 1.3, type: 'auto', desc: "x1.3 Production Auto", icon: "wifi" },
    { id: 'h4', name: "Cluster de Calcul", cost: 250000, multiplier: 2.0, type: 'global', desc: "x2.0 Production Globale", icon: "server" },
];

export const SKILLS = [
    { id: 's1', name: "Dactylographie", cost: 1, desc: "+20% Puissance Clic", parent: null, row: 0, col: 1, effect: (state) => state.skillMultipliers.click *= 1.2 },
    { id: 's2', name: "Automatisation", cost: 1, desc: "+20% Production Auto", parent: null, row: 0, col: 3, effect: (state) => state.skillMultipliers.auto *= 1.2 },
    { id: 's3', name: "Négociation", cost: 2, desc: "+20% Vente de Code", parent: 's1', row: 1, col: 0, effect: (state) => state.skillMultipliers.money *= 1.2 },
    { id: 's4', name: "Black Hat", cost: 3, desc: "+50% Gains Hacking", parent: 's2', row: 1, col: 4, effect: (state) => state.skillMultipliers.hack *= 1.5 },
    { id: 's5', name: "CTO Mindset", cost: 5, desc: "x2 Tout", parent: 's3', row: 2, col: 2, effect: (state) => { state.skillMultipliers.click *= 2; state.skillMultipliers.auto *= 2; } },
];

export const EMPLOYEES = [
    { id: 'e1', name: "Stagiaire", cost: 500, locPerSec: 10, desc: "Fait le café et un peu de HTML.", icon: "user" },
    { id: 'e2', name: "Junior Dev", cost: 2500, locPerSec: 50, desc: "Copie-colle depuis StackOverflow.", icon: "user-plus" },
    { id: 'e3', name: "Senior Dev", cost: 10000, locPerSec: 250, desc: "Refactorise tout le code.", icon: "user-check" },
    { id: 'e4', name: "Lead Tech", cost: 50000, locPerSec: 1500, desc: "Passe sa vie en réunion.", icon: "users" },
];

export const ACHIEVEMENTS = [
    { id: 'a1', name: "Hello World", desc: "Produire 1,000 LOC", req: (s) => s.totalLocGenerated >= 1000 },
    { id: 'a2', name: "Script Kiddie", desc: "Réussir 5 Hacks", req: (s) => s.hacksCompleted >= 5 },
    { id: 'a3', name: "Millionnaire", desc: "Avoir 1,000,000 $", req: (s) => s.money >= 1000000 },
    { id: 'a4', name: "Empire", desc: "Atteindre le niveau 10", req: (s) => s.level >= 10 },
];

export const HACKS = [
    { id: 1, name: "Script Kiddie", costLoc: 150, risk: 10, reward: 100, time: 2000, desc: "Rapide et peu risqué." },
    { id: 2, name: "Phishing Corp", costLoc: 1000, risk: 25, reward: 800, time: 4000, desc: "Vol d'identifiants." },
    { id: 3, name: "Ransomware", costLoc: 5000, risk: 45, reward: 4500, time: 8000, desc: "Gros risque, gros gain." },
    { id: 4, name: "Banque Centrale", costLoc: 50000, risk: 75, reward: 50000, time: 15000, desc: "L'attaque ultime." },
];

export const SECURITY_CONTRACTS = [
    { id: 1, name: "Audit Junior", costCash: 500, income: 10, desc: "+10$/sec" },
    { id: 2, name: "Firewall Admin", costCash: 2500, income: 60, desc: "+60$/sec" },
    { id: 3, name: "Consultant NSA", costCash: 15000, income: 400, desc: "+400$/sec" },
];

export const SNIPPETS = [ "git push -f", "sudo !!" , "npm install", "Compiling...", "Docker fail", "Coffee empty", "Bug found" ];
export const FLAVOR_LOGS = [
    "Scanning ports...", "Defragging RAM...", "Updating Kernel...", "Downloading RAM...", 
    "Compiling assets...", "Breach detected...", "Firewall active...", "Ping: 1ms", "Deploying to Prod..."
];
