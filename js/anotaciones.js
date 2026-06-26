const API_URL = 'http://localhost:3000'

function getLibroId() {
    const params = new URLSearchParams(window.location.search)
    return params.get('libroId')
}

// READ - carga las anotaciones del libro activo
async function cargarAnotaciones() {
    const libroId = document.getElementById('selector-libro').value
    const lista = document.getElementById('lista-anotaciones')
    lista.innerHTML = ''

    if (!libroId) {
        lista.innerHTML = '<p class="vacio">Seleccioná un libro para ver sus anotaciones.</p>'
        return
    }

    const response = await axios.get(`${API_URL}/anotaciones?libroId=${libroId}`)
    const anotaciones = response.data

    if (anotaciones.length === 0) {
        lista.innerHTML = '<p class="vacio">No hay anotaciones para este libro. ¡Agregá una!</p>'
        return
    }

    anotaciones.forEach(a => {
        const card = document.createElement('div')
        card.className = 'anotacion-card'
        card.innerHTML = `
            <p class="anotacion-texto">${a.texto}</p>
            <p class="anotacion-meta">Página ${a.pagina} &mdash; ${a.fecha}</p>
            <div class="anotacion-acciones">
                <button type="button" class="btn-editar-anotacion" data-id="${a.id}">Editar</button>
                <button type="button" class="btn-eliminar" data-id="${a.id}">Eliminar</button>
            </div>
        `
        lista.appendChild(card)
    })

    lista.querySelectorAll('.btn-editar-anotacion').forEach(btn => {
        btn.onclick = () => {
            const a = anotaciones.find(x => x.id == btn.dataset.id)
            abrirModalEditarAnotacion(a.id, a.texto, a.pagina)
        }
    })

    lista.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.onclick = () => eliminarAnotacion(btn.dataset.id)
    })
}

// HELPER - carga el selector de libros y pre-selecciona según el parámetro de la URL
async function cargarSelectorLibro() {
    const select = document.getElementById('selector-libro')
    const res = await axios.get(`${API_URL}/libros`)
    const libros = res.data

    select.innerHTML = '<option value="">-- Seleccionar libro --</option>'
    libros.forEach(libro => {
        const opt = document.createElement('option')
        opt.value = libro.id
        opt.textContent = libro.titulo
        select.appendChild(opt)
    })

    const libroIdUrl = getLibroId()
    if (libroIdUrl) {
        select.value = libroIdUrl
        // Mostrar el título del libro en el encabezado
        const libro = libros.find(l => l.id == libroIdUrl)
        if (libro) document.getElementById('titulo-libro').textContent = `Anotaciones de: ${libro.titulo}`
    }
}

// CREATE - abrir modal
window.abrirModal = function() {
    if (document.querySelector('.modal-overlay-anotacion')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-anotacion'

    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Agregar anotación</h2>
            <select id="libro-anotacion">
                <option value="">-- Seleccionar libro --</option>
            </select>
            <textarea id="contenido" placeholder="Escribí tu anotación..." rows="4"></textarea>
            <input type="number" id="pagina" placeholder="Página de referencia" min="1">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar-anotacion">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar-anotacion">Guardar</button>
            </div>
        </div>
    `

    document.body.appendChild(overlay)

    // Poblar el select de libros y pre-seleccionar el libro activo
    axios.get(`${API_URL}/libros`).then(res => {
        const selectLibro = overlay.querySelector('#libro-anotacion')
        res.data.forEach(libro => {
            const opt = document.createElement('option')
            opt.value = libro.id
            opt.textContent = libro.titulo
            selectLibro.appendChild(opt)
        })
        // Pre-seleccionar el libro del selector de la página
        const libroActivo = document.getElementById('selector-libro').value
        if (libroActivo) selectLibro.value = libroActivo
    })

    overlay.querySelector('#btn-cancelar-anotacion').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar-anotacion').onclick = () => guardarAnotacion()
}

// CREATE - guardar
async function guardarAnotacion() {
    const libroId = parseInt(document.getElementById('libro-anotacion').value)
    const texto = document.getElementById('contenido').value.trim()
    const pagina = parseInt(document.getElementById('pagina').value)
    const fecha = new Date().toISOString().split('T')[0]

    if (!libroId || !texto || !pagina) {
        alert('Por favor completá todos los campos, incluyendo el libro.')
        return
    }

    await axios.post(`${API_URL}/anotaciones`, { libroId, texto, pagina, fecha })

    // Si el libro guardado no es el que está seleccionado en la página, cambiarlo
    const selectorPagina = document.getElementById('selector-libro')
    if (selectorPagina.value != libroId) {
        selectorPagina.value = libroId
        const resLibro = await axios.get(`${API_URL}/libros/${libroId}`)
        document.getElementById('titulo-libro').textContent = `Anotaciones de: ${resLibro.data.titulo}`
    }

    document.querySelector('.modal-overlay-anotacion').remove()
    await cargarAnotaciones()
}

// UPDATE - abrir modal
function abrirModalEditarAnotacion(id, texto, pagina) {
    if (document.querySelector('.modal-overlay-editar-anotacion')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-editar-anotacion'

    overlay.innerHTML = `
        <div class="modal-box">
            <h2 class="modal-titulo">Editar anotación</h2>
            <textarea id="edit-contenido" rows="4"></textarea>
            <input type="number" id="edit-pagina" value="${pagina}" min="1">
            <div class="modal-acciones">
                <button type="button" class="btn-secundario" id="btn-cancelar-editar-anotacion">Cancelar</button>
                <button type="button" class="btn-primario" id="btn-guardar-editar-anotacion">Guardar cambios</button>
            </div>
        </div>
    `

    document.body.appendChild(overlay)
    overlay.querySelector('#edit-contenido').value = texto
    overlay.querySelector('#btn-cancelar-editar-anotacion').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar-editar-anotacion').onclick = () => editarAnotacion(id)
}

// UPDATE - guardar cambios
async function editarAnotacion(id) {
    const texto = document.getElementById('edit-contenido').value.trim()
    const pagina = parseInt(document.getElementById('edit-pagina').value)

    if (!texto || !pagina) {
        alert('Por favor completá todos los campos.')
        return
    }

    await axios.patch(`${API_URL}/anotaciones/${id}`, { texto, pagina })
    document.querySelector('.modal-overlay-editar-anotacion').remove()
    await cargarAnotaciones()
}

// DELETE
async function eliminarAnotacion(id) {
    if (!confirm('¿Seguro que querés eliminar esta anotación?')) return
    await axios.delete(`${API_URL}/anotaciones/${id}`)
    await cargarAnotaciones()
}

// INIT - carga inicial y eventos de la página
document.addEventListener('DOMContentLoaded', async () => {
    await cargarSelectorLibro()
    await cargarAnotaciones()

    document.getElementById('selector-libro').onchange = async () => {
        const libroId = document.getElementById('selector-libro').value
        if (libroId) {
            const res = await axios.get(`${API_URL}/libros/${libroId}`)
            document.getElementById('titulo-libro').textContent = `Anotaciones de: ${res.data.titulo}`
        } else {
            document.getElementById('titulo-libro').textContent = 'Anotaciones'
        }
        await cargarAnotaciones()
    }
})
