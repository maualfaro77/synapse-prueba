// auth.js - Sistema de validaciones para Login y Registro
document.addEventListener('DOMContentLoaded', function() {
    // Sistema de notificaciones global
    window.showNotification = showNotification;
    window.closeNotification = closeNotification;
    
    // Configurar formularios
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) setupLoginForm();
    if (registerForm) setupRegisterForm();
    
    // Prevenir envío de formularios por defecto
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!this.classList.contains('validated')) {
                e.preventDefault();
            }
        });
    });
});

// ==================== CONFIGURACIÓN DE FORMULARIOS ====================

function setupLoginForm() {
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    // Validación en tiempo real
    emailInput.addEventListener('input', () => validateEmail(emailInput));
    emailInput.addEventListener('blur', () => validateEmail(emailInput, true));
    
    passwordInput.addEventListener('input', () => validatePassword(passwordInput));
    passwordInput.addEventListener('blur', () => validatePassword(passwordInput, true));
    
    // Validación al enviar
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const emailValid = validateEmail(emailInput, true);
        const passwordValid = validatePassword(passwordInput, true);
        
        if (emailValid && passwordValid) {
            form.classList.add('validated');
            showNotification('Iniciando sesión...', 'info');
            
            // Simulación de envío
            setTimeout(() => {
                showNotification('¡Bienvenido de nuevo! Redirigiendo...', 'success');
                // Aquí iría el envío real: form.submit();
            }, 1500);
        } else {
            showNotification('Corrige los errores en el formulario', 'error');
            form.classList.remove('validated');
            
            // Enfocar el primer campo con error
            if (!emailValid) {
                emailInput.focus();
                emailInput.classList.add('shake');
                setTimeout(() => emailInput.classList.remove('shake'), 300);
            } else if (!passwordValid) {
                passwordInput.focus();
                passwordInput.classList.add('shake');
                setTimeout(() => passwordInput.classList.remove('shake'), 300);
            }
        }
    });
}

function setupRegisterForm() {
    const form = document.getElementById('registerForm');
    const nombreInput = document.getElementById('nombre');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const submitBtn = document.getElementById('submitBtn');
    
    // Inicializar requisitos visuales
    updatePasswordRequirements('');
    updateNombreRequirements('');
    
    // Validación en tiempo real del nombre
    nombreInput.addEventListener('input', function() {
        const isValid = validateNombre(this);
        updateNombreRequirements(this.value);
        updateSubmitButton();
    });
    
    nombreInput.addEventListener('blur', function() {
        validateNombre(this, true);
        updateSubmitButton();
    });
    
    // Validación en tiempo real del email
    emailInput.addEventListener('input', () => {
        validateEmail(emailInput);
        updateSubmitButton();
    });
    
    emailInput.addEventListener('blur', () => {
        validateEmail(emailInput, true);
        updateSubmitButton();
    });
    
    // Validación en tiempo real de la contraseña
    passwordInput.addEventListener('input', function() {
        const isValid = validatePassword(this);
        updatePasswordRequirements(this.value);
        updatePasswordStrength(this.value);
        
        // Validar confirmación si ya tiene valor
        if (confirmPasswordInput.value) {
            validateConfirmPassword(confirmPasswordInput);
        }
        updateSubmitButton();
    });
    
    passwordInput.addEventListener('blur', function() {
        validatePassword(this, true);
        updateSubmitButton();
    });
    
    // Validación en tiempo real de confirmación
    confirmPasswordInput.addEventListener('input', function() {
        validateConfirmPassword(this);
        updateSubmitButton();
    });
    
    confirmPasswordInput.addEventListener('blur', function() {
        validateConfirmPassword(this, true);
        updateSubmitButton();
    });
    
    // Validación al enviar
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nombreValid = validateNombre(nombreInput, true);
        const emailValid = validateEmail(emailInput, true);
        const passwordValid = validatePassword(passwordInput, true);
        const confirmValid = validateConfirmPassword(confirmPasswordInput, true);
        
        if (nombreValid && emailValid && passwordValid && confirmValid) {
            form.classList.add('validated');
            showNotification('Creando tu cuenta...', 'info');
            
            // Simulación de registro exitoso
            setTimeout(() => {
                showNotification('¡Cuenta creada exitosamente! Redirigiendo...', 'success');
                // Aquí iría el envío real: form.submit();
            }, 2000);
        } else {
            showNotification('Corrige los errores en el formulario', 'error');
            form.classList.remove('validated');
            
            // Enfocar el primer campo con error
            const inputs = [nombreInput, emailInput, passwordInput, confirmPasswordInput];
            for (let input of inputs) {
                if (input.classList.contains('error')) {
                    input.focus();
                    input.classList.add('shake');
                    setTimeout(() => input.classList.remove('shake'), 300);
                    break;
                }
            }
        }
    });
    
    // Actualizar estado del botón
    function updateSubmitButton() {
        const nombreValid = !nombreInput.classList.contains('error');
        const emailValid = !emailInput.classList.contains('error');
        const passwordValid = !passwordInput.classList.contains('error');
        const confirmValid = !confirmPasswordInput.classList.contains('error');
        
        const allFilled = nombreInput.value && emailInput.value && 
                         passwordInput.value && confirmPasswordInput.value;
        
        submitBtn.disabled = !(nombreValid && emailValid && passwordValid && confirmValid && allFilled);
    }
}

