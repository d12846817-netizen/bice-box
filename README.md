# Bice Box - Buzón Digital Anónimo

Aplicación web moderna para gestión anónima de mensajes en instituciones educativas.

## Características

✅ **Interfaz de Estudiante**
- Envío completamente anónimo de mensajes
- Selección de destinatario y categoría
- Generación automática de código de seguimiento
- Consulta de estado y respuestas

✅ **Interfaz de Administrador**
- Acceso seguro con contraseña
- Panel de gestión de mensajes por categoría
- Respuesta a mensajes anónimos
- Cambio de estado automático

✅ **Tecnología**
- HTML5, CSS3, JavaScript Vanilla
- IndexedDB para almacenamiento local
- Diseño responsive y moderno
- No requiere backend

## Cómo Usar

1. **Estudiantes**: Selecciona "Entrar como Estudiante"
   - Elige el destinatario y categoría
   - Escribe tu mensaje
   - Guarda tu código de seguimiento
   - Consulta respuestas usando el código

2. **Administradores**: Selecciona "Entrar como Administrador"
   - Contraseña: `123`
   - Selecciona el área
   - Código de panel: `2026`
   - Gestiona mensajes y responde

## Credenciales de Prueba

- **Contraseña Admin**: `123`
- **Código de Panel**: `2026`

## Estructura del Proyecto

```
bice-box/
├── index.html         # Página principal
├── css/
│   └── styles.css     # Estilos globales
└── js/
    ├── app.js         # Lógica principal
    └── db.js          # Gestión de base de datos
```

## Instalación

1. Clona el repositorio
2. Abre `index.html` en tu navegador
3. ¡Listo para usar!

No requiere instalación de dependencias ni servidor backend.

## Notas de Seguridad

- Los datos se guardan localmente en IndexedDB
- No se recopila información personal del estudiante
- Se mantiene el anonimato en todo momento
- Las credenciales se pueden cambiar en `js/app.js`
