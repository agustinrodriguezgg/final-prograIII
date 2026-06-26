const API_URL = 'http://localhost:3000'
import { abrirModalAutor, cargarAutores } from './autores.js'
import { abrirModalGenero, cargarGeneros } from './generos.js'

// READ
async function cargarLibros() {
    const resLibros = await axios.get(`${API_URL}/libros`)
    const resGeneros = await axios.get(`${API_URL}/generos`)
    const resAutores = await axios.get(`${API_URL}/autores`)

    const libros = resLibros.data
    const generos = resGeneros.data
    const autores = resAutores.data

    const contenedor = document.getElementById('lista-libros')
    contenedor.innerHTML = ''

    if (libros.length === 0) {
        contenedor.innerHTML = '<p class="vacio">No hay libros registrados. ¡Agregá uno!</p>'
        return
    }

    libros.forEach(libro => {
        const genero = generos.find(g => g.id == libro.generoId)
        const autor = autores.find(a => a.id == libro.autorId)
        const generoNombre = genero ? genero.nombre : 'Sin género'
        const generoColor = genero ? genero.color : '#ccc'
        const autorNombre = autor ? autor.nombre : 'Sin autor'

        let estadoClase = 'estado-por-leer'
        if (libro.estado === 'leyendo') estadoClase = 'estado-leyendo'
        if (libro.estado === 'terminado') estadoClase = 'estado-terminado'

        const card = document.createElement('div')
        card.className = 'libro-card'
        card.innerHTML = `
            <div class="libro-header">
                <h3>${libro.titulo}</h3>
                <span class="genero-tag" style="background:${generoColor}">${generoNombre}</span>
            </div>
            <p><strong>Autor:</strong> ${autorNombre}</p>
            <p><strong>Año:</strong> ${libro.anio}</p>
            <p><strong>Páginas:</strong> ${libro.paginas}</p>
            <p><strong>Estado:</strong> <span class="estado-badge ${estadoClase}">${libro.estado}</span></p>
            <div class="libro-acciones">
                <button type="button" class="btn-editar-libro">Editar</button>
                <button type="button" class="btn-eliminar-libro">Eliminar</button>
                <button type="button" class="btn-anotaciones-libro">Ver anotaciones</button>
            </div>
        `

        card.querySelector('.btn-editar-libro').onclick = () => abrirModalEditar(libro.id)
        card.querySelector('.btn-eliminar-libro').onclick = () => eliminarLibro(libro.id)
        card.querySelector('.btn-anotaciones-libro').onclick = () => {
            window.location.href = `./anotaciones.html?libroId=${libro.id}`
        }

        contenedor.appendChild(card)
    })
}

// CREATE - abrir modal
export async function abrirModalLibros() {
    if (document.querySelector('.modal-overlay')) return

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay'

    overlay.innerHTML = `
    <div class="modal-box">
        <h2 class="modal-titulo">Agregar libro</h2>
        <input type="text" id="titulo" placeholder="Título del libro">

        <div class="genero-row">
            <select id="genero">
                <option value="">-- Seleccionar género --</option>
            </select>
            <button id="btn-agregar-genero-modal" type="button">+ Género</button>
        </div>

        <div class="autor-row">
            <select id="autorLibro">
                <option value="">-- Seleccionar autor --</option>
            </select>
            <button id="btn-agregar-autor-modal" type="button">+ Autor</button>
        </div>

        <input type="number" id="anio" placeholder="Año de publicación" min="1000" max="2100">
        <input type="number" id="paginas" placeholder="Número de páginas" min="1">
        <select id="estado">
            <option value="por leer">Por leer</option>
            <option value="leyendo">Leyendo</option>
            <option value="terminado">Terminado</option>
        </select>

        <div class="modal-acciones">
            <button type="button" class="btn-secundario" id="btn-cancelar">Cancelar</button>
            <button type="button" class="btn-primario" id="btn-guardar">Guardar</button>
        </div>
    </div>
    `

    document.body.appendChild(overlay)

    overlay.querySelector('#btn-cancelar').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar').onclick = () => guardarLibro()

    overlay.querySelector('#btn-agregar-genero-modal').onclick = (e) => {
        e.stopPropagation()
        const snapshot = leerFormLibro()
        abrirModalGenero(async (nuevoId) => {
            await cargarGeneros()
            restaurarFormLibro(snapshot)
            document.getElementById('genero').value = nuevoId
        })
    }

    overlay.querySelector('#btn-agregar-autor-modal').onclick = (e) => {
        e.stopPropagation()
        const snapshot = leerFormLibro()
        abrirModalAutor(async (nuevoId) => {
            await cargarAutores()
            restaurarFormLibro(snapshot)
            document.getElementById('autorLibro').value = nuevoId
        })
    }

    await cargarGeneros()
    await cargarAutores()
}

// HELPER - captura el estado actual del formulario de libro
function leerFormLibro() {
    return {
        titulo:     document.getElementById('titulo')?.value ?? '',
        genero:     document.getElementById('genero')?.value ?? '',
        autorLibro: document.getElementById('autorLibro')?.value ?? '',
        anio:       document.getElementById('anio')?.value ?? '',
        paginas:    document.getElementById('paginas')?.value ?? '',
        estado:     document.getElementById('estado')?.value ?? '',
    }
}

