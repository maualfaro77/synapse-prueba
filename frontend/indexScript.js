// script.js - Sistema de validaciones y notificaciones para Horario Inteligente
document.addEventListener('DOMContentLoaded', function() {
    // Variables globales
    let horarios = JSON.parse(localStorage.getItem('horarios')) || [];
    let bloques = JSON.parse(localStorage.getItem('bloques')) || [];
    let etiquetas = JSON.parse(localStorage.getItem('etiquetas')) || [];
    let horarioActual = null;
    
    // Inicializar sistema
    inicializarSistema();
    
    function inicializarSistema() {
        // Hacer funciones disponibles globalmente
        window.showNotification = showNotification;
        window.closeNotification = closeNotification;
        window.showAlert = showAlert;
        window.eliminarBloque = eliminarBloque;
        window.eliminarEtiqueta = eliminarEtiqueta;
        
        // Cargar datos iniciales
        cargarHorarios();
        cargarBloques();
        cargarEtiquetas();
        
        // Configurar event listeners
        configurarEventListeners();
        
        // Si hay horarios, seleccionar el primero
        if (horarios.length > 0 && !horarioActual) {
            seleccionarHorario(horarios[0].id);
        }
        
        // Actualizar vista rápida inicial
        actualizarVistaRapida();
    }
    
    function configurarEventListeners() {
        // Botón de login
        document.getElementById('loginBtn')?.addEventListener('click', function() {
            showNotification('Redirigiendo a login...', 'info');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        });
        
        // Botón de refresh
        document.getElementById('refreshBtn')?.addEventListener('click', function() {
            location.reload();
        });
        
        // Formulario de creación de horario
        const horarioForm = document.getElementById('horarioForm');
        if (horarioForm) {
            horarioForm.addEventListener('submit', function(e) {
                e.preventDefault();
                crearHorario();
            });
        }
        
        // Formulario de bloques
        const bloqueForm = document.getElementById('bloqueForm');
        if (bloqueForm) {
            bloqueForm.addEventListener('submit', function(e) {
                e.preventDefault();
                crearBloque();
            });
        }
        
        // Formulario de etiquetas
        const etiquetaForm = document.getElementById('etiquetaForm');
        if (etiquetaForm) {
            etiquetaForm.addEventListener('submit', function(e) {
                e.preventDefault();
                crearEtiqueta();
            });
        }
        
        // Validación en tiempo real para inputs
        document.querySelectorAll('input[required]').forEach(input => {
            input.addEventListener('blur', validarInput);
            input.addEventListener('input', validarInput);
        });
    }
    
    function validarInput(e) {
        const input = e.target;
        const value = input.value.trim();
        
        // Limpiar error anterior
        limpiarError(input);
        
        // Validaciones específicas
        if (input.id === 'nombreHorario') {
            if (!value) {
                mostrarError(input, 'El nombre del horario es obligatorio');
            } else if (value.length < 3) {
                mostrarError(input, 'Mínimo 3 caracteres');
            }
        } else if (input.id === 'materia') {
            if (!value) {
                mostrarError(input, 'La materia es obligatoria');
            }
        } else if (input.id === 'nuevaEtiqueta') {
            if (!value) {
                mostrarError(input, 'El nombre es obligatorio');
            } else if (value.length < 2) {
                mostrarError(input, 'Mínimo 2 caracteres');
            }
        }
    }
    
    // ===== FUNCIONES PRINCIPALES =====
    function crearHorario() {
        const nombre = document.getElementById('nombreHorario').value.trim();
        const propietario = document.getElementById('propietario').value.trim();
        
        // Validaciones
        const nombreValido = validarNombreHorario(nombre);
        const propietarioValido = validarPropietario(propietario);
        
        if (!nombreValido || !propietarioValido) {
            showNotification('Corrige los errores en el formulario', 'error');
            return;
        }
        
        // Crear nuevo horario
        const nuevoHorario = {
            id: Date.now(),
            nombre: nombre,
            propietario: propietario || 'Sin propietario',
            fechaCreacion: new Date().toISOString(),
            bloques: []
        };
        
        horarios.push(nuevoHorario);
        guardarEnLocalStorage('horarios', horarios);
        
        // Mostrar notificación
        showNotification(`Horario "${nombre}" creado exitosamente`, 'success');
        
        // Limpiar formulario
        document.getElementById('horarioForm').reset();
        
        // Actualizar lista
        cargarHorarios();
        
        // Seleccionar automáticamente el nuevo horario
        seleccionarHorario(nuevoHorario.id);
    }
    
    function crearBloque() {
        if (!horarioActual) {
            showNotification('Primero selecciona o crea un horario', 'warning');
            return;
        }
        
        const datos = {
            dia: document.getElementById('diaBloque').value,
            horaInicio: document.getElementById('horaInicio').value,
            horaFin: document.getElementById('horaFin').value,
            materia: document.getElementById('materia').value
        };
        
        // Validar
        const errores = validarBloque(datos);
        if (errores.length > 0) {
            errores.forEach(error => {
                showNotification(error, 'error', 3000);
            });
            return;
        }
        
        // Crear nuevo bloque
        const nuevoBloque = {
            id: Date.now(),
            horarioId: horarioActual.id,
            dia: datos.dia,
            horaInicio: datos.horaInicio,
            horaFin: datos.horaFin,
            materia: datos.materia,
            etiqueta: null
        };
        
        bloques.push(nuevoBloque);
        guardarEnLocalStorage('bloques', bloques);
        
        // Mostrar notificación
        showNotification(`Bloque "${datos.materia}" agregado`, 'success');
        
        // Limpiar formulario
        document.getElementById('bloqueForm').reset();
        
        // Actualizar lista
        cargarBloques();
        actualizarVistaRapida();
    }
    
    function crearEtiqueta() {
        if (!horarioActual) {
            showNotification('Primero selecciona o crea un horario', 'warning');
            return;
        }
        
        const datos = {
            nombre: document.getElementById('nuevaEtiqueta').value.trim(),
            color: document.getElementById('colorEtiqueta').value
        };
        
        // Validar
        const errores = validarEtiqueta(datos);
        if (errores.length > 0) {
            errores.forEach(error => {
                showNotification(error, 'error', 3000);
            });
            return;
        }
        
        // Crear nueva etiqueta
        const nuevaEtiqueta = {
            id: Date.now(),
            horarioId: horarioActual.id,
            nombre: datos.nombre,
            color: datos.color
        };
        
        etiquetas.push(nuevaEtiqueta);
        guardarEnLocalStorage('etiquetas', etiquetas);
        
        // Mostrar notificación
        showNotification(`Etiqueta "${datos.nombre}" creada`, 'success');
        
        // Limpiar formulario
        document.getElementById('etiquetaForm').reset();
        
        // Actualizar lista
        cargarEtiquetas();
        actualizarVistaRapida();
    }
    
    // ===== FUNCIONES DE VALIDACIÓN =====
    function validarNombreHorario(nombre) {
        const valor = nombre.trim();
        
        if (!valor) {
            return false;
        }
        
        if (valor.length < 3) {
            return false;
        }
        
        if (valor.length > 50) {
            return false;
        }
        
        // Verificar si ya existe un horario con ese nombre
        const existe = horarios.some(h => h.nombre.toLowerCase() === valor.toLowerCase());
        if (existe) {
            return false;
        }
        
        return true;
    }
    
    function validarPropietario(propietario) {
        const valor = propietario.trim();
        
        if (valor && valor.length > 30) {
            return false;
        }
        
        return true;
    }
    
    function validarBloque(datos) {
        const errores = [];
        
        if (!datos.dia) {
            errores.push('Selecciona un día');
        }
        
        if (!datos.horaInicio) {
            errores.push('Selecciona hora de inicio');
        }
        
        if (!datos.horaFin) {
            errores.push('Selecciona hora de fin');
        }
        
        if (datos.horaInicio && datos.horaFin) {
            if (datos.horaInicio >= datos.horaFin) {
                errores.push('La hora de fin debe ser mayor a la hora de inicio');
            }
        }
        
        if (!datos.materia.trim()) {
            errores.push('Ingresa el nombre de la materia');
        } else if (datos.materia.trim().length > 30) {
            errores.push('El nombre de la materia no puede exceder 30 caracteres');
        }
        
        return errores;
    }
    
    function validarEtiqueta(datos) {
        const errores = [];
        
        if (!datos.nombre.trim()) {
            errores.push('Ingresa un nombre para la etiqueta');
        } else if (datos.nombre.trim().length < 2) {
            errores.push('El nombre debe tener al menos 2 caracteres');
        } else if (datos.nombre.trim().length > 20) {
            errores.push('El nombre no puede exceder 20 caracteres');
        }
        
        const existe = etiquetas.some(e => e.nombre.toLowerCase() === datos.nombre.toLowerCase());
        if (existe) {
            errores.push('Ya existe una etiqueta con ese nombre');
        }
        
        return errores;
    }
    
    // ===== FUNCIONES DE CARGA Y RENDERIZADO =====
    function cargarHorarios() {
        const lista = document.getElementById('listaHorarios');
        if (!lista) return;
        
        lista.innerHTML = '';
        
        if (horarios.length === 0) {
            lista.innerHTML = `
                <div class="schedule-item" style="text-align: center; color: var(--muted);">
                    No hay horarios creados todavía
                </div>
            `;
            return;
        }
        
        horarios.forEach(horario => {
            const item = document.createElement('div');
            item.className = 'schedule-item';
            if (horarioActual && horario.id === horarioActual.id) {
                item.classList.add('active');
            }
            
            item.innerHTML = `
                <strong>${horario.nombre}</strong>
                <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">
                    ${horario.propietario} • ${new Date(horario.fechaCreacion).toLocaleDateString()}
                </div>
            `;
            
            item.addEventListener('click', () => seleccionarHorario(horario.id));
            lista.appendChild(item);
        });
    }
    
    function cargarBloques() {
        const lista = document.getElementById('bloquesList');
        if (!lista) return;
        
        lista.innerHTML = '';
        
        if (!horarioActual) {
            lista.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 20px;">Selecciona un horario primero</div>';
            return;
        }
        
        const bloquesHorario = bloques.filter(b => b.horarioId === horarioActual.id);
        
        if (bloquesHorario.length === 0) {
            lista.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 20px;">No hay bloques en este horario</div>';
            return;
        }
        
        bloquesHorario.forEach(bloque => {
            const item = document.createElement('div');
            item.className = 'block-item';
            
            item.innerHTML = `
                <div class="block-info">
                    <strong>${bloque.materia}</strong>
                    <div class="block-time">${bloque.dia} • ${bloque.horaInicio} - ${bloque.horaFin}</div>
                </div>
                <button class="btn-icon" onclick="eliminarBloque(${bloque.id})" style="font-size: 14px; padding: 6px;">✕</button>
            `;
            
            lista.appendChild(item);
        });
    }
    
    function cargarEtiquetas() {
        const lista = document.getElementById('etiquetasList');
        if (!lista) return;
        
        lista.innerHTML = '';
        
        if (!horarioActual) {
            lista.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 20px;">Selecciona un horario primero</div>';
            return;
        }
        
        const etiquetasHorario = etiquetas.filter(e => e.horarioId === horarioActual.id);
        
        if (etiquetasHorario.length === 0) {
            lista.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 20px;">No hay etiquetas en este horario</div>';
            return;
        }
        
        etiquetasHorario.forEach(etiqueta => {
            const item = document.createElement('span');
            item.className = 'tag-item';
            item.style.backgroundColor = etiqueta.color + '20';
            item.style.borderColor = etiqueta.color;
            item.style.color = etiqueta.color;
            
            item.innerHTML = `
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${etiqueta.color};"></span>
                ${etiqueta.nombre}
                <button onclick="eliminarEtiqueta(${etiqueta.id})" style="background: none; border: none; color: inherit; cursor: pointer; margin-left: 4px;">✕</button>
            `;
            
            lista.appendChild(item);
        });
    }
    
    function actualizarVistaRapida() {
        const quickView = document.querySelector('.quick-view-content');
        if (!quickView) return;
        
        if (!horarioActual) {
            quickView.innerHTML = `
                <div style="text-align: center;">
                    <div style="font-size: 48px; color: var(--purple-medium); margin-bottom: 16px;">📅</div>
                    <h4 style="color: var(--purple-primary); margin-bottom: 8px;">Horario Inteligente</h4>
                    <p style="color: var(--text-secondary); font-size: 14px;">
                        Crea o selecciona un horario para comenzar
                    </p>
                </div>
            `;
            return;
        }
        
        const bloquesCount = bloques.filter(b => b.horarioId === horarioActual.id).length;
        const etiquetasCount = etiquetas.filter(e => e.horarioId === horarioActual.id).length;
        
        quickView.innerHTML = `
            <div style="text-align: center; width: 100%;">
                <h4 style="color: var(--accent); margin-bottom: 12px; font-size: 18px;">${horarioActual.nombre}</h4>
                <div style="display: flex; justify-content: center; gap: 24px; margin-bottom: 20px;">
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: var(--purple-primary);">${bloquesCount}</div>
                        <div style="font-size: 12px; color: var(--muted);">Bloques</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-size: 24px; font-weight: bold; color: var(--purple-primary);">${etiquetasCount}</div>
                        <div style="font-size: 12px; color: var(--muted);">Etiquetas</div>
                    </div>
                </div>
                <div style="font-size: 12px; color: var(--muted);">
                    <div>Propietario: ${horarioActual.propietario}</div>
                    <div>Creado: ${new Date(horarioActual.fechaCreacion).toLocaleDateString()}</div>
                </div>
            </div>
        `;
    }
    
    // ===== FUNCIONES AUXILIARES =====
    function seleccionarHorario(id) {
        const horario = horarios.find(h => h.id === id);
        if (!horario) return;
        
        horarioActual = horario;
        
        // Actualizar UI
        document.querySelectorAll('.schedule-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const items = document.querySelectorAll('.schedule-item');
        for (let item of items) {
            if (item.querySelector('strong')?.textContent === horario.nombre) {
                item.classList.add('active');
                break;
            }
        }
        
        // Mostrar sección de gestión
        const manageSection = document.getElementById('manageSection');
        if (manageSection) {
            manageSection.style.display = 'block';
        }
        
        // Actualizar vista rápida
        actualizarVistaRapida();
        
        // Cargar bloques y etiquetas del horario seleccionado
        cargarBloques();
        cargarEtiquetas();
        
        showNotification(`Horario "${horario.nombre}" seleccionado`, 'info');
    }
    
    function eliminarBloque(id) {
        const bloque = bloques.find(b => b.id === id);
        if (!bloque) return;
        
        showAlert({
            title: 'Eliminar Bloque',
            message: `¿Estás seguro de eliminar el bloque "${bloque.materia}"?`,
            type: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            onConfirm: () => {
                bloques = bloques.filter(b => b.id !== id);
                guardarEnLocalStorage('bloques', bloques);
                cargarBloques();
                actualizarVistaRapida();
                showNotification('Bloque eliminado', 'success');
            }
        });
    }
    
    function eliminarEtiqueta(id) {
        const etiqueta = etiquetas.find(e => e.id === id);
        if (!etiqueta) return;
        
        showAlert({
            title: 'Eliminar Etiqueta',
            message: `¿Estás seguro de eliminar la etiqueta "${etiqueta.nombre}"?`,
            type: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            onConfirm: () => {
                etiquetas = etiquetas.filter(e => e.id !== id);
                guardarEnLocalStorage('etiquetas', etiquetas);
                cargarEtiquetas();
                actualizarVistaRapida();
                showNotification('Etiqueta eliminada', 'success');
            }
        });
    }
    
    function guardarEnLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            showNotification('Error al guardar en el almacenamiento local', 'error');
            console.error('Error saving to localStorage:', error);
        }
    }
    
    // ===== SISTEMA DE NOTIFICACIONES =====
    function showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('notifications');
        if (!container) {
            const newContainer = document.createElement('div');
            newContainer.id = 'notifications';
            document.body.appendChild(newContainer);
            return showNotification(message, type, duration);
        }
        
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close" aria-label="Cerrar">&times;</button>
        `;
        
        container.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 10);
        
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => closeNotification(notification));
        
        if (duration > 0) {
            setTimeout(() => closeNotification(notification), duration);
        }
        
        return notification;
    }
    
    function closeNotification(notification) {
        if (!notification || !notification.parentNode) return;
        
        notification.classList.remove('show');
        notification.classList.add('removing');
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
    
    // ===== SISTEMA DE ALERTAS =====
    function showAlert(options) {
        const {
            title = 'Alerta',
            message = '',
            type = 'info',
            showCancelButton = false,
            confirmButtonText = 'Aceptar',
            cancelButtonText = 'Cancelar',
            onConfirm = () => {},
            onCancel = () => {}
        } = options;
        
        // Crear overlay
        const overlay = document.createElement('div');
        overlay.className = 'alert-overlay';
        
        // Determinar icono según tipo
        let icon = '⚠';
        let iconClass = 'alert-icon';
        
        switch(type) {
            case 'success':
                icon = '✓';
                iconClass += ' success';
                break;
            case 'warning':
                icon = '⚠';
                iconClass += ' warning';
                break;
            case 'error':
                icon = '✕';
                iconClass += ' error';
                break;
            default:
                icon = 'ℹ';
                iconClass += ' info';
        }
        
        // Crear contenido de alerta
        overlay.innerHTML = `
            <div class="alert-container">
                <div class="${iconClass}">${icon}</div>
                <div class="alert-title">${title}</div>
                <div class="alert-message">${message}</div>
                <div class="alert-buttons">
                    ${showCancelButton ? 
                        `<button class="alert-btn cancel">${cancelButtonText}</button>` : ''}
                    <button class="alert-btn confirm ${type}">${confirmButtonText}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Mostrar con animación
        setTimeout(() => overlay.classList.add('show'), 10);
        
        // Configurar botones
        const confirmBtn = overlay.querySelector('.alert-btn.confirm');
        const cancelBtn = overlay.querySelector('.alert-btn.cancel');
        
        confirmBtn.addEventListener('click', () => {
            closeAlert(overlay);
            onConfirm();
        });
        
        if (showCancelButton && cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                closeAlert(overlay);
                onCancel();
            });
        }
        
        // Cerrar al hacer clic fuera
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeAlert(overlay);
                onCancel();
            }
        });
        
        return overlay;
    }
    
    function closeAlert(overlay) {
        if (!overlay) return;
        
        overlay.classList.remove('show');
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 300);
    }
    
    // ===== FUNCIONES DE MANEJO DE ERRORES =====
    function mostrarError(input, mensaje) {
        limpiarError(input);
        
        input.classList.add('error');
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 300);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = mensaje;
        
        input.parentNode.appendChild(errorDiv);
        input.focus();
    }
    
    function limpiarError(input) {
        input.classList.remove('error');
        
        const parent = input.parentNode;
        const errorMsg = parent.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }
});

// Prevenir envío de formularios con Enter en campos inválidos
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && this.classList.contains('error')) {
                e.preventDefault();
                this.classList.add('shake');
                setTimeout(() => this.classList.remove('shake'), 300);
            }
        });
    });
});