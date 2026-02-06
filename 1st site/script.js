// Classe principale pour gérer le système de sauvegarde
class DataStorage {
    constructor() {
        this.storageKey = 'dataBackupSystem';
        this.data = this.loadFromLocalStorage();
    }

    // Charger les données depuis localStorage
    loadFromLocalStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            return {};
        }
    }

    // Sauvegarder dans localStorage
    saveToLocalStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            return true;
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            showNotification('Erreur lors de la sauvegarde', 'error');
            return false;
        }
    }

    // Ajouter ou modifier une donnée
    set(key, value) {
        if (!key || key.trim() === '') {
            showNotification('La clé ne peut pas être vide', 'error');
            return false;
        }
        
        this.data[key] = value;
        if (this.saveToLocalStorage()) {
            showNotification(`Donnée "${key}" sauvegardée avec succès`, 'success');
            return true;
        }
        return false;
    }

    // Récupérer une donnée
    get(key) {
        return this.data[key];
    }

    // Supprimer une donnée
    delete(key) {
        if (this.data.hasOwnProperty(key)) {
            delete this.data[key];
            if (this.saveToLocalStorage()) {
                showNotification(`Donnée "${key}" supprimée`, 'success');
                return true;
            }
        } else {
            showNotification('Clé introuvable', 'error');
        }
        return false;
    }

    // Obtenir toutes les clés
    getAllKeys() {
        return Object.keys(this.data);
    }

    // Obtenir toutes les données
    getAll() {
        return { ...this.data };
    }

    // Effacer toutes les données
    clear() {
        this.data = {};
        if (this.saveToLocalStorage()) {
            showNotification('Toutes les données ont été supprimées', 'success');
            return true;
        }
        return false;
    }

    // Obtenir le nombre d'entrées
    count() {
        return Object.keys(this.data).length;
    }

    // Calculer la taille approximative du stockage
    getSize() {
        const dataString = JSON.stringify(this.data);
        const bytes = new Blob([dataString]).size;
        return (bytes / 1024).toFixed(2); // Retourne la taille en KB
    }

    // Exporter les données en JSON
    export() {
        return JSON.stringify(this.data, null, 2);
    }

    // Importer des données depuis JSON
    import(jsonString) {
        try {
            const importedData = JSON.parse(jsonString);
            this.data = { ...this.data, ...importedData };
            if (this.saveToLocalStorage()) {
                showNotification('Données importées avec succès', 'success');
                return true;
            }
        } catch (error) {
            console.error('Erreur lors de l\'importation:', error);
            showNotification('Erreur: fichier JSON invalide', 'error');
        }
        return false;
    }
}

// Instance globale du système de stockage
const storage = new DataStorage();

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialiser l'application
function initializeApp() {
    setupEventListeners();
    loadAllData();
    updateStats();
}

// Configuration des écouteurs d'événements
function setupEventListeners() {
    const form = document.getElementById('dataForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }

    // Recherche en temps réel
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchData, 300));
    }
}

// Gérer la soumission du formulaire
function handleFormSubmit(event) {
    event.preventDefault();
    
    const keyInput = document.getElementById('dataKey');
    const valueInput = document.getElementById('dataValue');
    
    const key = keyInput.value.trim();
    const value = valueInput.value.trim();
    
    if (!key || !value) {
        showNotification('Veuillez remplir tous les champs', 'error');
        return;
    }
    
    if (storage.set(key, value)) {
        keyInput.value = '';
        valueInput.value = '';
        loadAllData();
        updateStats();
    }
}

// Charger et afficher toutes les données
function loadAllData() {
    const dataList = document.getElementById('dataList');
    const allData = storage.getAll();
    const keys = Object.keys(allData);
    
    if (keys.length === 0) {
        dataList.innerHTML = '<p style="text-align: center; color: #7f8c8d; padding: 20px;">Aucune donnée sauvegardée</p>';
        return;
    }
    
    dataList.innerHTML = keys.map(key => createDataItemHTML(key, allData[key])).join('');
}

