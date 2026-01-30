// ===== DONNÉES DE BASE =====

// Types de PC
const PC_TYPES = [
    'Desktop',
    'Portable',
    'Serveur',
    'Workstation',
    'All-in-One',
    'Mini PC'
];

// Systèmes d'exploitation
const OPERATING_SYSTEMS = [
    'Windows 10',
    'Windows 11',
    'Windows Server',
    'Ubuntu',
    'Debian',
    'CentOS',
    'macOS',
    'Autre'
];

// Statuts des PCs
const STATUSES = {
    AVAILABLE: { 
        label: 'Disponible', 
        color: '#28a745', 
        icon: 'fa-check-circle' 
    },
    IN_USE: { 
        label: 'En usage', 
        color: '#ffc107', 
        icon: 'fa-user' 
    },
    MAINTENANCE: { 
        label: 'Maintenance', 
        color: '#dc3545', 
        icon: 'fa-tools' 
    },
    RETIRED: { 
        label: 'Retiré', 
        color: '#6c757d', 
        icon: 'fa-ban' 
    },
    RESERVED: { 
        label: 'Réservé', 
        color: '#17a2b8', 
        icon: 'fa-clock' 
    }
};

// Services/départements
const DEPARTMENTS = [
    'Direction',
    'Informatique',
    'Comptabilité',
    'Ressources Humaines',
    'Commercial',
    'Marketing',
    'Production',
    'Support',
    'Autre'
];

// Rôles utilisateurs
const USER_ROLES = {
    ADMIN: { 
        label: 'Administrateur', 
        color: '#dc3545', 
        level: 3 
    },
    TECHNICIAN: { 
        label: 'Technicien', 
        color: '#28a745', 
        level: 2 
    },
    USER: { 
        label: 'Utilisateur', 
        color: '#17a2b8', 
        level: 1 
    },
    GUEST: { 
        label: 'Invité', 
        color: '#6c757d', 
        level: 0 
    }
};

// ===== STOCKAGE LOCAL =====

// Clés de stockage
const STORAGE_KEYS = {
    PCS: 'inventory_pcs',
    USERS: 'inventory_users',
    ACTIVITIES: 'inventory_activities'
};

// ===== FONCTIONS PC =====

// Obtenir tous les PCs
function getAllPCs() {
    try {
        const pcs = localStorage.getItem(STORAGE_KEYS.PCS);
        if (!pcs) {
            // Initialiser avec des données d'exemple
            const samplePCs = getSamplePCs();
            localStorage.setItem(STORAGE_KEYS.PCS, JSON.stringify(samplePCs));
            return samplePCs;
        }
        return JSON.parse(pcs);
    } catch (error) {
        console.error('Erreur getAllPCs:', error);
        return [];
    }
}

// Sauvegarder tous les PCs
function saveAllPCs(pcs) {
    try {
        localStorage.setItem(STORAGE_KEYS.PCS, JSON.stringify(pcs));
        return true;
    } catch (error) {
        console.error('Erreur saveAllPCs:', error);
        return false;
    }
}

// Ajouter un PC
function addPC(pcData) {
    try {
        const pcs = getAllPCs();
        const newPC = {
            id: generateId(),
            ...pcData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system'
        };
        
        pcs.push(newPC);
        saveAllPCs(pcs);
        
        // Enregistrer l'activité
        logActivity('ADD_PC', `PC ajouté: ${pcData.name} (${pcData.ip})`);
        
        return newPC;
    } catch (error) {
        console.error('Erreur addPC:', error);
        throw error;
    }
}

// Mettre à jour un PC
function updatePC(id, pcData) {
    try {
        const pcs = getAllPCs();
        const index = pcs.findIndex(pc => pc.id === id);
        
        if (index === -1) {
            throw new Error('PC non trouvé');
        }
        
        pcs[index] = {
            ...pcs[index],
            ...pcData,
            updatedAt: new Date().toISOString(),
            updatedBy: getCurrentUser()?.username || 'system'
        };
        
        saveAllPCs(pcs);
        
        // Enregistrer l'activité
        logActivity('UPDATE_PC', `PC modifié: ${pcData.name || pcs[index].name} (${pcData.ip || pcs[index].ip})`);
        
        return pcs[index];
    } catch (error) {
        console.error('Erreur updatePC:', error);
        throw error;
    }
}

// Supprimer un PC
function deletePC(id) {
    try {
        const pcs = getAllPCs();
        const index = pcs.findIndex(pc => pc.id === id);
        
        if (index === -1) {
            throw new Error('PC non trouvé');
        }
        
        const deletedPC = pcs[index];
        pcs.splice(index, 1);
        saveAllPCs(pcs);
        
        // Enregistrer l'activité
        logActivity('DELETE_PC', `PC supprimé: ${deletedPC.name} (${deletedPC.ip})`);
        
        return true;
    } catch (error) {
        console.error('Erreur deletePC:', error);
        throw error;
    }
}

// Rechercher des PCs
function searchPCs(query) {
    try {
        const pcs = getAllPCs();
        const searchTerm = query.toLowerCase();
        
        return pcs.filter(pc => 
            pc.name.toLowerCase().includes(searchTerm) ||
            (pc.ip && pc.ip.includes(searchTerm)) ||
            (pc.user && pc.user.toLowerCase().includes(searchTerm)) ||
            (pc.department && pc.department.toLowerCase().includes(searchTerm)) ||
            (pc.type && pc.type.toLowerCase().includes(searchTerm))
        );
    } catch (error) {
        console.error('Erreur searchPCs:', error);
        return [];
    }
}

