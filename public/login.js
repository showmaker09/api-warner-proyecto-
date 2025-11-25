document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    if (localStorage.getItem('pizza_employee')) {
        window.location.href = 'index.html';
    }

    const loginForm = document.getElementById('loginForm');
    const nameInput = document.getElementById('employeeName');
    const errorMsg = document.getElementById('errorMsg');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = nameInput.value.trim();

        // Validation: Only letters and spaces, no numbers or symbols
        // Allows Spanish accents (áéíóúñ)
        const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

        if (!name) {
            showError('Por favor ingresa tu nombre');
            return;
        }

        if (!nameRegex.test(name)) {
            showError('El nombre solo debe contener letras (sin números ni símbolos)');
            return;
        }

        if (name.length < 3) {
            showError('El nombre es muy corto');
            return;
        }

        // Success
        localStorage.setItem('pizza_employee', name);
        window.location.href = 'index.html';
    });

    nameInput.addEventListener('input', () => {
        errorMsg.style.display = 'none';
        nameInput.classList.remove('input-error');
    });

    function showError(message) {
        errorMsg.textContent = message;
        errorMsg.style.display = 'block';
        nameInput.classList.add('input-error');
        // Shake animation
        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 500);
    }
});
