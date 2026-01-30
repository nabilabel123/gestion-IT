// ===== CONFIGURATION =====
let currentUser = null;
let currentPage = 'dashboard';

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard.js chargé');
    
    // Initialiser les données d'abord
    if (typeof initializeStorage === 'function') {
        initializeStorage();
    }
    
    // Vérifier l'authentification
    checkAuth();
    
    // Initialiser le dashboard
    initDashboard();
    
    // Mettre à jour l'heure
    updateTime();
    setInterval(updateTime, 1000);
});

function checkAuth() {
    const session = sessionStorage.getItem('userSession');
    
    if (!session) {
        console.error('Non authentifié, redirection vers login');
        window.location.href = 'index.html?session=expired';
        return;
    }
    
    try {
        currentUser = JSON.parse(session);
        console.log('Utilisateur connecté:', currentUser);
        updateUserInfo();
    } catch (e) {
        console.error('Erreur de session:', e);
        window.location.href = 'index.html';
    }
}

function initDashboard() {
    console.log('Initialisation du dashboard');
    
    // Initialiser les événements
    initSidebar();
    initTopbar();
    initEvents();
    
    // Charger les données initiales
    loadDashboardData();
}

// ===== SIDEBAR =====
function initSidebar() {
    console.log('Initialisation sidebar');
    
    // Toggle menu
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            document.querySelector('.main-content').classList.toggle('expanded');
        });
    }
    
    // Navigation
    const navLinks = document.querySelectorAll('.sidebar-menu a[data-page]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            if (page) {
                navigateTo(page);
            }
        });
    });
    
    // Déconnexion
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Voulez-vous vous déconnecter ?')) {
                sessionStorage.removeItem('userSession');
                window.location.href = 'index.html?logout=true';
            }
        });
    }
}

// ===== TOPBAR =====
function initTopbar() {
    console.log('Initialisation topbar');
    
    // Recherche
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    search(query);
                }
            }
        });
    }
    
    // Notifications
    const notifBtn = document.getElementById('notification-btn');
    if (notifBtn) {
        notifBtn.addEventListener('click', function() {
            const dropdown = document.getElementById('notification-dropdown');
            if (dropdown) {
                dropdown.classList.toggle('active');
            }
        });
    }
    
    // Boutons d'ajout
    const addPcBtn = document.getElementById('add-pc-btn');
    const addUserBtn = document.getElementById('add-user-btn');
    
    if (addPcBtn) {
        addPcBtn.addEventListener('click', showAddPCModal);
    }
    
    if (addUserBtn) {
        addUserBtn.addEventListener('click', showAddUserModal);
    }
}

// ===== ÉVÉNEMENTS GLOBAUX =====
function initEvents() {
    console.log('Initialisation événements');
    
    // Actions rapides
    const quickActions = document.querySelectorAll('.quick-action-btn');
    quickActions.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
    
    // Rafraîchir
    const refreshBtn = document.getElementById('refresh-activity');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadRecentActivities);
    }
}