// Obtenir les statistiques des PCs
function getPCStats() {
    try {
        const pcs = getAllPCs();
        
        return {
            total: pcs.length,
            available: pcs.filter(pc => pc.status === 'AVAILABLE').length,
            inUse: pcs.filter(pc => pc.status === 'IN_USE').length,
            maintenance: pcs.filter(pc => pc.status === 'MAINTENANCE').length,
            retired: pcs.filter(pc => pc.status === 'RETIRED').length,
            reserved: pcs.filter(pc => pc.status === 'RESERVED').length
        };
    } catch (error) {
        console.error('Erreur getPCStats:', error);
        return {
            total: 0,
            available: 0,
            inUse: 0,
            maintenance: 0,
            retired: 0,
            reserved: 0
        };
    }
}

// ===== FONCTIONS UTILISATEURS =====

// Obtenir tous les utilisateurs
function getAllUsers() {
    try {
        const users = localStorage.getItem(STORAGE_KEYS.USERS);
        if (!users) {
            // Initialiser avec des données d'exemple
            const sampleUsers = getSampleUsers();
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(sampleUsers));
            return sampleUsers;
        }
        return JSON.parse(users);
    } catch (error) {
        console.error('Erreur getAllUsers:', error);
        return [];
    }
}

// Sauvegarder tous les utilisateurs
function saveAllUsers(users) {
    try {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        return true;
    } catch (error) {
        console.error('Erreur saveAllUsers:', error);
        return false;
    }
}

// Ajouter un utilisateur
function addUser(userData) {
    try {
        const users = getAllUsers();
        
        // Vérifier si l'utilisateur existe déjà
        const exists = users.some(u => 
            u.username === userData.username || u.email === userData.email
        );
        
        if (exists) {
            throw new Error('Un utilisateur avec ce nom ou email existe déjà');
        }
        
        const newUser = {
            id: generateId(),
            ...userData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system'
        };
        
        users.push(newUser);
        saveAllUsers(users);
        
        // Enregistrer l'activité
        logActivity('ADD_USER', `Utilisateur ajouté: ${userData.name}`);
        
        return newUser;
    } catch (error) {
        console.error('Erreur addUser:', error);
        throw error;
    }
}

// Mettre à jour un utilisateur
function updateUser(id, userData) {
    try {
        const users = getAllUsers();
        const index = users.findIndex(user => user.id === id);
        
        if (index === -1) {
            throw new Error('Utilisateur non trouvé');
        }
        
        users[index] = {
            ...users[index],
            ...userData,
            updatedAt: new Date().toISOString(),
            updatedBy: getCurrentUser()?.username || 'system'
        };
        
        saveAllUsers(users);
        
        // Enregistrer l'activité
        logActivity('UPDATE_USER', `Utilisateur modifié: ${userData.name || users[index].name}`);
        
        return users[index];
    } catch (error) {
        console.error('Erreur updateUser:', error);
        throw error;
    }
}

// Supprimer un utilisateur
function deleteUser(id) {
    try {
        const users = getAllUsers();
        const index = users.findIndex(user => user.id === id);
        
        if (index === -1) {
            throw new Error('Utilisateur non trouvé');
        }
        
        const deletedUser = users[index];
        users.splice(index, 1);
        saveAllUsers(users);
        
        // Enregistrer l'activité
        logActivity('DELETE_USER', `Utilisateur supprimé: ${deletedUser.name}`);
        
        return true;
    } catch (error) {
        console.error('Erreur deleteUser:', error);
        throw error;
    }
}

// Obtenir les statistiques des utilisateurs
function getUserStats() {
    try {
        const users = getAllUsers();
        
        return {
            total: users.length,
            active: users.filter(user => user.status === 'active').length,
            inactive: users.filter(user => user.status === 'inactive').length
        };
    } catch (error) {
        console.error('Erreur getUserStats:', error);
        return {
            total: 0,
            active: 0,
            inactive: 0
        };
    }
}

// ===== FONCTIONS ACTIVITÉS =====

// Enregistrer une activité
function logActivity(type, description) {
    try {
        const activities = getAllActivities();
        const currentUser = getCurrentUser();
        
        const activity = {
            id: generateId(),
            type: type,
            description: description,
            user: currentUser?.name || 'Système',
            username: currentUser?.username || 'system',
            timestamp: new Date().toISOString(),
            icon: getActivityIcon(type),
            color: getActivityColor(type)
        };
        
        activities.unshift(activity);
        
        // Garder seulement les 50 dernières activités
        if (activities.length > 50) {
            activities.length = 50;
        }
        
        localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
        
        return activity;
    } catch (error) {
        console.error('Erreur logActivity:', error);
    }
}

// Obtenir toutes les activités
function getAllActivities(limit = null) {
    try {
        const activities = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
        let allActivities = activities ? JSON.parse(activities) : [];
        
        // Initialiser si vide
        if (allActivities.length === 0) {
            allActivities = getSampleActivities();
            localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(allActivities));
        }
        
        return limit ? allActivities.slice(0, limit) : allActivities;
    } catch (error) {
        console.error('Erreur getAllActivities:', error);
        return [];
    }
}

// Obtenir l'icône d'activité
function getActivityIcon(type) {
    const icons = {
        'ADD_PC': 'fa-desktop',
        'UPDATE_PC': 'fa-edit',
        'DELETE_PC': 'fa-trash',
        'ADD_USER': 'fa-user-plus',
        'UPDATE_USER': 'fa-user-edit',
        'DELETE_USER': 'fa-user-minus',
        'LOGIN': 'fa-sign-in-alt',
        'LOGOUT': 'fa-sign-out-alt'
    };
    
    return icons[type] || 'fa-info-circle';
}

// Obtenir la couleur d'activité
function getActivityColor(type) {
    const colors = {
        'ADD_PC': '#28a745',
        'UPDATE_PC': '#17a2b8',
        'DELETE_PC': '#dc3545',
        'ADD_USER': '#28a745',
        'UPDATE_USER': '#17a2b8',
        'DELETE_USER': '#dc3545',
        'LOGIN': '#007bff',
        'LOGOUT': '#6c757d'
    };
    
    return colors[type] || '#6c757d';
}

