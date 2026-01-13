// Importación de dependencias
const express = require('express'); // Framework para manejar rutas y peticiones HTTP
const cookieParser = require('cookie-parser'); // Middleware para analizar y leer cookies de las peticiones

// Crea una instancia de una aplicación Express.
// Esta variable 'app' contiene todos los métodos
// para configurar rutas, middlewares y el servidor.
const app = express();

// Define el número del puerto de red donde el servidor escuchará las peticiones.
// El 3000 es un estándar común para desarrollo local (localhost:3000).
const PORT = 3000;

// --- CONFIGURACIÓN DE MIDDLEWARES ---

// Permite que el servidor entienda datos en formato JSON enviados en el cuerpo (body) de la petición
app.use(express.json());

// Habilita el manejo de cookies, permitiendo acceder a ellas mediante 'req.cookies'
app.use(cookieParser());

// Simulación de una base de datos de usuarios
const USER_DATA = { username: "admin", password: "123" };

// --- RUTAS DE LA APLICACIÓN ---

/**
 * 1. RUTA DE LOGIN (Pública)
 * Genera la "llave" (cookie) si las credenciales son válidas.
 */
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Validación simple contra nuestra "base de datos"
    if (username === USER_DATA.username && password === USER_DATA.password) {

        // res.cookie(nombre, valor, opciones)
        res.cookie('session_token', 'token_seguro_123', {
            httpOnly: true, // Seguridad: La cookie no puede ser leída por scripts (evita robos por XSS)
            secure: false, // Debe ser 'true' si usas HTTPS (en desarrollo local se deja false)
            maxAge: 3600000, // Tiempo de vida: 1 hora en milisegundos
            sameSite: 'lax' // Protección básica contra ataques CSRF
        });

        return res.send("Login exitoso. El navegador ha guardado tu cookie.");
    }

    // Si las credenciales no coinciden, devolvemos error 401 (No autorizado)
    res.status(401).send("Credenciales incorrectas.");
});

/**
 * 2. MIDDLEWARE DE AUTENTICACIÓN
 * Es una función intermedia que verifica si la cookie existe antes de llegar a la ruta final.
 */
const authenticate = (req, res, next) => {
    // Intentamos obtener el token desde las cookies recibidas
    const token = req.cookies.session_token;

    if (token === 'token_seguro_123') {
        // Si el token es correcto, permitimos que la petición continúe
        next();
    } else {
        // Si no hay token o es inválido, cortamos el flujo con un error 403 (Prohibido)
        res.status(403).send("Acceso denegado. Debes iniciar sesión primero.");
    }
};

/**
 * 3. RUTA PROTEGIDA
 * Solo accesible si el middleware 'authenticate' ejecuta next().
 */
app.get('/dashboard', authenticate, (req, res) => {
    res.send("Bienvenido al panel de control. Solo tú puedes ver esto porque tienes la cookie.");
});

/**
 * 4. RUTA DE LOGOUT (Cierre de sesión)
 * Indica al navegador que elimine la cookie almacenada.
 */
app.get('/logout', (req, res) => {
    // Borra la cookie por su nombre
    res.clearCookie('session_token');
    res.send("Has cerrado sesión correctamente.");
});

/**
 * 5. RUTA PÚBLICA SIN PERMISOS
 * Al no incluir el middleware 'authenticate', cualquier usuario puede entrar.
 */
app.get('/home', (req, res) => {
    res.send("Esta es la página de inicio. ¡Es pública para todo el mundo!");
});

// Inicio del servidor
app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});