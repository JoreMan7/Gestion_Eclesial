// Punto de entrada principal de la aplicación - Versión simplificada
import { setSpanishLongDate, setupBackButton } from './modules/utilities.js';
import { AuthManager } from './modules/auth.js';
import { UserUIManager } from './modules/user-ui.js';
import { LoginManager } from './pages/login.js';
import { DashboardManager } from './pages/dashboard.js';
import { HabitantesManager } from './pages/habitantes.js';

class App {
    constructor() {
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            console.log('App inicializando...');
            
            // Verificación básica de acceso
            if (!AuthManager.shouldHaveAccess()) {
                console.log('No tiene acceso a esta página');
                return;
            }
            
            // Configuración básica
            this.setupBasicFeatures();
            
            // Inicializar UI de usuario (para páginas autenticadas)
            if (!AuthManager.isLoginPage()) {
                UserUIManager.init();
            }
            
            // Inicializar módulos específicos de página
            this.initPageSpecificModules();
        });
    }

    setupBasicFeatures() {
        // Fecha actual
        if (document.getElementById('CurrentDate')) {
            setSpanishLongDate('CurrentDate');
        }

        // Botones de retroceso
        setupBackButton('#btnVolver');
        setupBackButton('#IconBack');
    }

    initPageSpecificModules() {
        // Página de login
        if (document.getElementById('LoginForm')) {
            LoginManager.init();
        }
        
        // Página de dashboard/inicio
        if (document.querySelector('.DashboardScrollContainer')) {
            DashboardManager.init();
        }
        
        // Página de gestión de habitantes
        if (document.getElementById('TablaHabitantes')) {
         import('./pages/habitantes.js')
        .then(module => {
            console.log('Módulo de habitantes cargado correctamente');
            module.HabitantesManager.init();
        })
        .catch(error => {
            console.error('Error al cargar módulo de habitantes:', error);
        });
}
    }
}

// Inicializar la aplicación
new App();