// ===== FONCTIONS UTILITAIRES =====

// Générer un ID unique
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Obtenir l'utilisateur courant
function getCurrentUser() {
    try {
        const session = sessionStorage.getItem('userSession');
        return session ? JSON.parse(session) : null;
    } catch (error) {
        console.error('Erreur getCurrentUser:', error);
        return null;
    }
}

// Formater la date
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

// Formater la date et l'heure
function formatDateTime(dateString) {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return dateString;
    }
}

// Obtenir le temps écoulé
function getTimeAgo(dateString) {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);
        
        if (seconds < 60) return 'à l\'instant';
        
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `il y a ${minutes} min`;
        
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `il y a ${hours} h`;
        
        const days = Math.floor(hours / 24);
        if (days < 30) return `il y a ${days} j`;
        
        return formatDate(dateString);
    } catch (error) {
        return dateString;
    }
}

// Valider une adresse IP
function isValidIP(ip) {
    const ipRegex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipRegex.test(ip);
}

// Valider un email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Exporter les données
function exportData(type = 'all') {
    try {
        let data;
        let filename;
        
        switch(type) {
            case 'pcs':
                data = getAllPCs();
                filename = 'pcs_export.json';
                break;
            case 'users':
                data = getAllUsers();
                filename = 'users_export.json';
                break;
            case 'activities':
                data = getAllActivities();
                filename = 'activities_export.json';
                break;
            default:
                data = {
                    pcs: getAllPCs(),
                    users: getAllUsers(),
                    activities: getAllActivities(),
                    exportedAt: new Date().toISOString()
                };
                filename = 'inventory_export.json';
        }
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        return true;
    } catch (error) {
        console.error('Erreur exportData:', error);
        return false;
    }
}

// ===== DONNÉES D'EXEMPLE =====

function getSamplePCs() {
    return [
        {
            id: 'pc1',
            name: 'PC-DIR-001',
            ip: '192.168.1.10',
            type: 'Desktop',
            os: 'Windows 11',
            processor: 'Intel i7',
            ram: '16GB',
            storage: '512GB SSD',
            department: 'Direction',
            user: 'Jean Dupont',
            status: 'IN_USE',
            macAddress: '00:1A:2B:3C:4D:5E',
            purchaseDate: '2023-01-15',
            notes: 'PC du directeur',
            createdAt: '2023-01-15T09:00:00Z',
            createdBy: 'admin'
        },
        {
            id: 'pc2',
            name: 'PC-IT-001',
            ip: '192.168.1.20',
            type: 'Serveur',
            os: 'Ubuntu Server',
            processor: 'AMD EPYC',
            ram: '64GB',
            storage: '2TB SSD',
            department: 'Informatique',
            user: null,
            status: 'AVAILABLE',
            macAddress: '00:1B:2C:3D:4E:5F',
            purchaseDate: '2023-03-10',
            notes: 'Serveur principal',
            createdAt: '2023-03-10T14:30:00Z',
            createdBy: 'admin'
        },
        {
            id: 'pc3',
            name: 'PC-COM-001',
            ip: '192.168.1.30',
            type: 'Portable',
            os: 'Windows 10',
            processor: 'Intel i5',
            ram: '8GB',
            storage: '256GB SSD',
            department: 'Commercial',
            user: 'Marie Martin',
            status: 'IN_USE',
            macAddress: '00:1C:2D:3E:4F:5A',
            purchaseDate: '2022-11-05',
            notes: 'PC portable commercial',
            createdAt: '2022-11-05T11:20:00Z',
            createdBy: 'admin'
        },
        {
            id: 'pc4',
            name: 'PC-RH-001',
            ip: '192.168.1.40',
            type: 'All-in-One',
            os: 'Windows 10',
            processor: 'Intel i3',
            ram: '8GB',
            storage: '512GB SSD',
            department: 'Ressources Humaines',
            user: 'Sophie Laurent',
            status: 'MAINTENANCE',
            macAddress: '00:1D:2E:3F:5A:5B',
            purchaseDate: '2023-03-20',
            notes: 'Problème écran',
            createdAt: '2023-03-20T16:45:00Z',
            createdBy: 'tech'
        }
    ];
}

function getSampleUsers() {
    return [
        {
            id: 'user1',
            username: 'admin',
            name: 'Administrateur',
            email: 'admin@entreprise.com',
            phone: '01 23 45 67 89',
            department: 'Informatique',
            role: 'ADMIN',
            status: 'active',
            avatarColor: '#dc3545',
            createdAt: '2023-01-01T09:00:00Z',
            createdBy: 'system'
        },
        {
            id: 'user2',
            username: 'tech',
            name: 'Technicien IT',
            email: 'tech@entreprise.com',
            phone: '01 23 45 67 90',
            department: 'Informatique',
            role: 'TECHNICIAN',
            status: 'active',
            avatarColor: '#28a745',
            createdAt: '2023-01-02T10:30:00Z',
            createdBy: 'admin'
        },
        {
            id: 'user3',
            username: 'mmartin',
            name: 'Marie Martin',
            email: 'm.martin@entreprise.com',
            phone: '01 23 45 67 91',
            department: 'Commercial',
            role: 'USER',
            status: 'active',
            avatarColor: '#17a2b8',
            createdAt: '2023-01-03T11:15:00Z',
            createdBy: 'admin'
        },
        {
            id: 'user4',
            username: 'slaurent',
            name: 'Sophie Laurent',
            email: 's.laurent@entreprise.com',
            phone: '01 23 45 67 92',
            department: 'Ressources Humaines',
            role: 'USER',
            status: 'active',
            avatarColor: '#6c757d',
            createdAt: '2023-01-04T14:20:00Z',
            createdBy: 'admin'
        }
    ];
}