// HELPER - restaura el formulario de libro a partir de un snapshot previo
function restaurarFormLibro(snapshot) {
    document.getElementById('titulo').value     = snapshot.titulo
    document.getElementById('genero').value     = snapshot.genero
    document.getElementById('autorLibro').value = snapshot.autorLibro
    document.getElementById('anio').value       = snapshot.anio
    document.getElementById('paginas').value    = snapshot.paginas
    document.getElementById('estado').value     = snapshot.estado
}

// CREATE - guardar
async function guardarLibro() {
    const titulo = document.getElementById('titulo').value.trim()
    const generoId = parseInt(document.getElementById('genero').value)
    const autorId = parseInt(document.getElementById('autorLibro').value)
    const anio = parseInt(document.getElementById('anio').value)
    const paginas = parseInt(document.getElementById('paginas').value)
    const estado = document.getElementById('estado').value

    if (!titulo || !generoId || !autorId || !anio || !paginas) {
        alert('Por favor completá todos los campos.')
        return
    }

    await axios.post(`${API_URL}/libros`, { titulo, generoId, autorId, anio, paginas, estado })
    document.querySelector('.modal-overlay').remove()
    await cargarLibros()
}

// UPDATE - abrir modal
async function abrirModalEditar(id) {
    if (document.querySelector('.modal-overlay-editar')) return

    const resLibro = await axios.get(`${API_URL}/libros/${id}`)
    const libro = resLibro.data

    const overlay = document.createElement('div')
    overlay.className = 'modal-overlay modal-overlay-editar'

    overlay.innerHTML = `
    <div class="modal-box">
        <h2 class="modal-titulo">Editar libro</h2>
        <input type="text" id="edit-titulo" value="${libro.titulo}" placeholder="Título del libro">

        <div class="genero-row">
            <select id="edit-genero">
                <option value="">-- Seleccionar género --</option>
            </select>
        </div>

        <div class="autor-row">
            <select id="edit-autor">
                <option value="">-- Seleccionar autor --</option>
            </select>
        </div>

        <input type="number" id="edit-anio" value="${libro.anio}" placeholder="Año de publicación" min="1000" max="2100">
        <input type="number" id="edit-paginas" value="${libro.paginas}" placeholder="Número de páginas" min="1">
        <select id="edit-estado">
            <option value="por leer" ${libro.estado === 'por leer' ? 'selected' : ''}>Por leer</option>
            <option value="leyendo" ${libro.estado === 'leyendo' ? 'selected' : ''}>Leyendo</option>
            <option value="terminado" ${libro.estado === 'terminado' ? 'selected' : ''}>Terminado</option>
        </select>

        <div class="modal-acciones">
            <button type="button" class="btn-secundario" id="btn-cancelar-editar">Cancelar</button>
            <button type="button" class="btn-primario" id="btn-guardar-editar">Guardar cambios</button>
        </div>
    </div>
    `

    document.body.appendChild(overlay)

    const resGeneros = await axios.get(`${API_URL}/generos`)
    resGeneros.data.forEach(g => {
        const opt = document.createElement('option')
        opt.value = g.id
        opt.textContent = g.nombre
        if (g.id == libro.generoId) opt.selected = true
        overlay.querySelector('#edit-genero').appendChild(opt)
    })

    const resAutores = await axios.get(`${API_URL}/autores`)
    resAutores.data.forEach(a => {
        const opt = document.createElement('option')
        opt.value = a.id
        opt.textContent = a.nombre
        if (a.id == libro.autorId) opt.selected = true
        overlay.querySelector('#edit-autor').appendChild(opt)
    })

    overlay.querySelector('#btn-cancelar-editar').onclick = () => overlay.remove()
    overlay.querySelector('#btn-guardar-editar').onclick = () => editarLibro(id)
}

// UPDATE - guardar cambios
async function editarLibro(id) {
    const titulo = document.getElementById('edit-titulo').value.trim()
    const generoId = parseInt(document.getElementById('edit-genero').value)
    const autorId = parseInt(document.getElementById('edit-autor').value)
    const anio = parseInt(document.getElementById('edit-anio').value)
    const paginas = parseInt(document.getElementById('edit-paginas').value)
    const estado = document.getElementById('edit-estado').value

    if (!titulo || !generoId || !autorId || !anio || !paginas) {
        alert('Por favor completá todos los campos.')
        return
    }

    await axios.patch(`${API_URL}/libros/${id}`, { titulo, generoId, autorId, anio, paginas, estado })
    document.querySelector('.modal-overlay-editar').remove()
    await cargarLibros()
}

// DELETE - elimina libro y sus anotaciones en cascada
async function eliminarLibro(id) {
    if (!confirm('¿Seguro que querés eliminar este libro? También se eliminarán sus anotaciones.')) return

    const resAnotaciones = await axios.get(`${API_URL}/anotaciones?libroId=${id}`)
    for (const anotacion of resAnotaciones.data) {
        await axios.delete(`${API_URL}/anotaciones/${anotacion.id}`)
    }

    await axios.delete(`${API_URL}/libros/${id}`)
    await cargarLibros()
}

// INIT - carga inicial y eventos de la página
document.addEventListener('DOMContentLoaded', () => {
    cargarLibros()
    const btnAgregar = document.getElementById('btn-agregar-libro')
    if (btnAgregar) btnAgregar.onclick = () => abrirModalLibros()
})