// Créer le HTML pour un élément de données
function createDataItemHTML(key, value) {
    return `
        <div class="data-item">
            <div class="data-item-header">
                <span class="data-key">${escapeHtml(key)}</span>
                <div class="data-actions">
                    <button onclick="editData('${escapeHtml(key)}')" class="btn btn-info">✏️ Modifier</button>
                    <button onclick="confirmDelete('${escapeHtml(key)}')" class="btn btn-danger">🗑️ Supprimer</button>
                </div>
            </div>
            <div class="data-value">${escapeHtml(value)}</div>
        </div>
    `;
}

// Rechercher des données
function searchData() {
    const searchInput = document.getElementById('searchInput');
    const searchResult = document.getElementById('searchResult');
    const query = searchInput.value.trim().toLowerCase();
    
    if (!query) {
        searchResult.innerHTML = '';
        return;
    }
    
    const allData = storage.getAll();
    const results = Object.keys(allData).filter(key => 
        key.toLowerCase().includes(query)
    );
    
    if (results.length === 0) {
        searchResult.innerHTML = '<p style="color: #7f8c8d; font-style: italic;">Aucun résultat trouvé</p>';
        return;
    }
    
    searchResult.innerHTML = results.map(key => `
        <div class="data-item" style="margin-bottom: 10px;">
            <div class="data-item-header">
                <span class="data-key">${escapeHtml(key)}</span>
                <div class="data-actions">
                    <button onclick="editData('${escapeHtml(key)}')" class="btn btn-info">✏️</button>
                    <button onclick="confirmDelete('${escapeHtml(key)}')" class="btn btn-danger">🗑️</button>
                </div>
            </div>
            <div class="data-value">${escapeHtml(allData[key])}</div>
        </div>
    `).join('');
}

// Modifier une donnée
function editData(key) {
    const value = storage.get(key);
    if (value !== undefined) {
        document.getElementById('dataKey').value = key;
        document.getElementById('dataValue').value = value;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showNotification('Vous pouvez maintenant modifier cette donnée', 'info');
    }
}

// Confirmer la suppression
function confirmDelete(key) {
    showModal(
        'Confirmer la suppression',
        `Êtes-vous sûr de vouloir supprimer la clé "${key}" ?`,
        () => deleteData(key)
    );
}

// Supprimer une donnée
function deleteData(key) {
    if (storage.delete(key)) {
        loadAllData();
        updateStats();
        searchData(); // Rafraîchir les résultats de recherche
    }
    closeModal();
}

// Exporter toutes les données
function exportData() {
    const jsonData = storage.export();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('Données exportées avec succès', 'success');
}

// Importer des données
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        if (storage.import(content)) {
            loadAllData();
            updateStats();
        }
    };
    reader.readAsText(file);
    
    // Réinitialiser l'input pour permettre de réimporter le même fichier
    event.target.value = '';
}

// Confirmer l'effacement de toutes les données
function clearAllData() {
    showModal(
        'Attention !',
        'Êtes-vous sûr de vouloir supprimer TOUTES les données ? Cette action est irréversible.',
        () => {
            storage.clear();
            loadAllData();
            updateStats();
            closeModal();
        }
    );
}

// Mettre à jour les statistiques
function updateStats() {
    const totalEntries = document.getElementById('totalEntries');
    const storageSize = document.getElementById('storageSize');
    
    if (totalEntries) {
        totalEntries.textContent = storage.count();
    }
    
    if (storageSize) {
        storageSize.textContent = `${storage.getSize()} KB`;
    }
}

// Afficher une notification
function showNotification(message, type = 'info') {
    // Créer l'élément de notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Styles inline pour la notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 25px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '600',
        zIndex: '10000',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        animation: 'slideInRight 0.3s ease',
        maxWidth: '400px'
    });
    
    // Couleurs selon le type
    const colors = {
        success: '#4caf50',
        error: '#f44336',
        info: '#00bcd4',
        warning: '#ff9800'
    };
    notification.style.background = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Afficher le modal
function showModal(title, message, confirmCallback) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalConfirm = document.getElementById('modalConfirm');
    
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modal.classList.add('active');
    
    // Retirer l'ancien gestionnaire d'événement et en ajouter un nouveau
    const newConfirmBtn = modalConfirm.cloneNode(true);
    modalConfirm.parentNode.replaceChild(newConfirmBtn, modalConfirm);
    newConfirmBtn.addEventListener('click', confirmCallback);
}