function getSampleActivities() {
    return [
        {
            id: 'act1',
            type: 'ADD_PC',
            description: 'PC ajouté: PC-DIR-001 (192.168.1.10)',
            user: 'Administrateur',
            username: 'admin',
            timestamp: '2023-01-15T09:00:00Z',
            icon: 'fa-desktop',
            color: '#28a745'
        },
        {
            id: 'act2',
            type: 'ADD_USER',
            description: 'Utilisateur ajouté: Marie Martin',
            user: 'Administrateur',
            username: 'admin',
            timestamp: '2023-01-03T11:15:00Z',
            icon: 'fa-user-plus',
            color: '#28a745'
        },
        {
            id: 'act3',
            type: 'UPDATE_PC',
            description: 'PC modifié: PC-RH-001 (192.168.1.40)',
            user: 'Technicien IT',
            username: 'tech',
            timestamp: '2023-03-21T10:30:00Z',
            icon: 'fa-edit',
            color: '#17a2b8'
        }
    ];
}

// ===== INITIALISATION =====

// Vérifier et initialiser le stockage
function initializeStorage() {
    console.log('Initialisation du stockage...');
    
    try {
        // Initialiser les PCs si vide
        if (!localStorage.getItem(STORAGE_KEYS.PCS)) {
            localStorage.setItem(STORAGE_KEYS.PCS, JSON.stringify(getSamplePCs()));
            console.log('PCs initialisés');
        }
        
        // Initialiser les utilisateurs si vide
        if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(getSampleUsers()));
            console.log('Utilisateurs initialisés');
        }
        
        // Initialiser les activités si vide
        if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
            localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(getSampleActivities()));
            console.log('Activités initialisées');
        }
        
        console.log('Stockage initialisé avec succès');
        return true;
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        return false;
    }
}


// ccccode


// Types de rapports
const REPORT_TYPES = {
    PC_INVENTORY: 'inventaire_pc',
    USER_LIST: 'liste_utilisateurs',
    MAINTENANCE: 'rapport_maintenance',
    ACTIVITY_LOG: 'journal_activites',
    STATISTICS: 'statistiques'
};

// Types de maintenance
const MAINTENANCE_TYPES = [
    'Réparation matérielle',
    'Mise à jour logicielle',
    'Nettoyage',
    'Remplacement',
    'Diagnostic',
    'Autre'
];

// Priorités de maintenance
const MAINTENANCE_PRIORITIES = {
    LOW: { label: 'Basse', color: '#28a745' },
    MEDIUM: { label: 'Moyenne', color: '#ffc107' },
    HIGH: { label: 'Haute', color: '#fd7e14' },
    CRITICAL: { label: 'Critique', color: '#dc3545' }
};

// Paramètres système par défaut
const DEFAULT_SETTINGS = {
    // Général
    companyName: 'Mon Entreprise',
    companyLogo: '',
    language: 'fr',
    timezone: 'Europe/Paris',
    
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    notifyOnMaintenance: true,
    notifyOnNewPC: true,
    
    // Sécurité
    sessionTimeout: 30, // minutes
    passwordPolicy: 'medium',
    twoFactorAuth: false,
    
    // Sauvegarde
    autoBackup: true,
    backupFrequency: 'daily', // daily, weekly, monthly
    backupRetention: 30, // jours
    backupLocation: 'local', // local, cloud
    
    // Interface
    theme: 'light', // light, dark
    sidebarCollapsed: false,
    animationsEnabled: true,
    
    // Rapports
    autoGenerateReports: false,
    reportFormat: 'pdf', // pdf, excel, csv
    reportSchedule: 'monthly'
};

// ===== NOUVEAU STOCKAGE =====

// Clés supplémentaires
STORAGE_KEYS.MAINTENANCE = 'inventory_maintenance';
STORAGE_KEYS.BACKUPS = 'inventory_backups';
STORAGE_KEYS.REPORTS = 'inventory_reports';
STORAGE_KEYS.SETTINGS = 'inventory_settings';

// ===== FONCTIONS MAINTENANCE =====

// Obtenir toutes les maintenances
function getAllMaintenance() {
    try {
        const maintenance = localStorage.getItem(STORAGE_KEYS.MAINTENANCE);
        if (!maintenance) {
            const sampleMaintenance = getSampleMaintenance();
            localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(sampleMaintenance));
            return sampleMaintenance;
        }
        return JSON.parse(maintenance);
    } catch (error) {
        console.error('Erreur getAllMaintenance:', error);
        return [];
    }
}

// Sauvegarder toutes les maintenances
function saveAllMaintenance(maintenance) {
    try {
        localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(maintenance));
        return true;
    } catch (error) {
        console.error('Erreur saveAllMaintenance:', error);
        return false;
    }
}

// Ajouter une maintenance
function addMaintenance(maintenanceData) {
    try {
        const maintenance = getAllMaintenance();
        const newMaintenance = {
            id: generateId(),
            ...maintenanceData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system',
            status: 'pending' // pending, in_progress, completed, cancelled
        };
        
        maintenance.push(newMaintenance);
        saveAllMaintenance(maintenance);
        
        // Enregistrer l'activité
        logActivity('ADD_MAINTENANCE', `Maintenance planifiée: ${maintenanceData.title}`);
        
        return newMaintenance;
    } catch (error) {
        console.error('Erreur addMaintenance:', error);
        throw error;
    }
}

