document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.querySelector('.error');

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const usuario = document.getElementById('usuario').value;
        const password = document.getElementById('contraseña').value;
        
        // Validaciones básicas
        if (!usuario || !password) {
            showError('Por favor completa todos los campos');
            return;
        }
        
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    usuario: usuario,
                    password: password
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Guardar información del usuario en localStorage
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Redirigir al menú principal
                window.location.href = 'menuPrincipal.html';
            } else {
                showError(data.message);
            }
            
        } catch (error) {
            console.error('Error:', error);
            showError('Error de conexión. Inténtalo de nuevo.');
        }
    });
    
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        
        // Ocultar el error después de 5 segundos
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }
});
