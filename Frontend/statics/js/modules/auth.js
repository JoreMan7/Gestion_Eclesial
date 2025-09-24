// Módulo de autenticación - Versión simplificada y robusta
export class AuthManager {
    static TOKEN_KEY = 'auth_token';
    static USER_DATA_KEY = 'user_data';
    static REDIRECTING = false;

    // Verificar si el usuario está autenticado (solo verifica token en localStorage)
    static isAuthenticated() {
        return !!localStorage.getItem(this.TOKEN_KEY);
    }

    // Obtener token
    static getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    // Obtener datos del usuario
    static getUser() {
        const userData = localStorage.getItem(this.USER_DATA_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    // Verificar sesión SIN redirección automática
    static checkSession() {
        return this.isAuthenticated();
    }

    // Redirigir al login
    static redirectToLogin() {
        if (this.REDIRECTING) return;
        this.REDIRECTING = true;
        
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_DATA_KEY);
        window.location.href = '/Frontend/index.html';
    }

    // Cerrar sesión
    static logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_DATA_KEY);
        window.location.href = '/Frontend/index.html';
    }

    // Iniciar sesión
    static async login(credentials) {
        try {
            const response = await fetch("http://127.0.0.1:5000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    document_type: credentials.documentType,
                    document_number: credentials.documentNumber,
                    password: credentials.password
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.access_token) {
                // Guardar token
                localStorage.setItem(this.TOKEN_KEY, data.access_token);
                
                // Guardar datos de usuario si vienen en la respuesta
                if (data.user) {
                    localStorage.setItem(this.USER_DATA_KEY, JSON.stringify(data.user));
                }
                
                return { success: true };
            } else {
                return { 
                    success: false, 
                    message: data.message || "Credenciales incorrectas" 
                };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { 
                success: false, 
                message: 'Error de conexión con el servidor' 
            };
        }
    }

    // Determinar si es la página de login
    static isLoginPage() {
        const currentPage = window.location.pathname.split('/').pop();
        return currentPage === 'index.html' || currentPage === '';
    }

    // Verificar acceso a una ruta específica (SIN redirección automática)
    static shouldHaveAccess() {
        if (this.isLoginPage()) {
            // Si está en login y ya está autenticado, redirigir al inicio
            if (this.isAuthenticated()) {
                window.location.href = './NavInicio.html';
                return false;
            }
            return true;
        } else {
            // Si no está en login, requiere autenticación
            return this.isAuthenticated();
        }
    }
}

/* statics/js/auth.js
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("LoginForm");
  const errorMessage = document.getElementById("ErrorMessage");
  const successMessage = document.getElementById("SuccessMessage");

  if (!loginForm) return;

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault(); // 👈 evita que el navegador recargue la página

    const documentType = document.getElementById("DocumentType").value;
    const documentNumber = document.getElementById("DocumentNumber").value;
    const password = document.getElementById("Password").value;

    errorMessage.textContent = "";
    successMessage.textContent = "";

    if (!documentType || !documentNumber || !password) {
      errorMessage.textContent = "Todos los campos son obligatorios.";
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_type: documentType,   // 👈 ojo: usa los nombres del backend
          document_number: documentNumber,
          password: password
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // guardar token en localStorage
        localStorage.setItem("token", data.access_token);

        successMessage.textContent = "Login exitoso. Redirigiendo...";
        setTimeout(() => {
          window.location.href = "./NavInicio.html"; // 👈 página a la que quieres ir
        }, 1200);
      } else {
        errorMessage.textContent = data.message || "Credenciales incorrectas.";
      }
    } catch (err) {
      errorMessage.textContent = "Error de conexión con el servidor.";
      console.error(err);
    }
  });

  // Mostrar/Ocultar contraseña
  const togglePassword = document.getElementById("TogglePassword");
  const passwordInput = document.getElementById("Password");
  if (togglePassword && passwordInput) {
    togglePassword.addEventListener("click", () => {
      const type = passwordInput.type === "password" ? "text" : "password";
      passwordInput.type = type;
      togglePassword.innerHTML =
        type === "password"
          ? '<i class="bi bi-eye"></i>'
          : '<i class="bi bi-eye-slash"></i>';
    });
  }
});*/