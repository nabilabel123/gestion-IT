// Configuration des utilisateurs
const USERS = {
    admin: {
        password: 'admin123',
        name: 'Administrateur',
        role: 'admin',
        avatarColor: '#667eea'
    },
    tech: {
        password: 'tech123',
        name: 'Technicien IT',
        role: 'technicien',
        avatarColor: '#28a745'
    },
    user: {
        password: 'user123',
        name: 'Utilisateur Standard',
        role: 'utilisateur',
        avatarColor: '#6c757d'
    }
};

// Éléments DOM
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const errorMessage = document.getElementById('error-message');
const rememberCheckbox = document.getElementById('remember');

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si des identifiants sont stockés
    const savedUsername = localStorage.getItem('rememberedUsername');
    const savedPassword = localStorage.getItem('rememberedPassword');
    
    if (savedUsername && savedPassword) {
        usernameInput.value = savedUsername;
        passwordInput.value = savedPassword;
        rememberCheckbox.checked = true;
    }
    
    // Focus sur le champ username
    usernameInput.focus();
    
    // Vérifier si redirection depuis déconnexion
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('logout') === 'true') {
        showSuccessMessage('Vous avez été déconnecté avec succès.');
    }
    
    // Vérifier session expirée
    if (urlParams.get('session') === 'expired') {
        showErrorMessage('Votre session a expiré. Veuillez vous reconnecter.');
    }
});

// Afficher/masquer le mot de passe
togglePasswordBtn.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    const icon = this.querySelector('i');
    icon.classList.toggle('fa-eye');
    icon.classList.toggle('fa-eye-slash');
});

// Gestion de la connexion
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;
    
    // Validation basique
    if (!username || !password) {
        showErrorMessage('Veuillez remplir tous les champs.');
        return;
    }
    
    // Vérification des identifiants
    const user = USERS[username];
    
    if (user && user.password === password) {
        // Connexion réussie
        hideErrorMessage();
        
        // Stocker les identifiants si "Se souvenir de moi" est coché
        if (remember) {
            localStorage.setItem('rememberedUsername', username);
            localStorage.setItem('rememberedPassword', password);
        } else {
            localStorage.removeItem('rememberedUsername');
            localStorage.removeItem('rememberedPassword');
        }
        
        // Stocker les informations de session
        const sessionData = {
            username: username,
            name: user.name,
            role: user.role,
            avatarColor: user.avatarColor,
            loginTime: new Date().toISOString(),
            token: generateToken()
        };
        
        sessionStorage.setItem('userSession', JSON.stringify(sessionData));
        
        // Simuler un délai de chargement
        showLoading();
        
        // Redirection vers le dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        
    } else {
        // Identifiants incorrects
        showErrorMessage('Nom d\'utilisateur ou mot de passe incorrect.');
        
        // Animation de shake
        loginForm.classList.add('shake');
        setTimeout(() => {
            loginForm.classList.remove('shake');
        }, 500);
        
        // Focus sur le champ mot de passe
        passwordInput.focus();
        passwordInput.select();
    }
});

// Fonctions d'affichage des messages
function showErrorMessage(message) {
    errorMessage.querySelector('span').textContent = message;
    errorMessage.classList.add('active');
}

function hideErrorMessage() {
    errorMessage.classList.remove('active');
}

function showSuccessMessage(message) {
    // Créer un message temporaire
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    document.querySelector('.login-card').insertBefore(successDiv, loginForm);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Génération de token simple
function generateToken() {
    return 'token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
}

// Affichage du loading
function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading-overlay';
    loadingDiv.innerHTML = `
        <div class="spinner"></div>
        <p>Connexion en cours...</p>
    `;
    
    document.body.appendChild(loadingDiv);
    
    setTimeout(() => {
        loadingDiv.remove();
    }, 1500);
}

// Gestion de la touche Entrée
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !loginForm.contains(e.target)) {
        usernameInput.focus();
    }
});

// Animation CSS pour le shake
const style = document.createElement('style');
style.textContent = `
    .shake {
        animation: shake 0.5s ease;
    }
    
    .success-message {
        background: #d1e7dd;
        border: 1px solid #badbcc;
        border-left: 4px solid #28a745;
        border-radius: 8px;
        padding: 12px 15px;
        margin-bottom: 20px;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideDown 0.3s ease;
    }
    
    .success-message i {
        color: #28a745;
        font-size: 18px;
    }
    
    .success-message span {
        color: #0f5132;
        font-size: 14px;
    }
    
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;

document.head.appendChild(style);