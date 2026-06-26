document.addEventListener('DOMContentLoaded', () => {
    const usuario = localStorage.getItem('usuario')
    const enlacesNav = document.getElementById('enlaces-nav')
    const btnSalir = document.getElementById('btn-salir')

    if (!enlacesNav) return

    if (!usuario) {
        enlacesNav.innerHTML = ''
        if (btnSalir) btnSalir.style.display = 'none'
        return
    }

    if (btnSalir) {
        btnSalir.textContent = `Cerrar sesión (${usuario})`
        btnSalir.onclick = (e) => {
            e.preventDefault()
            localStorage.removeItem('usuario')
            window.location.href = './login.html'
        }
    }
})