// Mettre à jour une maintenance
function updateMaintenance(id, maintenanceData) {
    try {
        const maintenance = getAllMaintenance();
        const index = maintenance.findIndex(m => m.id === id);
        
        if (index === -1) {
            throw new Error('Maintenance non trouvée');
        }
        
        maintenance[index] = {
            ...maintenance[index],
            ...maintenanceData,
            updatedAt: new Date().toISOString(),
            updatedBy: getCurrentUser()?.username || 'system'
        };
        
        saveAllMaintenance(maintenance);
        
        // Enregistrer l'activité
        logActivity('UPDATE_MAINTENANCE', `Maintenance modifiée: ${maintenanceData.title || maintenance[index].title}`);
        
        return maintenance[index];
    } catch (error) {
        console.error('Erreur updateMaintenance:', error);
        throw error;
    }
}

// Supprimer une maintenance
function deleteMaintenance(id) {
    try {
        const maintenance = getAllMaintenance();
        const index = maintenance.findIndex(m => m.id === id);
        
        if (index === -1) {
            throw new Error('Maintenance non trouvée');
        }
        
        const deletedMaintenance = maintenance[index];
        maintenance.splice(index, 1);
        saveAllMaintenance(maintenance);
        
        // Enregistrer l'activité
        logActivity('DELETE_MAINTENANCE', `Maintenance supprimée: ${deletedMaintenance.title}`);
        
        return true;
    } catch (error) {
        console.error('Erreur deleteMaintenance:', error);
        throw error;
    }
}

// Obtenir les statistiques de maintenance
function getMaintenanceStats() {
    try {
        const maintenance = getAllMaintenance();
        
        return {
            total: maintenance.length,
            pending: maintenance.filter(m => m.status === 'pending').length,
            inProgress: maintenance.filter(m => m.status === 'in_progress').length,
            completed: maintenance.filter(m => m.status === 'completed').length,
            cancelled: maintenance.filter(m => m.status === 'cancelled').length,
            
            byPriority: maintenance.reduce((acc, m) => {
                acc[m.priority] = (acc[m.priority] || 0) + 1;
                return acc;
            }, {}),
            
            byType: maintenance.reduce((acc, m) => {
                acc[m.type] = (acc[m.type] || 0) + 1;
                return acc;
            }, {})
        };
    } catch (error) {
        console.error('Erreur getMaintenanceStats:', error);
        return {
            total: 0,
            pending: 0,
            inProgress: 0,
            completed: 0,
            cancelled: 0
        };
    }
}

// ===== FONCTIONS SAUVEGARDES =====

// Créer une sauvegarde
function createBackup(backupData) {
    try {
        const backups = getAllBackups();
        const newBackup = {
            id: generateId(),
            ...backupData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system'
        };
        
        backups.unshift(newBackup); // Ajouter au début
        
        // Garder seulement les 50 dernières sauvegardes
        if (backups.length > 50) {
            backups.length = 50;
        }
        
        localStorage.setItem(STORAGE_KEYS.BACKUPS, JSON.stringify(backups));
        
        // Enregistrer l'activité
        logActivity('CREATE_BACKUP', `Sauvegarde créée: ${backupData.name}`);
        
        return newBackup;
    } catch (error) {
        console.error('Erreur createBackup:', error);
        throw error;
    }
}

// Obtenir toutes les sauvegardes
function getAllBackups() {
    try {
        const backups = localStorage.getItem(STORAGE_KEYS.BACKUPS);
        return backups ? JSON.parse(backups) : [];
    } catch (error) {
        console.error('Erreur getAllBackups:', error);
        return [];
    }
}

// Supprimer une sauvegarde
function deleteBackup(id) {
    try {
        const backups = getAllBackups();
        const index = backups.findIndex(b => b.id === id);
        
        if (index === -1) {
            throw new Error('Sauvegarde non trouvée');
        }
        
        const deletedBackup = backups[index];
        backups.splice(index, 1);
        localStorage.setItem(STORAGE_KEYS.BACKUPS, JSON.stringify(backups));
        
        // Enregistrer l'activité
        logActivity('DELETE_BACKUP', `Sauvegarde supprimée: ${deletedBackup.name}`);
        
        return true;
    } catch (error) {
        console.error('Erreur deleteBackup:', error);
        throw error;
    }
}

