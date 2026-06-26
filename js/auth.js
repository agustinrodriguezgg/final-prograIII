document.addEventListener('DOMContentLoaded', function () {
    const loginButton = document.getElementById('login');

    if (loginButton) {
        loginButton.addEventListener('click', function () {
            const usuarioInput = document.getElementById('usuario').value;
            const claveInput = document.getElementById('clave').value;

            if (!usuarioInput || !claveInput) {
                alert('Por favor, ingresá tu usuario y contraseña.');
                return;
            }

            axios.get('http://localhost:3000/usuarios')
                .then(response => {
                    const usuarios = response.data;

                    const foundUser = usuarios.find(user => user.username === usuarioInput && user.clave === claveInput);

                    if (foundUser) {
                        localStorage.setItem('usuario', foundUser.username);
                        window.location.href = './libros.html';
                    } else {
                        alert('Usuario o contraseña incorrectos.');
                    }
                })
                .catch(error => {
                    console.error('Error al cargar los datos:', error);
                    alert('No se pudo conectar con el servidor. Verificá que json-server esté corriendo.');
                });
        });
    }
});

document.addEventListener('DOMContentLoaded', function () {
    const btnCrearUsuario = document.getElementById('crearUsuario');

    if (btnCrearUsuario) {
        btnCrearUsuario.addEventListener('click', function () {
            const usuarioInput = document.getElementById('usuario').value;
            const claveInput = document.getElementById('clave').value;

            if (!usuarioInput || !claveInput) {
                alert('Por favor, ingresá un usuario y una contraseña.');
                return;
            }

            const nuevoUsuario = {
                username: usuarioInput,
                clave: claveInput
            };

            axios.post('http://localhost:3000/usuarios', nuevoUsuario)
                .then(response => {
                    alert('¡Cuenta creada con éxito! Ya podés iniciar sesión.');
                    window.location.href = './login.html';
                })
                .catch(error => {
                    console.error('Error en la petición POST:', error);
                    alert('Hubo un error al intentar crear la cuenta. Verificá que json-server esté corriendo.');
                });
        });
    }
});