// ==================== FUNCIONES DE VALIDACIÓN ====================

function validateEmail(input, showMessage = false) {
    const value = input.value.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    let isValid = true;
    let message = '';
    
    // Eliminar mensajes anteriores
    clearValidationMessage(input);
    
    if (!value) {
        isValid = false;
        message = 'El correo electrónico es requerido';
    } else if (!emailRegex.test(value)) {
        isValid = false;
        message = 'Formato de correo inválido. Ej: usuario@dominio.com';
    } else if (value.length > 100) {
        isValid = false;
        message = 'El correo no puede exceder 100 caracteres';
    }
    
    // Mostrar mensaje si hay error o si se solicita
    if (!isValid || (showMessage && value)) {
        showValidationMessage(input, message, isValid ? 'success' : 'error');
    }
    
    input.classList.toggle('error', !isValid);
    input.classList.toggle('success', isValid && value);
    
    return isValid;
}

function validateNombre(input, showMessage = false) {
    const value = input.value.trim();
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{5,50}$/;
    const fullNameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]+\s+[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]+/;
    let isValid = true;
    let message = '';
    
    clearValidationMessage(input);
    
    if (!value) {
        isValid = false;
        message = 'El nombre completo es requerido';
    } else if (value.length < 5) {
        isValid = false;
        message = 'El nombre debe tener al menos 5 caracteres';
    } else if (value.length > 50) {
        isValid = false;
        message = 'El nombre no puede exceder 50 caracteres';
    } else if (!nombreRegex.test(value)) {
        isValid = false;
        message = 'Solo se permiten letras y espacios. Ej: Juan Pérez';
    } else if (!fullNameRegex.test(value)) {
        isValid = false;
        message = 'Ingresa nombre y apellido. Ej: Ana Gómez';
    } else if (value.split(' ').length < 2) {
        isValid = false;
        message = 'Debes ingresar al menos nombre y apellido';
    }
    
    if (!isValid || (showMessage && value)) {
        showValidationMessage(input, message, isValid ? 'success' : 'error');
    }
    
    input.classList.toggle('error', !isValid);
    input.classList.toggle('success', isValid && value);
    
    return isValid;
}

function validatePassword(input, showMessage = false) {
    const value = input.value;
    const hasMinLength = value.length >= 8;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);
    
    let isValid = true;
    let message = '';
    
    clearValidationMessage(input);
    
    if (!value) {
        isValid = false;
        message = 'La contraseña es requerida';
    } else if (!hasMinLength) {
        isValid = false;
        message = 'Mínimo 8 caracteres';
    } else if (!hasUpperCase) {
        isValid = false;
        message = 'Debe incluir al menos una mayúscula';
    } else if (!hasLowerCase) {
        isValid = false;
        message = 'Debe incluir al menos una minúscula';
    } else if (!hasNumbers) {
        isValid = false;
        message = 'Debe incluir al menos un número';
    } else if (!hasSpecialChar) {
        isValid = false;
        message = 'Debe incluir al menos un carácter especial';
    }
    
    if (!isValid || (showMessage && value)) {
        showValidationMessage(input, message, isValid ? 'success' : 'error');
    }
    
    input.classList.toggle('error', !isValid);
    input.classList.toggle('success', isValid && value);
    
    return isValid;
}

function validateConfirmPassword(input, showMessage = false) {
    const value = input.value;
    const password = document.getElementById('password')?.value || '';
    let isValid = true;
    let message = '';
    
    clearValidationMessage(input);
    
    if (!value) {
        isValid = false;
        message = 'Confirma tu contraseña';
    } else if (value !== password) {
        isValid = false;
        message = 'Las contraseñas no coinciden';
    }
    
    if (!isValid || (showMessage && value)) {
        showValidationMessage(input, message, isValid ? 'success' : 'error');
    }
    
    input.classList.toggle('error', !isValid);
    input.classList.toggle('success', isValid && value);
    
    return isValid;
}

// ==================== VISUALIZACIÓN DE REQUISITOS ====================

