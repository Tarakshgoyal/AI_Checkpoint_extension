import { AuthService } from '../services/auth';
import { CheckpointService } from '../services/checkpoint';

class PopupManager {
    private authService: AuthService;
    private checkpointService: CheckpointService;
    private loginForm: HTMLElement;
    private registerForm: HTMLElement;
    private mainContent: HTMLElement;

    constructor() {
        this.authService = AuthService.getInstance();
        this.checkpointService = CheckpointService.getInstance();
        
        this.loginForm = document.getElementById('loginForm')!;
        this.registerForm = document.getElementById('registerForm')!;
        this.mainContent = document.getElementById('mainContent')!;

        this.setupEventListeners();
        this.checkAuthStatus();
    }

    private setupEventListeners() {
        // Auth navigation
        document.getElementById('showRegister')?.addEventListener('click', () => this.showForm('register'));
        document.getElementById('showLogin')?.addEventListener('click', () => this.showForm('login'));

        // Login form
        document.getElementById('loginButton')?.addEventListener('click', () => this.handleLogin());

        // Register form
        document.getElementById('registerButton')?.addEventListener('click', () => this.handleRegister());

        // Logout
        document.getElementById('logoutButton')?.addEventListener('click', () => this.handleLogout());
    }

    private showForm(form: 'login' | 'register' | 'main') {
        this.loginForm.classList.add('hidden');
        this.registerForm.classList.add('hidden');
        this.mainContent.classList.add('hidden');

        switch (form) {
            case 'login':
                this.loginForm.classList.remove('hidden');
                break;
            case 'register':
                this.registerForm.classList.remove('hidden');
                break;
            case 'main':
                this.mainContent.classList.remove('hidden');
                this.updateStats();
                break;
        }
    }

    private async handleLogin() {
        const email = (document.getElementById('loginEmail') as HTMLInputElement).value;
        const password = (document.getElementById('loginPassword') as HTMLInputElement).value;

        try {
            await this.authService.login(email, password);
            this.showForm('main');
        } catch (error) {
            console.error('Login failed:', error);
            alert('Login failed. Please check your credentials and try again.');
        }
    }

    private async handleRegister() {
        const email = (document.getElementById('registerEmail') as HTMLInputElement).value;
        const password = (document.getElementById('registerPassword') as HTMLInputElement).value;

        try {
            await this.authService.register(email, password);
            this.showForm('main');
        } catch (error) {
            console.error('Registration failed:', error);
            alert('Registration failed. Please try again.');
        }
    }

    private handleLogout() {
        this.authService.clearToken();
        this.showForm('login');
    }

    private checkAuthStatus() {
        if (this.authService.isAuthenticated()) {
            this.showForm('main');
        } else {
            this.showForm('login');
        }
    }

    private async updateStats() {
        try {
            const checkpoints = await this.checkpointService.getCheckpoints();
            const countElement = document.getElementById('checkpointCount');
            if (countElement) {
                countElement.textContent = checkpoints.length.toString();
            }
        } catch (error) {
            console.error('Failed to fetch checkpoints:', error);
        }
    }
}

new PopupManager();