// Créer une sauvegarde complète
function createFullBackup(name = 'Sauvegarde complète') {
    try {
        const backupData = {
            pcs: getAllPCs(),
            users: getAllUsers(),
            maintenance: getAllMaintenance(),
            activities: getAllActivities(null), // Toutes les activités
            settings: getSettings(),
            metadata: {
                version: '1.0.0',
                backupDate: new Date().toISOString(),
                itemCount: {
                    pcs: getAllPCs().length,
                    users: getAllUsers().length,
                    maintenance: getAllMaintenance().length,
                    activities: getAllActivities(null).length
                }
            }
        };
        
        const backup = {
            id: generateId(),
            name: name,
            type: 'full',
            size: JSON.stringify(backupData).length,
            data: backupData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system'
        };
        
        // Sauvegarder dans la liste des sauvegardes
        createBackup(backup);
        
        // Télécharger le fichier
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const link = document.createElement('a');
        link.setAttribute('href', dataUri);
        link.setAttribute('download', `backup_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        return backup;
    } catch (error) {
        console.error('Erreur createFullBackup:', error);
        throw error;
    }
}

// Restaurer depuis une sauvegarde
function restoreFromBackup(backupData) {
    try {
        if (!backupData || !backupData.data) {
            throw new Error('Données de sauvegarde invalides');
        }
        
        const { data } = backupData;
        
        // Restaurer les données
        if (data.pcs) saveAllPCs(data.pcs);
        if (data.users) saveAllUsers(data.users);
        if (data.maintenance) saveAllMaintenance(data.maintenance);
        if (data.activities) localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(data.activities));
        if (data.settings) saveSettings(data.settings);
        
        // Enregistrer l'activité
        logActivity('RESTORE_BACKUP', 'Système restauré depuis sauvegarde');
        
        return true;
    } catch (error) {
        console.error('Erreur restoreFromBackup:', error);
        throw error;
    }
}

// ===== FONCTIONS RAPPORTS =====

// Générer un rapport
function generateReport(type, options = {}) {
    try {
        let reportData;
        let filename;
        let format = options.format || 'json';
        
        switch(type) {
            case REPORT_TYPES.PC_INVENTORY:
                reportData = generatePCReport(options);
                filename = `rapport_pc_${new Date().toISOString().split('T')[0]}`;
                break;
                
            case REPORT_TYPES.USER_LIST:
                reportData = generateUserReport(options);
                filename = `rapport_utilisateurs_${new Date().toISOString().split('T')[0]}`;
                break;
                
            case REPORT_TYPES.MAINTENANCE:
                reportData = generateMaintenanceReport(options);
                filename = `rapport_maintenance_${new Date().toISOString().split('T')[0]}`;
                break;
                
            case REPORT_TYPES.ACTIVITY_LOG:
                reportData = generateActivityReport(options);
                filename = `journal_activites_${new Date().toISOString().split('T')[0]}`;
                break;
                
            case REPORT_TYPES.STATISTICS:
                reportData = generateStatisticsReport(options);
                filename = `statistiques_${new Date().toISOString().split('T')[0]}`;
                break;
                
            default:
                throw new Error('Type de rapport non supporté');
        }
        
        // Ajouter des métadonnées
        reportData.metadata = {
            generatedAt: new Date().toISOString(),
            generatedBy: getCurrentUser()?.username || 'system',
            reportType: type,
            format: format
        };
        
        // Sauvegarder le rapport
        saveReport(reportData, filename);
        
        // Exporter selon le format
        if (format === 'json') {
            exportJSON(reportData, filename);
        } else if (format === 'csv') {
            exportCSV(reportData, filename);
        } else if (format === 'excel') {
            exportExcel(reportData, filename);
        }
        
        // Enregistrer l'activité
        logActivity('GENERATE_REPORT', `Rapport généré: ${type}`);
        
        return reportData;
    } catch (error) {
        console.error('Erreur generateReport:', error);
        throw error;
    }
}

// Générer rapport PCs
function generatePCReport(options) {
    const pcs = getAllPCs();
    const stats = getPCStats();
    
    return {
        title: 'Rapport d\'inventaire des PCs',
        generatedDate: new Date().toISOString(),
        summary: {
            totalPCs: stats.total,
            byStatus: stats,
            byDepartment: stats.byDepartment,
            byType: stats.byType
        },
        details: pcs.map(pc => ({
            name: pc.name,
            ip: pc.ip,
            type: pc.type,
            department: pc.department,
            user: pc.user,
            status: STATUSES[pc.status]?.label || pc.status,
            purchaseDate: pc.purchaseDate,
            notes: pc.notes
        }))
    };
}

// Générer rapport utilisateurs
function generateUserReport(options) {
    const users = getAllUsers();
    const stats = getUserStats();
    
    return {
        title: 'Rapport des utilisateurs',
        generatedDate: new Date().toISOString(),
        summary: {
            totalUsers: stats.total,
            activeUsers: stats.active,
            inactiveUsers: stats.inactive,
            byRole: stats.byRole,
            byDepartment: stats.byDepartment
        },
        details: users.map(user => ({
            name: user.name,
            username: user.username,
            email: user.email,
            department: user.department,
            role: USER_ROLES[user.role]?.label || user.role,
            status: user.status,
            createdAt: user.createdAt
        }))
    };
}

// Générer rapport maintenance
function generateMaintenanceReport(options) {
    const maintenance = getAllMaintenance();
    const stats = getMaintenanceStats();
    
    return {
        title: 'Rapport de maintenance',
        generatedDate: new Date().toISOString(),
        summary: {
            totalMaintenance: stats.total,
            pending: stats.pending,
            inProgress: stats.inProgress,
            completed: stats.completed,
            cancelled: stats.cancelled,
            byPriority: stats.byPriority,
            byType: stats.byType
        },
        details: maintenance.map(m => ({
            title: m.title,
            pcName: m.pcName,
            type: m.type,
            priority: MAINTENANCE_PRIORITIES[m.priority]?.label || m.priority,
            status: m.status,
            scheduledDate: m.scheduledDate,
            completedDate: m.completedDate,
            description: m.description,
            technician: m.technician,
            cost: m.cost
        }))
    };
}

// Générer rapport activités
function generateActivityReport(options) {
    const activities = getAllActivities(null); // Toutes les activités
    
    return {
        title: 'Journal des activités',
        generatedDate: new Date().toISOString(),
        summary: {
            totalActivities: activities.length,
            period: {
                start: activities[activities.length - 1]?.timestamp,
                end: activities[0]?.timestamp
            }
        },
        details: activities.map(activity => ({
            timestamp: activity.timestamp,
            user: activity.user,
            action: activity.description,
            type: activity.type
        }))
    };
}

// Générer rapport statistiques
function generateStatisticsReport(options) {
    const pcStats = getPCStats();
    const userStats = getUserStats();
    const maintenanceStats = getMaintenanceStats();
    
    return {
        title: 'Rapport statistique complet',
        generatedDate: new Date().toISOString(),
        period: {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 jours
            end: new Date().toISOString()
        },
        pcStatistics: pcStats,
        userStatistics: userStats,
        maintenanceStatistics: maintenanceStats,
        systemUsage: {
            totalItems: pcStats.total + userStats.total + maintenanceStats.total,
            storageUsage: estimateStorageUsage(),
            activityCount: getAllActivities(null).length
        }
    };
}

// Sauvegarder un rapport
function saveReport(reportData, filename) {
    try {
        const reports = getAllReports();
        const report = {
            id: generateId(),
            name: filename,
            type: reportData.metadata?.reportType || 'custom',
            data: reportData,
            createdAt: new Date().toISOString(),
            createdBy: getCurrentUser()?.username || 'system',
            size: JSON.stringify(reportData).length
        };
        
        reports.unshift(report);
        
        // Garder seulement les 100 derniers rapports
        if (reports.length > 100) {
            reports.length = 100;
        }
        
        localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
        
        return report;
    } catch (error) {
        console.error('Erreur saveReport:', error);
        throw error;
    }
}

// Obtenir tous les rapports
function getAllReports() {
    try {
        const reports = localStorage.getItem(STORAGE_KEYS.REPORTS);
        return reports ? JSON.parse(reports) : [];
    } catch (error) {
        console.error('Erreur getAllReports:', error);
        return [];
    }
}

// ===== FONCTIONS PARAMÈTRES =====

// Obtenir les paramètres
function getSettings() {
    try {
        const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (!settings) {
            // Initialiser avec les paramètres par défaut
            saveSettings(DEFAULT_SETTINGS);
            return DEFAULT_SETTINGS;
        }
        return JSON.parse(settings);
    } catch (error) {
        console.error('Erreur getSettings:', error);
        return DEFAULT_SETTINGS;
    }
}

// Sauvegarder les paramètres
function saveSettings(settings) {
    try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
        return true;
    } catch (error) {
        console.error('Erreur saveSettings:', error);
        return false;
    }
}

// Mettre à jour les paramètres
function updateSettings(newSettings) {
    try {
        const currentSettings = getSettings();
        const updatedSettings = {
            ...currentSettings,
            ...newSettings,
            updatedAt: new Date().toISOString(),
            updatedBy: getCurrentUser()?.username || 'system'
        };
        
        saveSettings(updatedSettings);
        
        // Enregistrer l'activité
        logActivity('UPDATE_SETTINGS', 'Paramètres système mis à jour');
        
        return updatedSettings;
    } catch (error) {
        console.error('Erreur updateSettings:', error);
        throw error;
    }
}

// Réinitialiser les paramètres
function resetSettings() {
    try {
        saveSettings(DEFAULT_SETTINGS);
        
        // Enregistrer l'activité
        logActivity('RESET_SETTINGS', 'Paramètres système réinitialisés');
        
        return DEFAULT_SETTINGS;
    } catch (error) {
        console.error('Erreur resetSettings:', error);
        throw error;
    }
}

// ===== FONCTIONS D'EXPORT =====

// Exporter en JSON
function exportJSON(data, filename) {
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    downloadFile(dataUri, `${filename}.json`);
}

// Exporter en CSV
function exportCSV(data, filename) {
    let csv = '';
    
    // Convertir les données en CSV
    if (data.details && Array.isArray(data.details)) {
        // En-têtes
        const headers = Object.keys(data.details[0]);
        csv += headers.join(',') + '\n';
        
        // Données
        data.details.forEach(item => {
            const row = headers.map(header => {
                let value = item[header];
                // Gérer les valeurs avec virgules
                if (typeof value === 'string' && value.includes(',')) {
                    value = `"${value}"`;
                }
                return value || '';
            });
            csv += row.join(',') + '\n';
        });
    } else {
        // Pour les données simples
        csv = JSON.stringify(data);
    }
    
    const dataUri = 'data:text/csv;charset=utf-8,'+ encodeURIComponent(csv);
    downloadFile(dataUri, `${filename}.csv`);
}

// Exporter en Excel (simulé avec CSV)
function exportExcel(data, filename) {
    // Pour une vraie exportation Excel, on utiliserait une bibliothèque comme SheetJS
    // Ici on simule avec CSV
    exportCSV(data, filename);
}

// Télécharger un fichier
function downloadFile(dataUri, filename) {
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ===== FONCTIONS UTILITAIRES =====

// Estimer l'usage du stockage
function estimateStorageUsage() {
    try {
        let totalSize = 0;
        
        // Calculer la taille de chaque ensemble de données
        Object.values(STORAGE_KEYS).forEach(key => {
            const data = localStorage.getItem(key);
            if (data) {
                totalSize += data.length * 2; // Estimation en bytes
            }
        });
        
        return {
            bytes: totalSize,
            kilobytes: Math.round(totalSize / 1024 * 100) / 100,
            megabytes: Math.round(totalSize / (1024 * 1024) * 100) / 100
        };
    } catch (error) {
        console.error('Erreur estimateStorageUsage:', error);
        return { bytes: 0, kilobytes: 0, megabytes: 0 };
    }
}

// Obtenir les données système
function getSystemInfo() {
    return {
        appVersion: '1.0.0',
        lastBackup: getAllBackups()[0]?.createdAt || null,
        storageUsage: estimateStorageUsage(),
        itemCounts: {
            pcs: getAllPCs().length,
            users: getAllUsers().length,
            maintenance: getAllMaintenance().length,
            activities: getAllActivities(null).length,
            backups: getAllBackups().length,
            reports: getAllReports().length
        },
        settings: getSettings()
    };
}

// ===== DONNÉES D'EXEMPLE =====

function getSampleMaintenance() {
    return [
        {
            id: 'maint1',
            title: 'Remplacement écran PC-RH-001',
            pcId: 'pc4',
            pcName: 'PC-RH-001',
            type: 'Réparation matérielle',
            priority: 'HIGH',
            status: 'completed',
            description: 'Écran fissuré à remplacer',
            technician: 'Technicien IT',
            scheduledDate: '2023-03-25',
            completedDate: '2023-03-26',
            cost: 150,
            notes: 'Écran remplacé par un nouveau modèle',
            createdAt: '2023-03-20T16:45:00Z',
            createdBy: 'tech'
        },
        {
            id: 'maint2',
            title: 'Mise à jour Windows sur PC-COM-001',
            pcId: 'pc3',
            pcName: 'PC-COM-001',
            type: 'Mise à jour logicielle',
            priority: 'MEDIUM',
            status: 'pending',
            description: 'Mise à jour Windows 10 vers 11',
            technician: null,
            scheduledDate: '2023-04-15',
            completedDate: null,
            cost: 0,
            notes: 'À planifier en dehors des heures de travail',
            createdAt: '2023-04-01T10:30:00Z',
            createdBy: 'admin'
        },
        {
            id: 'maint3',
            title: 'Nettoyage serveur principal',
            pcId: 'pc2',
            pcName: 'PC-IT-001',
            type: 'Nettoyage',
            priority: 'LOW',
            status: 'in_progress',
            description: 'Nettoyage physique du serveur',
            technician: 'Technicien IT',
            scheduledDate: '2023-04-10',
            completedDate: null,
            cost: 0,
            notes: 'Nettoyage des ventilateurs et des filtres',
            createdAt: '2023-04-05T14:20:00Z',
            createdBy: 'tech'
        }
    ];
}

// ===== MISE À JOUR DE L'INITIALISATION =====

function initializeStorage() {
    console.log('Initialisation du stockage...');
    
    try {
        // Initialiser les PCs si vide
        if (!localStorage.getItem(STORAGE_KEYS.PCS)) {
            localStorage.setItem(STORAGE_KEYS.PCS, JSON.stringify(getSamplePCs()));
            console.log('PCs initialisés');
        }
        
        // Initialiser les utilisateurs si vide
        if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(getSampleUsers()));
            console.log('Utilisateurs initialisés');
        }
        
        // Initialiser les activités si vide
        if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
            localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(getSampleActivities()));
            console.log('Activités initialisées');
        }
        
        // Initialiser les maintenances si vide
        if (!localStorage.getItem(STORAGE_KEYS.MAINTENANCE)) {
            localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(getSampleMaintenance()));
            console.log('Maintenances initialisées');
        }
        
        // Initialiser les paramètres si vide
        if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
            console.log('Paramètres initialisés');
        }
        
        // Initialiser les sauvegardes si vide (vide par défaut)
        if (!localStorage.getItem(STORAGE_KEYS.BACKUPS)) {
            localStorage.setItem(STORAGE_KEYS.BACKUPS, JSON.stringify([]));
            console.log('Sauvegardes initialisées');
        }
        
        // Initialiser les rapports si vide (vide par défaut)
        if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
            localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify([]));
            console.log('Rapports initialisés');
        }
        
        console.log('Stockage initialisé avec succès');
        return true;
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
        return false;
    }
}

// ===== MISE À JOUR DES EXPORTS =====

// Mettre à jour l'objet InventoryData
window.InventoryData = {
    // Constantes existantes
    PC_TYPES,
    OPERATING_SYSTEMS,
    STATUSES,
    DEPARTMENTS,
    USER_ROLES,
    
    // Nouvelles constantes
    REPORT_TYPES,
    MAINTENANCE_TYPES,
    MAINTENANCE_PRIORITIES,
    DEFAULT_SETTINGS,
    
    // Fonctions PC existantes
    getAllPCs,
    addPC,
    updatePC,
    deletePC,
    searchPCs,
    getPCStats,
    
    // Fonctions utilisateurs existantes
    getAllUsers,
    addUser,
    updateUser,
    deleteUser,
    getUserStats,
    
    // Fonctions activités existantes
    logActivity,
    getAllActivities,
    
    // Nouvelles fonctions maintenance
    getAllMaintenance,
    addMaintenance,
    updateMaintenance,
    deleteMaintenance,
    getMaintenanceStats,
    
    // Nouvelles fonctions sauvegardes
    createBackup,
    getAllBackups,
    deleteBackup,
    createFullBackup,
    restoreFromBackup,
    
    // Nouvelles fonctions rapports
    generateReport,
    getAllReports,
    saveReport,
    
    // Nouvelles fonctions paramètres
    getSettings,
    saveSettings,
    updateSettings,
    resetSettings,
    
    // Fonctions utilitaires existantes
    getCurrentUser,
    formatDate,
    formatDateTime,
    getTimeAgo,
    isValidIP,
    isValidEmail,
    exportData,
    
    // Nouvelles fonctions utilitaires
    getSystemInfo,
    estimateStorageUsage,
    
    // Fonctions d'initialisation
    initializeStorage,
    
    // Données d'exemple
    getSamplePCs,
    getSampleUsers,
    getSampleMaintenance
};

// Initialiser au chargement
initializeStorage();

// ===== EXPORT DES FONCTIONS =====

// Créer un objet global pour toutes les fonctions
window.InventoryData = {
    // Constantes
    PC_TYPES,
    OPERATING_SYSTEMS,
    STATUSES,
    DEPARTMENTS,
    USER_ROLES,
    
    // Fonctions PC
    getAllPCs,
    addPC,
    updatePC,
    deletePC,
    searchPCs,
    getPCStats,
    
    // Fonctions utilisateurs
    getAllUsers,
    addUser,
    updateUser,
    deleteUser,
    getUserStats,
    
    // Fonctions activités
    logActivity,
    getAllActivities,
    
    // Fonctions utilitaires
    getCurrentUser,
    formatDate,
    formatDateTime,
    getTimeAgo,
    isValidIP,
    isValidEmail,
    exportData,
    
    // Fonctions d'initialisation
    initializeStorage,
    
    // Données d'exemple (pour test)
    getSamplePCs,
    getSampleUsers
};

// Message de confirmation
console.log('InventoryData chargé avec succès!');
console.log('PCs disponibles:', window.InventoryData.getAllPCs().length);
console.log('Utilisateurs disponibles:', window.InventoryData.getAllUsers().length);