function updatePasswordRequirements(password) {
    const container = document.getElementById('passwordRequirements');
    if (!container) return;
    
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    container.querySelectorAll('.requirement').forEach(req => {
        const type = req.dataset.requirement;
        if (requirements[type]) {
            req.classList.add('valid');
            req.classList.remove('invalid');
        } else {
            req.classList.add('invalid');
            req.classList.remove('valid');
        }
    });
}

function updateNombreRequirements(nombre) {
    const container = document.getElementById('nombreRequirements');
    if (!container) return;
    
    const requirements = {
        length: nombre.length >= 5,
        format: /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(nombre),
        fullname: nombre.split(' ').length >= 2 && nombre.split(' ').every(p => p.length >= 2)
    };
    
    container.querySelectorAll('.requirement').forEach(req => {
        const type = req.dataset.requirement;
        if (requirements[type]) {
            req.classList.add('valid');
            req.classList.remove('invalid');
        } else {
            req.classList.add('invalid');
            req.classList.remove('valid');
        }
    });
}

function updatePasswordStrength(password) {
    const fill = document.getElementById('strengthFill');
    const label = document.getElementById('strengthLabel');
    
    if (!fill || !label) return;
    
    let strength = 0;
    let text = '';
    let colorClass = 'weak';
    
    // Puntos por longitud
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    
    // Puntos por complejidad
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/\d/.test(password)) strength += 1;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength += 1;
    
    // Determinar nivel
    if (strength <= 3) {
        text = 'Muy débil';
        colorClass = 'weak';
    } else if (strength <= 5) {
        text = 'Débil';
        colorClass = 'weak';
    } else if (strength <= 7) {
        text = 'Media';
        colorClass = 'medium';
    } else {
        text = 'Fuerte';
        colorClass = 'strong';
    }
    
    // Aplicar cambios
    fill.className = 'strength-fill';
    fill.classList.add(colorClass);
    label.textContent = text;
}

// ==================== MANEJO DE MENSAJES ====================

function clearValidationMessage(input) {
    const parent = input.parentNode;
    const messages = parent.querySelectorAll('.error-message, .success-message, .warning-message');
    messages.forEach(msg => msg.remove());
    parent.classList.remove('error');
}

function showValidationMessage(input, message, type = 'error') {
    if (!message) return;
    
    const parent = input.parentNode;
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    // Insertar después del input
    input.insertAdjacentElement('afterend', messageDiv);
    
    if (type === 'error') {
        parent.classList.add('error');
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 300);
    }
}

// ==================== SISTEMA DE NOTIFICACIONES ====================

function showNotification(message, type = 'info', duration = 5000) {
    const container = document.getElementById('notifications');
    if (!container) return null;
    
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close" aria-label="Cerrar">&times;</button>
    `;
    
    container.appendChild(notification);
    
    // Mostrar con animación
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Configurar botón de cierre
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => closeNotification(notification));
    
    // Cierre automático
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

// ==================== VALIDACIÓN INICIAL ====================

// Validar todos los campos requeridos al cargar
document.querySelectorAll('input[required]').forEach(input => {
    input.addEventListener('blur', function() {
        switch (this.type) {
            case 'email':
                validateEmail(this, true);
                break;
            case 'password':
                if (this.id === 'password') {
                    validatePassword(this, true);
                } else if (this.id === 'confirmPassword') {
                    validateConfirmPassword(this, true);
                }
                break;
            case 'text':
                if (this.id === 'nombre') {
                    validateNombre(this, true);
                }
                break;
        }
    });
});

// Prevenir envío con Enter en campos inválidos
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        const input = e.target;
        const form = input.closest('form');
        
        if (form && input.hasAttribute('required')) {
            e.preventDefault();
            
            // Validar campo actual
            switch (input.type) {
                case 'email':
                    validateEmail(input, true);
                    break;
                case 'password':
                    if (input.id === 'password') {
                        validatePassword(input, true);
                    } else if (input.id === 'confirmPassword') {
                        validateConfirmPassword(input, true);
                    }
                    break;
                case 'text':
                    if (input.id === 'nombre') {
                        validateNombre(input, true);
                    }
                    break;
            }
            
            // Enfocar siguiente campo o enviar formulario
            setTimeout(() => {
                if (!input.classList.contains('error')) {
                    const allInputs = Array.from(form.querySelectorAll('input'));
                    const currentIndex = allInputs.indexOf(input);
                    
                    if (currentIndex < allInputs.length - 1) {
                        allInputs[currentIndex + 1].focus();
                    } else {
                        form.querySelector('button[type="submit"]').click();
                    }
                }
            }, 100);
        }
    }
});