// ===== NAVIGATION =====
function navigateTo(page) {
    console.log('Navigation vers:', page);
    
    if (page === currentPage) return;
    
    currentPage = page;
    
    // Mettre à jour le menu actif
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === page) {
            link.classList.add('active');
        }
    });
    
    // Mettre à jour le titre
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        pageTitle.textContent = getPageTitle(page);
    }
    
    // Cacher toutes les pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    // Afficher la page demandée
    const targetPage = document.getElementById(`${page}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Charger le contenu spécifique
    switch(page) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'pc-management':
            loadPCManagement();
            break;
        case 'user-management':
            loadUserManagement();
            break;
        default:
            console.log('Page non implémentée:', page);
    }
}

function getPageTitle(page) {
    const titles = {
        'dashboard': 'Tableau de bord',
        'pc-management': 'Gestion des PCs',
        'user-management': 'Gestion des utilisateurs',
        'inventory': 'Inventaire',
        'reports': 'Rapports',
        'settings': 'Paramètres'
    };
    
    return titles[page] || page;
}

// ===== DASHBOARD =====
function loadDashboardData() {
    console.log('Chargement données dashboard');
    
    updateStats();
    loadRecentActivities();
    loadRecentPCs();
}

function updateStats() {
    console.log('Mise à jour stats');
    
    if (typeof InventoryData === 'undefined') {
        console.error('InventoryData non défini');
        setTimeout(updateStats, 100); // Réessayer dans 100ms
        return;
    }
    
    try {
        // PCs
        const pcStats = InventoryData.getPCStats();
        const totalPcsElement = document.getElementById('total-pcs');
        const availablePcsElement = document.getElementById('available-pcs');
        const maintenanceNeededElement = document.getElementById('maintenance-needed');
        
        if (totalPcsElement) totalPcsElement.textContent = pcStats.total || 0;
        if (availablePcsElement) availablePcsElement.textContent = pcStats.available || 0;
        if (maintenanceNeededElement) maintenanceNeededElement.textContent = pcStats.maintenance || 0;
        
        // Badges
        const pcBadge = document.getElementById('pc-count');
        if (pcBadge) pcBadge.textContent = pcStats.total || 0;
        
        // Utilisateurs
        const userStats = InventoryData.getUserStats();
        const totalUsersElement = document.getElementById('total-users');
        if (totalUsersElement) totalUsersElement.textContent = userStats.total || 0;
        
        const userBadge = document.getElementById('user-count');
        if (userBadge) userBadge.textContent = userStats.total || 0;
        
    } catch (error) {
        console.error('Erreur updateStats:', error);
    }
}

function loadRecentActivities() {
    console.log('Chargement activités');
    
    if (typeof InventoryData === 'undefined') {
        console.error('InventoryData non défini');
        return;
    }
    
    const activities = InventoryData.getAllActivities(5);
    const container = document.getElementById('activity-list');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (activities.length === 0) {
        container.innerHTML = '<p class="text-muted">Aucune activité récente</p>';
        return;
    }
    
    activities.forEach(activity => {
        const timeAgo = InventoryData.getTimeAgo(activity.timestamp);
        
        const div = document.createElement('div');
        div.className = 'activity-item';
        div.innerHTML = `
            <div class="activity-icon" style="background: ${activity.color || '#4361ee'}">
                <i class="fas ${activity.icon || 'fa-info-circle'}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.description || 'Activité'}</p>
                <small><i class="fas fa-user"></i> ${activity.user || 'Système'} • ${timeAgo}</small>
            </div>
        `;
        
        container.appendChild(div);
    });
}

function loadRecentPCs() {
    console.log('Chargement PCs récents');
    
    if (typeof InventoryData === 'undefined') {
        console.error('InventoryData non défini');
        return;
    }
    
    const pcs = InventoryData.getAllPCs();
    const recent = pcs.slice(0, 5);
    const table = document.querySelector('#recent-pcs-table tbody');
    
    if (!table) return;
    
    table.innerHTML = '';
    
    if (recent.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">Aucun PC enregistré</td>
            </tr>
        `;
        return;
    }
    
    recent.forEach(pc => {
        const status = InventoryData.STATUSES[pc.status] || { label: 'Inconnu', color: '#6c757d' };
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${pc.name || 'Non nommé'}</td>
            <td>${pc.ip || '-'}</td>
            <td>${pc.department || '-'}</td>
            <td>${pc.user || '-'}</td>
            <td>
                <span class="badge" style="background: ${status.color}">
                    ${status.label}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editPC('${pc.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deletePC('${pc.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        table.appendChild(row);
    });
}

// ===== GESTION PCs =====
function loadPCManagement() {
    console.log('Chargement gestion PCs');
    
    const container = document.getElementById('pc-management-page');
    if (!container) return;
    
    container.innerHTML = `
        <div class="page-header">
            <h2>Gestion des PCs</h2>
            <button class="btn btn-primary" onclick="showAddPCModal()">
                <i class="fas fa-plus"></i> Ajouter PC
            </button>
        </div>
        
        <div class="filters">
            <div class="search-container">
                <i class="fas fa-search"></i>
                <input type="text" id="pc-search-input" placeholder="Rechercher..." 
                       class="form-control">
            </div>
        </div>
        
        <div class="table-responsive mt-3">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Nom</th>
                        <th>IP</th>
                        <th>Type</th>
                        <th>Service</th>
                        <th>Utilisateur</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="pc-table-body">
                    <!-- Rempli dynamiquement -->
                </tbody>
            </table>
        </div>
    `;
    
    // Événement recherche
    const searchInput = document.getElementById('pc-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            loadPCsTable(this.value);
        });
    }
    
    loadPCsTable();
}

