## Autor

**ZicoFxt**

- GitHub: [ZicoFxt](https://github.com/ZicoFxt)
- Portafolio: [Ver mi portafolio](https://zicofxt.github.io/personal-portfolio/)
- Task Manager: [Abrir task-manager]( https://zicofxt.github.io/Task-manager/)
---

Proyecto desarrollado como parte de mi proceso de aprendizaje en desarrollo web.
Aplicación web de gestión de tareas y productividad personal desarrollada íntegramente con **HTML5, CSS3 y JavaScript Vanilla**. Combina un flujo de trabajo intuitivo con un panel de analítica en tiempo real, filtros combinados y persistencia local mediante `LocalStorage`, todo bajo una interfaz minimalista en modo oscuro con acentos en cian.

---

## Características principales

### Dashboard y analítica en tiempo real
- **Métricas dinámicas:** Contadores instantáneos de tareas totales, pendientes, en progreso y completadas.
- **Indicadores de productividad:** Gráfico circular (`conic-gradient`), barra de progreso general e indicador de nivel de rendimiento calculados automáticamente.
- **Gráficos de distribución:** Visualización porcentual de la carga de trabajo por nivel de prioridad y por categoría.
- **Actividad reciente:** Resumen rápido de las últimas tareas registradas con su estado actual.

### Gestión integral de tareas (CRUD)
- **Creación y edición completa:** Soporte para título, descripción opcional, prioridad (*Alta, Media, Baja*), categoría (*General, Trabajo, Estudio, Desarrollo, Personal*), estado (*Pendiente, En progreso, Completada*) y fecha límite.
- **Control rápido de estado:** Cambio directo de estado desde cada tarjeta o reapertura de tareas completadas.
- **Alertas de vencimiento:** Indicadores visuales automáticos para tareas vencidas, que vencen hoy o próximas a vencer.
- **Validación y calidad de datos:** Validación en línea de formularios, prevención de tareas activas duplicadas y sanitización segura del DOM.

### Organización, filtros y experiencia de usuario
- **Filtrado simultáneo:** Combinación en tiempo real de búsqueda por texto (título o descripción), estado, prioridad y categoría.
- **Ordenamiento dinámico:** Ordenación por fecha de creación, fecha límite o prioridad sin alterar los datos almacenados.
- **Modales y feedback visual:** Edición mediante diálogo modal accesible (`<dialog>`), confirmación previa antes de eliminar, estados vacíos informativos y notificaciones *toast*.
- **Persistencia automática:** Almacenamiento y migración automática de datos en `LocalStorage`.
- **Diseño responsive:** Interfaz adaptable a computadoras, tablets y dispositivos móviles con navegación accesible por teclado.

---

## Stack tecnológico

- **HTML5:** Estructura semántica y diálogos nativos accesibles.
- **CSS3:** Variables personalizadas (`:root`), CSS Grid, Flexbox, animaciones suaves y diseño *responsive*.
- **JavaScript (ES6+):** Arquitectura modular orientada al estado, manipulación segura del DOM y API de `LocalStorage`.

---

## Estructura del proyecto

```text
task-manager/
├── index.html        # Estructura principal, dashboard, formularios y modales
├── css/
│   └── style.css     # Sistema de diseño oscuro cian, componentes y media queries
├── js/
│   └── main.js       # Lógica de negocio, filtros, analítica y persistencia
└── README.md         # Documentación del proyecto