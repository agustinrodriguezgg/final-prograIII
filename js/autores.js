const API_URL = 'http://localhost:3000'

// READ
async function mostrarAutores() {
    const lista = document.getElementById('lista-autores')
    if (!lista) return

    const response = await axios.get(`${API_URL}/autores`)
    const autores = response.data

    lista.innerHTML = ''

    if (autores.length === 0) {
        lista.innerHTML = '<p class="vacio">No hay autores registrados.</p>'
        return
    }

    autores.forEach(autor => {
        const li = document.createElement('li')
        li.className = 'autor-item'
        li.innerHTML = `
            <span>${autor.nombre}</span>
            <button class="btn-editar" data-id="${autor.id}" data-nombre="${autor.nombre}">Editar</button>
            <button class="btn-eliminar" data-id="${autor.id}">Eliminar</button>
        `
        lista.appendChild(li)
    })

    lista.querySelectorAll('.btn-editar').forEach(btn => {
        btn.onclick = () => abrirModalEditarAutor(btn.dataset.id, btn.dataset.nombre)
    })
    lista.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.onclick = () => eliminarAutor(btn.dataset.id)
    })
}

// CREATE - abrir modal (onSuccess: callback opcional que recibe el id del nuevo autor)
export async function abrirModalAutor(onSuccess = null) {
    if (document.querySelector('.modal-overlay-autor')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-autor'

    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Agregar autor</h2>
            <input type="text" id="nombreAutor" placeholder="Nombre del autor">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar-autor">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar-autor">Guardar</button>
            </div>
        </div>
    `

    document.body.appendChild(overlay)
    overlay.querySelector('#btn-cancelar-autor').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar-autor').onclick = () => guardarAutor(onSuccess)
}

// CREATE - guardar
async function guardarAutor(onSuccess = null) {
    const nombre = document.getElementById('nombreAutor').value.trim()
    if (!nombre) {
        alert('El nombre del autor es obligatorio.')
        return
    }
    const response = await axios.post(`${API_URL}/autores`, { nombre })
    const nuevoId = response.data.id

    document.querySelector('.modal-overlay-autor').remove()

    if (onSuccess) {
        await onSuccess(nuevoId)
    } else {
        await cargarAutores()
        if (document.getElementById('lista-autores')) await mostrarAutores()
    }
}

// UPDATE - abrir modal
function abrirModalEditarAutor(id, nombreActual) {
    if (document.querySelector('.modal-overlay-autor')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-autor'

    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Editar autor</h2>
            <input type="text" id="nombreAutor" value="${nombreActual}" placeholder="Nombre del autor">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar">Guardar cambios</button>
            </div>
        </div>
    `

    document.body.appendChild(overlay)
    overlay.querySelector('#btn-cancelar').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar').onclick = () => actualizarAutor(id)
}

// UPDATE - guardar cambios
async function actualizarAutor(id) {
    const nombre = document.getElementById('nombreAutor').value.trim()
    if (!nombre) {
        alert('El nombre del autor es obligatorio.')
        return
    }
    await axios.patch(`${API_URL}/autores/${id}`, { nombre })
    document.querySelector('.modal-overlay-autor').remove()
    await mostrarAutores()
}

// DELETE
async function eliminarAutor(id) {
    if (!confirm('¿Seguro que querés eliminar este autor?')) return
    await axios.delete(`${API_URL}/autores/${id}`)
    await mostrarAutores()
}

// HELPER - carga autores en el select del modal de libro
export async function cargarAutores() {
    const select = document.getElementById('autorLibro')
    if (!select) return
    select.innerHTML = '<option value="">-- Seleccionar autor --</option>'
    const response = await axios.get(`${API_URL}/autores`)
    response.data.forEach(autor => {
        const option = document.createElement('option')
        option.value = autor.id
        option.textContent = autor.nombre
        select.appendChild(option)
    })
}

// INIT - carga inicial y eventos de la página
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-agregar-autor')
    if (btn) btn.onclick = () => abrirModalAutor()
    if (document.getElementById('lista-autores')) mostrarAutores()
})