// Fermer le modal
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
}

// Utilitaire: Échapper le HTML pour éviter les injections XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Utilitaire: Debounce pour limiter les appels de fonction
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Ajouter les animations CSS dynamiquement
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
// Classe pour gérer l'authentification
class AuthSystem {
    constructor() {
        this.storageKey = 'authSystem_users';
        this.currentUserKey = 'authSystem_currentUser';
        this.users = this.loadUsers();
        this.currentUser = this.loadCurrentUser();
    }

    // Charger les utilisateurs depuis localStorage
    loadUsers() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Erreur chargement utilisateurs:', error);
            return [];
        }
    }

    // Sauvegarder les utilisateurs
    saveUsers() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.users));
            return true;
        } catch (error) {
            console.error('Erreur sauvegarde utilisateurs:', error);
            return false;
        }
    }

    // Charger l'utilisateur actuel
    loadCurrentUser() {
        try {
            const stored = localStorage.getItem(this.currentUserKey);
            return stored ? JSON.parse(stored) : null;
        } catch (error) {
            return null;
        }
    }

    // Sauvegarder l'utilisateur actuel
    saveCurrentUser(user) {
        try {
            if (user) {
                localStorage.setItem(this.currentUserKey, JSON.stringify(user));
            } else {
                localStorage.removeItem(this.currentUserKey);
            }
            return true;
        } catch (error) {
            return false;
        }
    }

    // Inscription
    register(name, email, password) {
        // Vérifier si l'email existe déjà
        if (this.users.find(u => u.email === email)) {
            return { success: false, message: 'Cet email est déjà utilisé' };
        }

        // Créer le nouvel utilisateur
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: this.hashPassword(password),
            createdAt: new Date().toISOString(),
            lastLogin: null
        };

        this.users.push(newUser);
        
        if (this.saveUsers()) {
            return { success: true, message: 'Inscription réussie !' };
        } else {
            return { success: false, message: 'Erreur lors de l\'inscription' };
        }
    }

    // Connexion
    login(email, password, rememberMe = false) {
        const user = this.users.find(u => u.email === email);

        if (!user) {
            return { success: false, message: 'Email ou mot de passe incorrect' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: 'Email ou mot de passe incorrect' };
        }

        // Mettre à jour la dernière connexion
        user.lastLogin = new Date().toISOString();
        this.saveUsers();

        // Sauvegarder l'utilisateur actuel
        this.currentUser = user;
        this.saveCurrentUser(user);

        return { success: true, message: 'Connexion réussie !', user: user };
    }

    // Déconnexion
    logout() {
        this.currentUser = null;
        this.saveCurrentUser(null);
    }

    // Hash simple du mot de passe (en production, utiliser bcrypt ou similaire)
    hashPassword(password) {
        // Ceci est un hash très simple pour la démo
        // En production, utilisez une vraie fonction de hachage
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    }

    // Vérifier si un utilisateur est connecté
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Obtenir l'utilisateur actuel
    getCurrentUser() {
        return this.currentUser;
    }

    // Obtenir tous les utilisateurs (sans les mots de passe)
    getAllUsers() {
        return this.users.map(u => ({
            id: u.id,
            name: u.name,
            email: u.email,
            createdAt: u.createdAt,
            lastLogin: u.lastLogin
        }));
    }
}

// Instance globale
const auth = new AuthSystem();

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
});

function initializeAuth() {
    // Configurer les onglets
    setupTabs();
    
    // Vérifier si un utilisateur est déjà connecté
    if (auth.isLoggedIn()) {
        showDashboard();
    } else {
        showAuthPage();
    }
}

// Configuration des onglets
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

function switchTab(tab) {
    // Retirer la classe active de tous les boutons et formulaires
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.form-container').forEach(form => {
        form.classList.remove('active');
    });

    // Ajouter la classe active au bouton et formulaire sélectionné
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`${tab}Form`).classList.add('active');
}

