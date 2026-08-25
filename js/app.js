// Main Application
const app = document.getElementById('app');
let currentPage = 'login';
let currentUser = null;
let currentRecipient = null;

const RECIPIENTS = [
    'Rectoría',
    'Administración',
    'Coordinación de Evangelización',
    'Coordinación Académica Primaria',
    'Coordinación Académica Secundaria',
    'Coordinación Convivencial Primaria',
    'Coordinación Convivencial Secundaria',
    'Personería'
];

const CATEGORIES = ['Idea', 'Queja', 'Sugerencia'];
const ADMIN_PASSWORD = '123';
const ADMIN_CODE = '2026';

// Initialize app
async function init() {
    try {
        await db.init();
        showLogin();
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

function generateTrackingCode() {
    return 'BB' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function render(html) {
    app.innerHTML = html;
    attachEventListeners();
}

// LOGIN PAGE
function showLogin() {
    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Buzón Digital Anónimo</p>
                </div>
                <div class="buttons-group">
                    <button class="btn-primary" onclick="showStudentInterface()">Entrar como Estudiante</button>
                    <button class="btn-secondary" onclick="showAdminLogin()">Entrar como Administrador</button>
                </div>
            </div>
        </div>
    `;
    render(html);
}

// STUDENT INTERFACE
function showStudentInterface() {
    currentUser = 'student';
    const recipientOptions = RECIPIENTS.map(r => `<option value="${r}">${r}</option>`).join('');
    const categoryOptions = CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('');

    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Envía tu mensaje de forma anónima</p>
                </div>
                <form id="studentForm">
                    <div class="form-group">
                        <label for="recipient">¿A quién deseas enviar tu mensaje?</label>
                        <select id="recipient" required>
                            <option value="">Selecciona un destinatario</option>
                            ${recipientOptions}
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="category">¿Cuál es el tipo de mensaje?</label>
                        <select id="category" required>
                            <option value="">Selecciona una categoría</option>
                            ${categoryOptions}
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="message">Tu mensaje (anónimo)</label>
                        <textarea id="message" placeholder="Escribe tu mensaje aquí..." required></textarea>
                    </div>

                    <button type="submit" class="btn-primary">Enviar Mensaje</button>
                    <button type="button" class="btn-back mt-20" onclick="showStudentMenu()">Atrás</button>
                </form>
            </div>
        </div>
    `;
    render(html);
    document.getElementById('studentForm').addEventListener('submit', sendMessage);
}

async function sendMessage(e) {
    e.preventDefault();

    const recipient = document.getElementById('recipient').value;
    const category = document.getElementById('category').value;
    const message = document.getElementById('message').value;
    const code = generateTrackingCode();

    const messageObj = {
        code: code,
        recipient: recipient,
        category: category,
        message: message,
        dateSent: new Date().toISOString(),
        status: 'Pendiente',
        adminResponse: null
    };

    try {
        await db.addMessage(messageObj);
        showTrackingCode(code);
    } catch (error) {
        alert('Error al enviar el mensaje: ' + error);
    }
}

function showTrackingCode(code) {
    const html = `
        <div class="container">
            <div class="card">
                <div class="success-message">
                    <h3>✓ Mensaje Enviado Correctamente</h3>
                    <p>Tu mensaje ha sido recibido de forma anónima y segura.</p>
                </div>

                <div class="tracking-code">
                    <p>Tu código de seguimiento es:</p>
                    <div class="code">${code}</div>
                    <p style="margin-top: 10px; font-size: 0.85em; color: #666;">
                        Guarda este código para verificar si tu mensaje fue leído o respondido.
                    </p>
                    <button class="btn-copy" onclick="copyToClipboard('${code}')">Copiar Código</button>
                </div>

                <button class="btn-primary mt-20" onclick="showStudentMenu()">Enviar Otro Mensaje</button>
                <button class="btn-back" onclick="showTrackingSearch()">Consultar Respuestas</button>
                <button class="btn-back" onclick="showLogin()">Volver al Inicio</button>
            </div>
        </div>
    `;
    render(html);
}

function showTrackingSearch() {
    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Consulta el estado de tu mensaje</p>
                </div>

                <div class="form-group">
                    <label for="trackingCode">Ingresa tu código de seguimiento:</label>
                    <input type="text" id="trackingCode" placeholder="Ej: BBXYZ123ABC" required>
                </div>

                <button class="btn-primary" onclick="searchTrackingCode()">Buscar Mensaje</button>
                <button class="btn-back mt-20" onclick="showStudentMenu()">Atrás</button>
            </div>
        </div>
    `;
    render(html);
}

async function searchTrackingCode() {
    const code = document.getElementById('trackingCode').value.toUpperCase();
    
    try {
        const message = await db.getMessageByCode(code);
        if (message) {
            showMessageStatus(message);
        } else {
            alert('No se encontró ningún mensaje con este código.');
        }
    } catch (error) {
        alert('Error al buscar el mensaje: ' + error);
    }
}

function showMessageStatus(message) {
    const date = new Date(message.dateSent).toLocaleDateString('es-ES');
    const time = new Date(message.dateSent).toLocaleTimeString('es-ES');
    let statusBadge = '';

    if (message.status === 'Pendiente') {
        statusBadge = '<span class="status-badge status-pending">Pendiente</span>';
    } else if (message.status === 'Leído') {
        statusBadge = '<span class="status-badge status-read">Leído</span>';
    } else if (message.status === 'Respondido') {
        statusBadge = '<span class="status-badge status-replied">Respondido</span>';
    }

    let responseHTML = '';
    if (message.adminResponse) {
        responseHTML = `
            <div class="response-section">
                <h5>📝 Respuesta del Administrador</h5>
                <div class="response-text">${message.adminResponse}</div>
            </div>
        `;
    }

    const html = `
        <div class="container">
            <div class="card">
                <div class="message-card">
                    <h4>Estado de tu Mensaje</h4>
                    <p><strong>Código:</strong> ${message.code}</p>
                    <p><strong>Fecha de envío:</strong> ${date} - ${time}</p>
                    <p><strong>Destinatario:</strong> ${message.recipient}</p>
                    <p><strong>Categoría:</strong> ${message.category}</p>
                    <p style="margin-top: 10px;"><strong>Estado:</strong> ${statusBadge}</p>
                </div>

                ${responseHTML}

                <div style="margin-top: 20px;">
                    <button class="btn-back" onclick="showTrackingSearch()">Buscar Otro Código</button>
                    <button class="btn-back" onclick="showStudentMenu()">Atrás</button>
                </div>
            </div>
        </div>
    `;
    render(html);
}

function showStudentMenu() {
    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Menú de Estudiante</p>
                </div>
                <div class="buttons-group">
                    <button class="btn-primary" onclick="showStudentInterface()">Enviar Nuevo Mensaje</button>
                    <button class="btn-primary" onclick="showTrackingSearch()">Consultar Respuestas</button>
                    <button class="btn-back mt-20" onclick="showLogin()">Volver al Inicio</button>
                </div>
            </div>
        </div>
    `;
    render(html);
}

// ADMIN INTERFACE
function showAdminLogin() {
    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Panel de Administrador</p>
                </div>
                <div class="form-group">
                    <label for="adminPassword">Contraseña de Acceso:</label>
                    <input type="password" id="adminPassword" placeholder="Ingresa la contraseña" required>
                </div>
                <button class="btn-secondary" onclick="validateAdminPassword()">Acceder</button>
                <button class="btn-back mt-20" onclick="showLogin()">Atrás</button>
            </div>
        </div>
    `;
    render(html);
}

function validateAdminPassword() {
    const password = document.getElementById('adminPassword').value;
    if (password === ADMIN_PASSWORD) {
        showAdminSelectArea();
    } else {
        alert('Contraseña incorrecta.');
    }
}

function showAdminSelectArea() {
    const recipientButtons = RECIPIENTS.map(r => 
        `<button class="btn-primary" onclick="selectAdminArea('${r}')">${r}</button>`
    ).join('');

    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>Selecciona el Área</p>
                </div>
                <div class="buttons-group">
                    ${recipientButtons}
                </div>
                <button class="btn-back mt-20" onclick="showLogin()">Salir</button>
            </div>
        </div>
    `;
    render(html);
}

function selectAdminArea(area) {
    currentRecipient = area;
    const html = `
        <div class="container">
            <div class="card">
                <div class="logo">
                    <h1>📬 Bice Box</h1>
                    <p>${area}</p>
                </div>
                <div class="form-group">
                    <label for="adminCode">Código de Acceso al Panel:</label>
                    <input type="password" id="adminCode" placeholder="Ingresa el código" required>
                </div>
                <button class="btn-secondary" onclick="validateAdminCode()">Acceder</button>
                <button class="btn-back mt-20" onclick="showAdminSelectArea()">Atrás</button>
            </div>
        </div>
    `;
    render(html);
}

function validateAdminCode() {
    const code = document.getElementById('adminCode').value;
    if (code === ADMIN_CODE) {
        showAdminPanel();
    } else {
        alert('Código de acceso incorrecto.');
    }
}

async function showAdminPanel() {
    try {
        const allMessages = await db.getMessagesByRecipient(currentRecipient);
        const ideas = allMessages.filter(m => m.category === 'Idea');
        const complaints = allMessages.filter(m => m.category === 'Queja');
        const suggestions = allMessages.filter(m => m.category === 'Sugerencia');

        let html = `
            <div class="container">
                <div class="card">
                    <div class="logo">
                        <h1>📬 Bice Box - ${currentRecipient}</h1>
                        <p>Gestión de Mensajes</p>
                    </div>
                    <div class="admin-tabs">
                        <button class="tab-btn active" data-tab="ideas">Ideas (${ideas.length})</button>
                        <button class="tab-btn" data-tab="complaints">Quejas (${complaints.length})</button>
                        <button class="tab-btn" data-tab="suggestions">Sugerencias (${suggestions.length})</button>
                    </div>
        `;

        // IDEAS TAB
        html += '<div id="ideas-tab" class="tab-content">';
        if (ideas.length === 0) {
            html += '<p style="text-align: center; color: #999;">No hay mensajes en esta categoría.</p>';
        } else {
            ideas.forEach(msg => {
                html += renderMessageCard(msg);
            });
        }
        html += '</div>';

        // COMPLAINTS TAB
        html += '<div id="complaints-tab" class="tab-content" style="display: none;">';
        if (complaints.length === 0) {
            html += '<p style="text-align: center; color: #999;">No hay mensajes en esta categoría.</p>';
        } else {
            complaints.forEach(msg => {
                html += renderMessageCard(msg);
            });
        }
        html += '</div>';

        // SUGGESTIONS TAB
        html += '<div id="suggestions-tab" class="tab-content" style="display: none;">';
        if (suggestions.length === 0) {
            html += '<p style="text-align: center; color: #999;">No hay mensajes en esta categoría.</p>';
        } else {
            suggestions.forEach(msg => {
                html += renderMessageCard(msg);
            });
        }
        html += '</div>';

        html += `
                    <button class="btn-back mt-20" onclick="showAdminSelectArea()">Atrás</button>
                </div>
            </div>
        `;
        render(html);
        setupTabButtons();
    } catch (error) {
        alert('Error al cargar los mensajes: ' + error);
    }
}

function renderMessageCard(message) {
    const date = new Date(message.dateSent).toLocaleDateString('es-ES');
    let statusBadge = '';

    if (message.status === 'Pendiente') {
        statusBadge = '<span class="status-badge status-pending">Pendiente</span>';
    } else if (message.status === 'Leído') {
        statusBadge = '<span class="status-badge status-read">Leído</span>';
    } else if (message.status === 'Respondido') {
        statusBadge = '<span class="status-badge status-replied">Respondido</span>';
    }

    let responseHTML = '';
    if (message.adminResponse) {
        responseHTML = `
            <div class="response-section">
                <h5>📝 Tu Respuesta:</h5>
                <div class="response-text">${message.adminResponse}</div>
            </div>
        `;
    } else {
        responseHTML = `
            <div class="form-group">
                <textarea id="response-${message.id}" placeholder="Escribe tu respuesta aquí..." style="min-height: 100px;"></textarea>
                <button class="btn-primary" style="margin-top: 10px;" onclick="sendAdminResponse(${message.id})">Enviar Respuesta</button>
            </div>
        `;
    }

    return `
        <div class="message-card">
            <h4>Código: ${message.code}</h4>
            <p><strong>Fecha:</strong> ${date}</p>
            <p><strong>Estado:</strong> ${statusBadge}</p>
            <p><strong>Mensaje:</strong></p>
            <p style="margin-left: 10px; padding-left: 10px; border-left: 3px solid #667eea;">${message.message}</p>
            ${responseHTML}
        </div>
    `;
}

function setupTabButtons() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.style.display = 'none';
            });
            document.getElementById(btn.dataset.tab + '-tab').style.display = 'block';
        });
    });
}

async function sendAdminResponse(messageId) {
    const response = document.getElementById(`response-${messageId}`).value;
    if (!response.trim()) {
        alert('Por favor escribe una respuesta.');
        return;
    }

    try {
        await db.updateMessage(messageId, {
            adminResponse: response,
            status: 'Respondido'
        });
        alert('Respuesta enviada correctamente.');
        showAdminPanel();
    } catch (error) {
        alert('Error al enviar la respuesta: ' + error);
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Código copiado al portapapeles.');
    }).catch(() => {
        alert('No se pudo copiar el código.');
    });
}

function attachEventListeners() {
    // Event listeners are attached inline or via event delegation
}

// Start the app
init();
