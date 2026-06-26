const API_URL = 'http://localhost:3000'

// READ
async function mostrarGeneros() {
    const lista = document.getElementById('lista-generos')
    if (!lista) return

    const response = await axios.get(`${API_URL}/generos`)
    const generos = response.data

    lista.innerHTML = ''

    if (generos.length === 0) {
        lista.innerHTML = '<p class="vacio">No hay géneros registrados.</p>'
        return
    }

    generos.forEach(genero => {
        const li = document.createElement('li')
        li.className = 'genero-item'
        li.innerHTML = `
            <span class="genero-color-dot" style="background:${genero.color || '#ccc'}"></span>
            <span class="genero-nombre">${genero.nombre}</span>
            <button class="btn-editar" data-id="${genero.id}" data-nombre="${genero.nombre}" data-color="${genero.color || '#0ea5e9'}">Editar</button>
            <button class="btn-eliminar" data-id="${genero.id}">Eliminar</button>
        `
        lista.appendChild(li)
    })

    lista.querySelectorAll('.btn-editar').forEach(btn => {
        btn.onclick = () => abrirModalEditarGenero(btn.dataset.id, btn.dataset.nombre, btn.dataset.color)
    })
    lista.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.onclick = () => eliminarGenero(btn.dataset.id)
    })
}

// CREATE - abrir modal (onSuccess: callback opcional que recibe el id del nuevo género)
export async function abrirModalGenero(onSuccess = null) {
    if (document.querySelector('.modal-overlay-genero')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-genero'
    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Agregar género</h2>
            <input type="text" id="nombreGenero" placeholder="Nombre del género (ej: Fantasía, Novela)">
            <label>Color representativo</label>
            <input type="color" id="colorGenero" value="#7c3aed">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar-genero">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar-genero">Guardar</button>
            </div>
        </div>
    `
    document.body.appendChild(overlay)
    overlay.querySelector('#btn-cancelar-genero').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar-genero').onclick = () => guardarGenero(onSuccess)
}

// CREATE - guardar
async function guardarGenero(onSuccess = null) {
    const nombre = document.getElementById('nombreGenero').value.trim()
    const color = document.getElementById('colorGenero').value

    if (!nombre) {
        alert('El nombre del género es obligatorio.')
        return
    }

    const response = await axios.post(`${API_URL}/generos`, { nombre, color })
    const nuevoId = response.data.id

    document.querySelector('.modal-overlay-genero').remove()

    if (onSuccess) {
        await onSuccess(nuevoId)
    } else {
        await cargarGeneros()
        if (document.getElementById('lista-generos')) await mostrarGeneros()
    }
}

// UPDATE - abrir modal
function abrirModalEditarGenero(id, nombreActual, colorActual) {
    if (document.querySelector('.modal-overlay-genero')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-genero'
    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Editar género</h2>
            <input type="text" id="nombreGenero" value="${nombreActual}" placeholder="Nombre del género">
            <label>Color representativo</label>
            <input type="color" id="colorGenero" value="${colorActual || '#7c3aed'}">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar">Guardar cambios</button>
            </div>
        </div>
    `
    document.body.appendChild(overlay)
    overlay.querySelector('#btn-cancelar').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar').onclick = () => actualizarGenero(id)
}

// UPDATE - guardar cambios
async function actualizarGenero(id) {
    const nombre = document.getElementById('nombreGenero').value.trim()
    const color = document.getElementById('colorGenero').value

    if (!nombre) {
        alert('El nombre del género es obligatorio.')
        return
    }

    await axios.patch(`${API_URL}/generos/${id}`, { nombre, color })
    document.querySelector('.modal-overlay-genero').remove()
    await cargarGeneros()
    await mostrarGeneros()
}

// DELETE - avisa si hay libros asociados
async function eliminarGenero(id) {
    const resLibros = await axios.get(`${API_URL}/libros?generoId=${id}`)
    const cantLibros = resLibros.data.length

    if (cantLibros > 0) {
        const confirmar = confirm(`Este género tiene ${cantLibros} libro(s) asociado(s). ¿Igualmente lo eliminás?`)
        if (!confirmar) return
    } else {
        if (!confirm('¿Seguro que querés eliminar este género?')) return
    }

    await axios.delete(`${API_URL}/generos/${id}`)
    await mostrarGeneros()
}

// HELPER - carga géneros en el select del modal de libro
export async function cargarGeneros() {
    const select = document.getElementById('genero')
    if (!select) return
    select.innerHTML = '<option value="">-- Seleccionar género --</option>'
    const response = await axios.get(`${API_URL}/generos`)
    response.data.forEach(genero => {
        const option = document.createElement('option')
        option.value = genero.id
        option.textContent = genero.nombre
        select.appendChild(option)
    })
}

// INIT - carga inicial y eventos de la página
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-agregar-genero')
    if (btn) btn.onclick = () => abrirModalGenero()
    if (document.getElementById('lista-generos')) mostrarGeneros()
})