function loadPCsTable(search = '') {
    console.log('Chargement table PCs');
    
    if (typeof InventoryData === 'undefined') {
        console.error('InventoryData non défini');
        return;
    }
    
    let pcs = InventoryData.getAllPCs();
    
    // Filtrer
    if (search) {
        const term = search.toLowerCase();
        pcs = pcs.filter(pc => 
            (pc.name && pc.name.toLowerCase().includes(term)) ||
            (pc.ip && pc.ip.includes(term)) ||
            (pc.user && pc.user.toLowerCase().includes(term)) ||
            (pc.department && pc.department.toLowerCase().includes(term))
        );
    }
    
    const tbody = document.getElementById('pc-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (pcs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">Aucun PC trouvé</td>
            </tr>
        `;
        return;
    }
    
    pcs.forEach(pc => {
        const status = InventoryData.STATUSES[pc.status] || { label: 'Inconnu', color: '#6c757d' };
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${pc.name || 'Non nommé'}</strong></td>
            <td>${pc.ip || '-'}</td>
            <td>${pc.type || '-'}</td>
            <td>${pc.department || '-'}</td>
            <td>${pc.user || '-'}</td>
            <td>
                <span class="badge" style="background: ${status.color}">
                    ${status.label}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewPC('${pc.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editPC('${pc.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deletePC('${pc.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// ===== MODALES PCs =====
function showAddPCModal() {
    console.log('Ouverture modal ajout PC');
    
    if (typeof InventoryData === 'undefined') {
        alert('Données non chargées. Veuillez rafraîchir la page.');
        return;
    }
    
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Ajouter un PC</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="pc-form">
                        <div class="form-group">
                            <label>Nom du PC *</label>
                            <input type="text" id="pc-name" class="form-control" required 
                                   placeholder="PC-DIR-001">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Adresse IP *</label>
                                <input type="text" id="pc-ip" class="form-control" required 
                                       placeholder="192.168.1.100">
                            </div>
                            <div class="form-group">
                                <label>Type</label>
                                <select id="pc-type" class="form-control">
                                    <option value="">Sélectionner</option>
                                    ${(InventoryData.PC_TYPES || []).map(type => 
                                        `<option value="${type}">${type}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Système d'exploitation</label>
                            <select id="pc-os" class="form-control">
                                <option value="">Sélectionner</option>
                                ${(InventoryData.OPERATING_SYSTEMS || []).map(os => 
                                    `<option value="${os}">${os}</option>`
                                ).join('')}
                            </select>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Service</label>
                                <select id="pc-department" class="form-control">
                                    <option value="">Sélectionner</option>
                                    ${(InventoryData.DEPARTMENTS || []).map(dept => 
                                        `<option value="${dept}">${dept}</option>`
                                    ).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Statut</label>
                                <select id="pc-status" class="form-control">
                                    ${Object.entries(InventoryData.STATUSES || {}).map(([key, status]) => 
                                        `<option value="${key}">${status.label}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Utilisateur attribué</label>
                            <input type="text" id="pc-user" class="form-control" 
                                   placeholder="Nom de l'utilisateur">
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
                    <button class="btn btn-primary" onclick="savePC()">Enregistrer</button>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function savePC() {
    console.log('Sauvegarde PC');
    
    const form = document.getElementById('pc-form');
    if (!form) {
        alert('Formulaire non trouvé');
        return;
    }
    
    if (!form.checkValidity()) {
        alert('Veuillez remplir les champs obligatoires');
        return;
    }
    
    const pcData = {
        name: document.getElementById('pc-name').value,
        ip: document.getElementById('pc-ip').value,
        type: document.getElementById('pc-type').value,
        os: document.getElementById('pc-os').value,
        department: document.getElementById('pc-department').value,
        status: document.getElementById('pc-status').value,
        user: document.getElementById('pc-user').value || null
    };
    
    if (typeof InventoryData === 'undefined') {
        alert('Erreur: données non disponibles');
        return;
    }
    
    try {
        InventoryData.addPC(pcData);
        showNotification('PC ajouté avec succès!', 'success');
        
        // Recharger
        if (currentPage === 'dashboard') {
            loadRecentPCs();
            updateStats();
        } else if (currentPage === 'pc-management') {
            loadPCsTable();
        }
        
        closeModal();
        
    } catch (error) {
        console.error('Erreur sauvegarde PC:', error);
        showNotification('Erreur lors de l\'ajout du PC', 'error');
    }
}

function editPC(pcId) {
    console.log('Modification PC:', pcId);
    
    if (typeof InventoryData === 'undefined') {
        alert('Données non chargées');
        return;
    }
    
    const pcs = InventoryData.getAllPCs();
    const pc = pcs.find(p => p.id === pcId);
    
    if (!pc) {
        alert('PC non trouvé');
        return;
    }
    
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Modifier PC: ${pc.name}</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="edit-pc-form">
                        <input type="hidden" id="edit-pc-id" value="${pc.id}">
                        
                        <div class="form-group">
                            <label>Nom du PC *</label>
                            <input type="text" id="edit-pc-name" class="form-control" 
                                   value="${pc.name}" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Adresse IP *</label>
                            <input type="text" id="edit-pc-ip" class="form-control" 
                                   value="${pc.ip}" required>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Type</label>
                                <select id="edit-pc-type" class="form-control">
                                    ${(InventoryData.PC_TYPES || []).map(type => 
                                        `<option value="${type}" ${type === pc.type ? 'selected' : ''}>
                                            ${type}
                                        </option>`
                                    ).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Statut</label>
                                <select id="edit-pc-status" class="form-control">
                                    ${Object.entries(InventoryData.STATUSES || {}).map(([key, status]) => 
                                        `<option value="${key}" ${key === pc.status ? 'selected' : ''}>
                                            ${status.label}
                                        </option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Utilisateur attribué</label>
                            <input type="text" id="edit-pc-user" class="form-control" 
                                   value="${pc.user || ''}">
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
                    <button class="btn btn-primary" onclick="updatePC()">Enregistrer</button>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function updatePC() {
    const pcId = document.getElementById('edit-pc-id')?.value;
    if (!pcId) {
        showNotification('ID PC non trouvé', 'error');
        return;
    }
    
    const pcData = {
        name: document.getElementById('edit-pc-name').value,
        ip: document.getElementById('edit-pc-ip').value,
        type: document.getElementById('edit-pc-type').value,
        status: document.getElementById('edit-pc-status').value,
        user: document.getElementById('edit-pc-user').value || null
    };
    
    try {
        InventoryData.updatePC(pcId, pcData);
        showNotification('PC modifié avec succès!', 'success');
        
        // Recharger
        if (currentPage === 'dashboard') {
            loadRecentPCs();
        } else if (currentPage === 'pc-management') {
            loadPCsTable();
        }
        
        closeModal();
        
    } catch (error) {
        console.error('Erreur modification PC:', error);
        showNotification('Erreur lors de la modification', 'error');
    }
}

function deletePC(pcId) {
    if (!confirm('Voulez-vous vraiment supprimer ce PC ?')) {
        return;
    }
    
    try {
        InventoryData.deletePC(pcId);
        showNotification('PC supprimé avec succès!', 'success');
        
        // Recharger
        if (currentPage === 'dashboard') {
            loadRecentPCs();
            updateStats();
        } else if (currentPage === 'pc-management') {
            loadPCsTable();
        }
        
    } catch (error) {
        console.error('Erreur suppression PC:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

function viewPC(pcId) {
    console.log('Voir PC:', pcId);
    
    if (typeof InventoryData === 'undefined') {
        alert('Données non chargées');
        return;
    }
    
    const pcs = InventoryData.getAllPCs();
    const pc = pcs.find(p => p.id === pcId);
    
    if (!pc) {
        alert('PC non trouvé');
        return;
    }
    
    const status = InventoryData.STATUSES[pc.status] || { label: 'Inconnu', color: '#6c757d' };
    
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Détails du PC: ${pc.name}</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="pc-details">
                        <div class="detail-row">
                            <label>Adresse IP:</label>
                            <span>${pc.ip || '-'}</span>
                        </div>
                        <div class="detail-row">
                            <label>Type:</label>
                            <span>${pc.type || '-'}</span>
                        </div>
                        <div class="detail-row">
                            <label>Système d'exploitation:</label>
                            <span>${pc.os || '-'}</span>
                        </div>
                        <div class="detail-row">
                            <label>Service:</label>
                            <span>${pc.department || '-'}</span>
                        </div>
                        <div class="detail-row">
                            <label>Utilisateur:</label>
                            <span>${pc.user || 'Non attribué'}</span>
                        </div>
                        <div class="detail-row">
                            <label>Statut:</label>
                            <span class="badge" style="background: ${status.color}">
                                ${status.label}
                            </span>
                        </div>
                        ${pc.createdAt ? `
                            <div class="detail-row">
                                <label>Créé le:</label>
                                <span>${new Date(pc.createdAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal()">Fermer</button>
                    <button class="btn btn-primary" onclick="editPC('${pcId}')">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// ===== GESTION UTILISATEURS =====
function loadUserManagement() {
    console.log('Chargement gestion utilisateurs');
    
    const container = document.getElementById('user-management-page');
    if (!container) return;
    
    container.innerHTML = `
        <div class="page-header">
            <h2>Gestion des utilisateurs</h2>
            <button class="btn btn-primary" onclick="showAddUserModal()">
                <i class="fas fa-user-plus"></i> Ajouter utilisateur
            </button>
        </div>
        
        <div class="table-responsive mt-3">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Nom</th>
                        <th>Email</th>
                        <th>Service</th>
                        <th>Rôle</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="user-table-body">
                    <!-- Rempli dynamiquement -->
                </tbody>
            </table>
        </div>
    `;
    
    loadUsersTable();
}

function loadUsersTable() {
    console.log('Chargement table utilisateurs');
    
    if (typeof InventoryData === 'undefined') {
        console.error('InventoryData non défini');
        return;
    }
    
    const users = InventoryData.getAllUsers();
    const tbody = document.getElementById('user-table-body');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">Aucun utilisateur enregistré</td>
            </tr>
        `;
        return;
    }
    
    users.forEach(user => {
        const role = InventoryData.USER_ROLES[user.role] || { label: 'Inconnu', color: '#6c757d' };
        const statusBadge = user.status === 'active' 
            ? '<span class="badge badge-success">Actif</span>'
            : '<span class="badge badge-secondary">Inactif</span>';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <strong>${user.name || 'Non nommé'}</strong>
                <br><small>${user.username || ''}</small>
            </td>
            <td>${user.email || '-'}</td>
            <td>${user.department || '-'}</td>
            <td><span class="badge" style="background: ${role.color}">${role.label}</span></td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editUser('${user.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteUser('${user.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

function showAddUserModal() {
    console.log('Ouverture modal ajout utilisateur');
    
    if (typeof InventoryData === 'undefined') {
        alert('Données non chargées');
        return;
    }
    
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Ajouter un utilisateur</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="user-form">
                        <div class="form-group">
                            <label>Nom complet *</label>
                            <input type="text" id="user-name" class="form-control" required 
                                   placeholder="Jean Dupont">
                        </div>
                        
                        <div class="form-group">
                            <label>Nom d'utilisateur *</label>
                            <input type="text" id="user-username" class="form-control" required 
                                   placeholder="jdupont">
                        </div>
                        
                        <div class="form-group">
                            <label>Email *</label>
                            <input type="email" id="user-email" class="form-control" required 
                                   placeholder="j.dupont@entreprise.com">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Service</label>
                                <select id="user-department" class="form-control">
                                    <option value="">Sélectionner</option>
                                    ${(InventoryData.DEPARTMENTS || []).map(dept => 
                                        `<option value="${dept}">${dept}</option>`
                                    ).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Rôle</label>
                                <select id="user-role" class="form-control">
                                    ${Object.entries(InventoryData.USER_ROLES || {}).map(([key, role]) => 
                                        `<option value="${key}">${role.label}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
                    <button class="btn btn-primary" onclick="saveUser()">Enregistrer</button>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function saveUser() {
    const form = document.getElementById('user-form');
    if (!form) {
        alert('Formulaire non trouvé');
        return;
    }
    
    if (!form.checkValidity()) {
        alert('Veuillez remplir les champs obligatoires');
        return;
    }
    
    const userData = {
        name: document.getElementById('user-name').value,
        username: document.getElementById('user-username').value,
        email: document.getElementById('user-email').value,
        department: document.getElementById('user-department').value,
        role: document.getElementById('user-role').value,
        status: 'active',
        avatarColor: '#667eea'
    };
    
    try {
        InventoryData.addUser(userData);
        showNotification('Utilisateur ajouté avec succès!', 'success');
        
        if (currentPage === 'user-management') {
            loadUsersTable();
            updateStats();
        }
        
        closeModal();
        
    } catch (error) {
        console.error('Erreur sauvegarde utilisateur:', error);
        showNotification('Erreur lors de l\'ajout', 'error');
    }
}

function editUser(userId) {
    console.log('Modification utilisateur:', userId);
    
    if (typeof InventoryData === 'undefined') {
        alert('Données non chargées');
        return;
    }
    
    const users = InventoryData.getAllUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        alert('Utilisateur non trouvé');
        return;
    }
    
    const modalHTML = `
        <div class="modal active">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Modifier utilisateur: ${user.name}</h3>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="edit-user-form">
                        <input type="hidden" id="edit-user-id" value="${user.id}">
                        
                        <div class="form-group">
                            <label>Nom complet *</label>
                            <input type="text" id="edit-user-name" class="form-control" 
                                   value="${user.name}" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Nom d'utilisateur *</label>
                            <input type="text" id="edit-user-username" class="form-control" 
                                   value="${user.username}" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Email *</label>
                            <input type="email" id="edit-user-email" class="form-control" 
                                   value="${user.email}" required>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label>Service</label>
                                <select id="edit-user-department" class="form-control">
                                    <option value="">Sélectionner</option>
                                    ${(InventoryData.DEPARTMENTS || []).map(dept => 
                                        `<option value="${dept}" ${dept === user.department ? 'selected' : ''}>
                                            ${dept}
                                        </option>`
                                    ).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Rôle</label>
                                <select id="edit-user-role" class="form-control">
                                    ${Object.entries(InventoryData.USER_ROLES || {}).map(([key, role]) => 
                                        `<option value="${key}" ${key === user.role ? 'selected' : ''}>
                                            ${role.label}
                                        </option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Statut</label>
                            <select id="edit-user-status" class="form-control">
                                <option value="active" ${user.status === 'active' ? 'selected' : ''}>Actif</option>
                                <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Inactif</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
                    <button class="btn btn-primary" onclick="updateUser()">Enregistrer</button>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function updateUser() {
    const userId = document.getElementById('edit-user-id')?.value;
    if (!userId) {
        showNotification('ID utilisateur non trouvé', 'error');
        return;
    }
    
    const userData = {
        name: document.getElementById('edit-user-name').value,
        username: document.getElementById('edit-user-username').value,
        email: document.getElementById('edit-user-email').value,
        department: document.getElementById('edit-user-department').value,
        role: document.getElementById('edit-user-role').value,
        status: document.getElementById('edit-user-status').value
    };
    
    try {
        InventoryData.updateUser(userId, userData);
        showNotification('Utilisateur modifié avec succès!', 'success');
        
        if (currentPage === 'user-management') {
            loadUsersTable();
            updateStats();
        }
        
        closeModal();
        
    } catch (error) {
        console.error('Erreur modification utilisateur:', error);
        showNotification('Erreur lors de la modification', 'error');
    }
}

function deleteUser(userId) {
    if (!confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
        return;
    }
    
    try {
        InventoryData.deleteUser(userId);
        showNotification('Utilisateur supprimé avec succès!', 'success');
        
        if (currentPage === 'user-management') {
            loadUsersTable();
            updateStats();
        }
        
    } catch (error) {
        console.error('Erreur suppression utilisateur:', error);
        showNotification('Erreur lors de la suppression', 'error');
    }
}

// ===== FONCTIONS UTILITAIRES =====
function updateUserInfo() {
    if (!currentUser) return;
    
    const nameElement = document.getElementById('admin-name');
    const roleElement = document.getElementById('admin-role');
    const avatarElement = document.getElementById('admin-avatar');
    
    if (nameElement) nameElement.textContent = currentUser.name;
    if (roleElement) {
        const role = InventoryData?.USER_ROLES?.[currentUser.role];
        roleElement.textContent = role ? role.label : currentUser.role;
    }
    if (avatarElement && currentUser.avatarColor) {
        avatarElement.style.backgroundColor = currentUser.avatarColor;
    }
}

function updateTime() {
    const now = new Date();
    
    const dateElement = document.getElementById('current-date');
    const timeElement = document.getElementById('current-time');
    
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }
}

function search(query) {
    console.log('Recherche:', query);
    
    if (query.trim() === '') {
        return;
    }
    
    // Recherche dans les PCs
    if (typeof InventoryData !== 'undefined') {
        const pcs = InventoryData.searchPCs(query);
        if (pcs.length > 0) {
            navigateTo('pc-management');
            setTimeout(() => {
                const searchInput = document.getElementById('pc-search-input');
                if (searchInput) {
                    searchInput.value = query;
                    loadPCsTable(query);
                }
            }, 100);
            return;
        }
    }
    
    // Si aucune correspondance
    showNotification(`Aucun résultat pour "${query}"`, 'info');
}

function handleQuickAction(action) {
    console.log('Action rapide:', action);
    
    switch(action) {
        case 'add-pc':
            showAddPCModal();
            break;
        case 'add-user':
            showAddUserModal();
            break;
        case 'generate-report':
            alert('Génération de rapport - Fonction à implémenter');
            break;
        default:
            console.log('Action non gérée:', action);
    }
}

function showModal(html) {
    // Supprimer toute modale existante
    const existing = document.querySelector('.modal');
    if (existing) existing.remove();
    
    // Ajouter la nouvelle
    document.body.insertAdjacentHTML('beforeend', html);
}

function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) modal.remove();
}

function showNotification(message, type = 'info') {
    // Créer la notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 
                          type === 'error' ? 'fa-exclamation-circle' : 
                          'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Ajouter au body
    document.body.appendChild(notification);
    
    // Supprimer après 5 secondes
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Styles pour les notifications (s'assurer qu'ils sont ajoutés une seule fois)
if (!document.querySelector('style#notification-styles')) {
    const notificationStyles = document.createElement('style');
    notificationStyles.id = 'notification-styles';
    notificationStyles.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            padding: 15px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            min-width: 300px;
            z-index: 9999;
            animation: slideIn 0.3s ease;
            border-left: 4px solid #4a6bff;
        }
        
        .notification-success {
            border-left-color: #28a745;
        }
        
        .notification-error {
            border-left-color: #dc3545;
        }
        
        .notification-warning {
            border-left-color: #ffc107;
        }
        
        .notification-info {
            border-left-color: #17a2b8;
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-success .notification-content i {
            color: #28a745;
        }
        
        .notification-error .notification-content i {
            color: #dc3545;
        }
        
        .notification-warning .notification-content i {
            color: #ffc107;
        }
        
        .notification-info .notification-content i {
            color: #17a2b8;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: #999;
            cursor: pointer;
            padding: 5px;
        }
        
        .notification-close:hover {
            color: #333;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateX(100%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
    `;
    
    document.head.appendChild(notificationStyles);
}

// Exporter les fonctions globales
window.editPC = editPC;
window.deletePC = deletePC;
window.viewPC = viewPC;
window.showAddPCModal = showAddPCModal;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.showAddUserModal = showAddUserModal;
window.closeModal = closeModal;
window.updatePC = updatePC;
window.updateUser = updateUser;
window.savePC = savePC;
window.saveUser = saveUser;