// Gérer l'inscription
function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const acceptTerms = document.getElementById('acceptTerms').checked;

    // Validations
    if (!name || !email || !password) {
        showToast('Veuillez remplir tous les champs', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Le mot de passe doit contenir au moins 6 caractères', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showToast('Les mots de passe ne correspondent pas', 'error');
        return;
    }

    if (!acceptTerms) {
        showToast('Veuillez accepter les conditions d\'utilisation', 'error');
        return;
    }

    // Inscription
    const result = auth.register(name, email, password);

    if (result.success) {
        showToast(result.message, 'success');
        
        // Réinitialiser le formulaire
        event.target.reset();
        
        // Basculer vers l'onglet connexion après 1 seconde
        setTimeout(() => {
            switchTab('login');
            // Pré-remplir l'email
            document.getElementById('loginEmail').value = email;
        }, 1000);
    } else {
        showToast(result.message, 'error');
    }
}

// Gérer la connexion
function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    if (!email || !password) {
        showToast('Veuillez remplir tous les champs', 'error');
        return;
    }

    const result = auth.login(email, password, rememberMe);

    if (result.success) {
        showToast(result.message, 'success');
        
        // Réinitialiser le formulaire
        event.target.reset();
        
        // Afficher le dashboard après 500ms
        setTimeout(() => {
            showDashboard();
        }, 500);
    } else {
        showToast(result.message, 'error');
    }
}

// Gérer la déconnexion
function handleLogout() {
    auth.logout();
    showToast('Déconnexion réussie', 'success');
    
    setTimeout(() => {
        showAuthPage();
    }, 500);
}

// Afficher la page d'authentification
function showAuthPage() {
    document.getElementById('authPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
}

// Afficher le tableau de bord
function showDashboard() {
    const user = auth.getCurrentUser();
    
    if (!user) {
        showAuthPage();
        return;
    }

    // Mettre à jour les informations utilisateur
    const firstName = user.name.split(' ')[0];
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();

    document.getElementById('userName').textContent = user.name;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userInitials').textContent = initials;
    document.getElementById('welcomeName').textContent = firstName;
    document.getElementById('accountName').textContent = user.name;
    document.getElementById('accountEmail').textContent = user.email;

    // Statistiques
    document.getElementById('totalUsers').textContent = auth.getAllUsers().length;
    
    if (user.lastLogin) {
        const lastLogin = new Date(user.lastLogin);
        document.getElementById('lastLogin').textContent = formatDate(lastLogin);
    }

    if (user.createdAt) {
        const memberSince = new Date(user.createdAt);
        document.getElementById('memberSince').textContent = formatDate(memberSince);
    }

    // Changer de page
    document.getElementById('authPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
}

// Toggle visibilité du mot de passe
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const type = input.getAttribute('type');
    
    if (type === 'password') {
        input.setAttribute('type', 'text');
    } else {
        input.setAttribute('type', 'password');
    }
}

// Afficher un toast
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Afficher un modal
function showModal(title, content) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    modal.classList.add('active');
}

// Fermer le modal
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
}

// Afficher tous les utilisateurs
function showAllUsers() {
    const users = auth.getAllUsers();
    
    let content = '<div class="users-list">';
    
    if (users.length === 0) {
        content += '<p style="text-align: center; color: var(--text-secondary);">Aucun utilisateur enregistré</p>';
    } else {
        users.forEach(user => {
            const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
            const createdDate = formatDate(new Date(user.createdAt));
            
            content += `
                <div class="user-item">
                    <div class="user-item-avatar">${initials}</div>
                    <div class="user-item-info">
                        <span class="user-item-name">${user.name}</span>
                        <span class="user-item-email">${user.email}</span>
                        <small style="color: var(--text-secondary); font-size: 0.85em;">
                            Inscrit le ${createdDate}
                        </small>
                    </div>
                </div>
            `;
        });
    }
    
    content += '</div>';
    
    showModal('Tous les utilisateurs', content);
}

// Formater une date
function formatDate(date) {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('fr-FR', options);
}

// Fermer le modal en cliquant à l'extérieur
window.addEventListener('click', function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        closeModal();
    }
});