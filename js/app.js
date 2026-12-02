// El catálogo se inicializa únicamente en la página que contiene sus controles.
(() => {
    const catalogo = document.querySelector('[data-catalogo-destinos]');
    if (!catalogo) {
        return;
    }

    const controles = catalogo.querySelector('[data-catalogo-controles]');
    const busqueda = catalogo.querySelector('#buscar-destino');
    const filtros = catalogo.querySelector('.catalog-categories');
    const todos = catalogo.querySelector('#filtro-todos');
    const total = catalogo.querySelector('#total-destinos');
    const sinResultados = catalogo.querySelector('#sin-destinos');
    const limpiar = catalogo.querySelector('#limpiar-filtros');

    // La búsqueda admite nombres con o sin tilde y omite espacios sobrantes.
    const normalizar = (texto) => texto.normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLocaleLowerCase('es')
        .trim()
        .replace(/\s+/g, ' ');

    const tarjetas = Array.from(catalogo.querySelectorAll('[data-catalogo-tarjeta]'), (elemento) => ({
        elemento,
        nombre: normalizar(elemento.querySelector('.card-title').textContent),
        categoria: elemento.dataset.categoria,
    }));

    function actualizarResultados() {
        const consulta = normalizar(busqueda.value);
        const categoria = filtros.querySelector(':checked').value;
        let visibles = 0;

        for (const tarjeta of tarjetas) {
            const coincide = tarjeta.nombre.includes(consulta)
                && (categoria === 'todos' || tarjeta.categoria === categoria);
            tarjeta.elemento.hidden = !coincide;
            visibles += Number(coincide);
        }

        total.textContent = visibles === 1 ? '1 destino' : visibles + ' destinos';
        sinResultados.hidden = visibles > 0;
    }

    busqueda.addEventListener('input', actualizarResultados);
    filtros.addEventListener('change', actualizarResultados);
    limpiar.addEventListener('click', () => {
        busqueda.value = '';
        todos.checked = true;
        busqueda.focus();
        actualizarResultados();
    });

    actualizarResultados();
    controles.hidden = false;
})();

// Fuente de datos compartida. El precio es un número de pesos mexicanos por persona.
const PAQUETES_TRAVELGO = [
    {
        id: 'cancun-paradise',
        nombre: 'Cancún Paradise',
        destinos: { cancun: 'Cancún' },
        dias: 5,
        precio: 8500,
        descuento: 20,
        foto: {
            archivo: 'img/cancun-paradise.webp',
            alt: 'Muelle sobre aguas turquesa en Isla Mujeres',
            ancho: 920,
            alto: 1227,
        },
        servicios: ['4 noches de hospedaje', 'Traslados aeropuerto–hotel', 'Excursión a Isla Mujeres'],
    },
    {
        id: 'europa-clasica',
        nombre: 'Europa Clásica',
        destinos: { paris: 'París', roma: 'Roma', madrid: 'Madrid' },
        dias: 10,
        precio: 25000,
        descuento: 15,
        foto: {
            archivo: 'img/europa-clasica.webp',
            alt: 'El Coliseo de Roma al atardecer',
            ancho: 1000,
            alto: 626,
        },
        servicios: ['9 noches de hospedaje con desayuno', 'Transporte entre ciudades', 'Visitas guiadas en París, Roma y Madrid'],
    },
    {
        id: 'japon-experience',
        nombre: 'Japón Experience',
        destinos: { tokio: 'Tokio' },
        dias: 8,
        precio: 32000,
        foto: {
            archivo: 'img/japon-experience.webp',
            alt: 'Pagoda del templo Kiyomizu en Kioto',
            ancho: 1000,
            alto: 1500,
        },
        servicios: ['7 noches de hospedaje con desayuno', 'Recorrido guiado por Tokio', 'Excursión en tren a Kioto'],
    },
    {
        id: 'los-cabos-relax',
        nombre: 'Los Cabos Relax',
        destinos: { 'los-cabos': 'Los Cabos' },
        dias: 4,
        precio: 7500,
        foto: {
            archivo: 'img/los-cabos.webp',
            alt: 'Formaciones rocosas de Cabo San Lucas vistas desde el mar',
            ancho: 900,
            alto: 506,
        },
        servicios: ['3 noches de hospedaje', 'Traslados aeropuerto–hotel', 'Paseo en barco a El Arco'],
    },
    {
        id: 'bali-escape',
        nombre: 'Bali Escape',
        destinos: { bali: 'Bali' },
        dias: 7,
        precio: 24500,
        descuento: 10,
        foto: {
            archivo: 'img/bali-costa.webp',
            alt: 'Acantilados de Nusa Penida y aguas azules en Bali',
            ancho: 900,
            alto: 600,
        },
        servicios: ['6 noches de hospedaje con desayuno', 'Traslados aeropuerto–hotel', 'Excursión guiada a Nusa Penida'],
    },
    {
        id: 'new-york-adventure',
        nombre: 'New York Adventure',
        destinos: { 'nueva-york': 'Nueva York' },
        dias: 6,
        precio: 19500,
        foto: {
            archivo: 'img/nueva-york.webp',
            alt: 'Rascacielos de Manhattan junto al río Hudson',
            ancho: 900,
            alto: 580,
        },
        servicios: ['5 noches de hospedaje', 'Recorrido guiado por Manhattan', 'Entrada al mirador One World Observatory'],
    },
];

const formatoPrecio = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
});

// Las promociones y el resumen de reserva comparten la misma tarifa por persona.
function precioPorPersona(paquete, aplicarPromocion) {
    return aplicarPromocion
        ? Math.round(paquete.precio * (100 - paquete.descuento) / 100)
        : paquete.precio;
}

// El parámetro destino utiliza los mismos identificadores que el catálogo de destinos.
(() => {
    const catalogo = document.querySelector('[data-catalogo-paquetes]');
    if (!catalogo) {
        return;
    }

    const destino = new URLSearchParams(window.location.search).get('destino');
    const filtrados = destino
        ? PAQUETES_TRAVELGO.filter((paquete) => Object.hasOwn(paquete.destinos, destino))
        : PAQUETES_TRAVELGO;
    const nombreDestino = destino && filtrados[0]?.destinos[destino];
    const plantilla = document.querySelector('#plantilla-paquete');
    const plantillaServicio = document.querySelector('#plantilla-servicio');
    const tarjetas = document.createDocumentFragment();

    for (const paquete of filtrados) {
        const tarjeta = plantilla.content.cloneNode(true);
        tarjeta.firstElementChild.id = paquete.id;

        const foto = tarjeta.querySelector('img');
        foto.src = paquete.foto.archivo;
        foto.alt = paquete.foto.alt;
        foto.width = paquete.foto.ancho;
        foto.height = paquete.foto.alto;

        tarjeta.querySelector('.card-title').textContent = paquete.nombre;
        tarjeta.querySelector('[data-paquete-destino]').textContent = Object.values(paquete.destinos).join(' · ');
        tarjeta.querySelector('[data-paquete-duracion]').textContent = paquete.dias + ' días';
        tarjeta.querySelector('[data-paquete-precio]').textContent = formatoPrecio.format(paquete.precio);

        const servicios = tarjeta.querySelector('.travel-package-services');
        for (const texto of paquete.servicios) {
            const servicio = plantillaServicio.content.cloneNode(true);
            servicio.querySelector('span').textContent = texto;
            servicios.append(servicio);
        }

        const reserva = tarjeta.querySelector('[data-paquete-reserva]');
        const parametros = new URLSearchParams({ paquete: paquete.nombre });
        reserva.href = 'reservaciones.html?' + parametros.toString();
        reserva.setAttribute('aria-label', 'Reservar ahora: ' + paquete.nombre);
        tarjetas.append(tarjeta);
    }

    catalogo.querySelector('#lista-paquetes').append(tarjetas);
    const total = filtrados.length === 1 ? '1 paquete' : filtrados.length + ' paquetes';
    catalogo.querySelector('#total-paquetes').textContent = nombreDestino
        ? total + ' para ' + nombreDestino
        : total;
    catalogo.querySelector('#todos-paquetes').hidden = !destino;
    catalogo.querySelector('#sin-paquetes').hidden = filtrados.length > 0;

    // Los enlaces de la portada apuntan a paquetes concretos mediante fragmentos.
    if (window.location.hash) {
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
})();

// Admite formatos locales e internacionales con entre 7 y 15 dígitos.
function esTelefonoValido(valor) {
    const numero = valor.trim();
    return /^\+?[0-9\s().-]+$/.test(numero) && /^\d{7,15}$/.test(numero.replace(/\D/g, ''));
}

// La confirmación es local. El formulario no envía ni guarda los datos ingresados.
(() => {
    const pagina = document.querySelector('[data-reservaciones]');
    if (!pagina) {
        return;
    }

    const interfaz = pagina.querySelector('[data-reservacion-interfaz]');
    const formulario = pagina.querySelector('#formulario-reserva');
    const { nombre, correo, telefono, paquete, fecha, personas } = formulario.elements;
    const campos = [nombre, correo, telefono, paquete, fecha, personas];
    const confirmacion = pagina.querySelector('#confirmacion-reserva');
    const resumen = {
        paquete: pagina.querySelector('[data-resumen-paquete]'),
        fecha: pagina.querySelector('[data-resumen-fecha]'),
        personas: pagina.querySelector('[data-resumen-personas]'),
        precio: pagina.querySelector('[data-resumen-precio]'),
        promocion: pagina.querySelector('[data-resumen-promocion]'),
        total: pagina.querySelector('#total-reserva'),
    };
    const foto = pagina.querySelector('.booking-summary-photo');
    const fotoInicial = {
        archivo: foto.getAttribute('src'),
        ancho: Number(foto.getAttribute('width')),
        alto: Number(foto.getAttribute('height')),
    };
    // valueAsDate representa la fecha elegida a medianoche UTC.
    const formatoFecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'UTC' });
    const paquetesPorId = new Map(PAQUETES_TRAVELGO.map((producto) => [producto.id, producto]));
    const parametros = new URLSearchParams(window.location.search);
    const nombreEnUrl = parametros.get('paquete');
    const promocionSolicitada = parametros.get('promo');

    for (const producto of PAQUETES_TRAVELGO) {
        paquete.add(new Option(producto.nombre, producto.id));
    }
    const preseleccion = PAQUETES_TRAVELGO.find((producto) => producto.nombre === nombreEnUrl);
    if (preseleccion) {
        paquete.value = preseleccion.id;
    }

    function actualizarFechaMinima() {
        // Usa la fecha local del navegador para evitar cruces de día por el desfase UTC.
        const hoy = new Date();
        const mes = String(hoy.getMonth() + 1).padStart(2, '0');
        const dia = String(hoy.getDate()).padStart(2, '0');
        fecha.min = hoy.getFullYear() + '-' + mes + '-' + dia;
    }

    function actualizarResumen() {
        actualizarFechaMinima();

        nombre.setCustomValidity(nombre.value.trim() ? '' : 'Escribe tu nombre completo.');
        telefono.setCustomValidity(esTelefonoValido(telefono.value) ? '' : 'Escribe un teléfono válido.');

        const producto = paquetesPorId.get(paquete.value);
        const cantidad = personas.valueAsNumber;
        const aplicaPromocion = Boolean(producto?.descuento && producto.id === promocionSolicitada);
        const precioIndividual = producto ? precioPorPersona(producto, aplicaPromocion) : null;
        const total = producto ? precioIndividual * cantidad : null;
        const cantidadValida = Number.isSafeInteger(cantidad) && cantidad >= 1
            && (total === null || Number.isSafeInteger(total));
        personas.setCustomValidity(cantidadValida ? '' : 'Escribe un número entero de viajeros válido.');

        resumen.paquete.textContent = producto?.nombre ?? 'Por seleccionar';
        resumen.fecha.textContent = fecha.validity.valid
            ? formatoFecha.format(fecha.valueAsDate)
            : 'Por seleccionar';
        resumen.personas.textContent = cantidadValida ? String(cantidad) : '—';
        resumen.precio.textContent = producto ? formatoPrecio.format(precioIndividual) + ' MXN' : '—';
        resumen.promocion.hidden = !aplicaPromocion;
        resumen.promocion.querySelector('dd').textContent = aplicaPromocion ? '−' + producto.descuento + ' %' : '';
        const totalVisible = producto && cantidadValida ? formatoPrecio.format(total) + ' MXN' : '—';
        if (resumen.total.value !== totalVisible) {
            resumen.total.value = totalVisible;
        }

        const imagen = producto?.foto ?? fotoInicial;
        if (foto.getAttribute('src') !== imagen.archivo) {
            foto.src = imagen.archivo;
            foto.width = imagen.ancho;
            foto.height = imagen.alto;
        }

        if (formulario.classList.contains('was-validated')) {
            for (const campo of campos) {
                campo.setAttribute('aria-invalid', String(!campo.validity.valid));
            }
        }
    }

    formulario.addEventListener('input', () => {
        confirmacion.hidden = true;
        actualizarResumen();
    });
    fecha.addEventListener('focus', actualizarFechaMinima);

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        confirmacion.hidden = true;
        formulario.classList.add('was-validated');
        actualizarResumen();

        if (!formulario.checkValidity()) {
            campos.find((campo) => !campo.validity.valid).focus();
            return;
        }

        confirmacion.hidden = false;
        confirmacion.focus();
    });

    actualizarResumen();
    interfaz.hidden = false;
})();

// Contacto académico. Los datos solo se validan en el navegador.
(() => {
    const formulario = document.querySelector('#formulario-contacto');
    if (!formulario) {
        return;
    }

    const { nombre, correo, telefono, asunto, mensaje } = formulario.elements;
    const campos = [nombre, correo, telefono, asunto, mensaje];
    const camposDeTexto = [nombre, asunto, mensaje];
    const errorCorreo = formulario.querySelector('#contacto-correo-error');
    const errorTelefono = formulario.querySelector('#contacto-telefono-error');
    const confirmacion = document.querySelector('#contacto-confirmacion');

    function validarContacto() {
        for (const campo of camposDeTexto) {
            const error = document.getElementById(campo.getAttribute('aria-describedby'));
            campo.setCustomValidity(campo.value.trim() ? '' : error.textContent);
        }

        errorCorreo.textContent = correo.validity.valueMissing
            ? 'Escribe tu correo electrónico.'
            : 'Escribe un correo con un formato válido, como nombre@ejemplo.com.';

        const faltaTelefono = !telefono.value.trim();
        errorTelefono.textContent = faltaTelefono
            ? 'Escribe tu número de teléfono.'
            : 'Escribe un teléfono de 7 a 15 dígitos. Puedes incluir el prefijo internacional.';
        telefono.setCustomValidity(esTelefonoValido(telefono.value) ? '' : errorTelefono.textContent);

        for (const campo of campos) {
            campo.setAttribute('aria-invalid', String(!campo.validity.valid));
        }
    }

    formulario.addEventListener('input', () => {
        confirmacion.hidden = true;
        if (formulario.classList.contains('was-validated')) {
            validarContacto();
        }
    });

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        confirmacion.hidden = true;
        formulario.classList.add('was-validated');
        validarContacto();

        if (!formulario.checkValidity()) {
            campos.find((campo) => !campo.validity.valid).focus();
            return;
        }

        formulario.reset();
        formulario.classList.remove('was-validated');
        for (const campo of campos) {
            campo.removeAttribute('aria-invalid');
        }
        confirmacion.hidden = false;
        confirmacion.focus();
    });

    formulario.hidden = false;
})();

// Portada: el estado de reproducción permanece al usar flechas, indicadores o gestos.
(() => {
    const elemento = document.querySelector('#carrusel-portada');
    if (!elemento || !window.bootstrap?.Carousel) {
        return;
    }

    const carrusel = new bootstrap.Carousel(elemento, { interval: 6500, ride: false, pause: false });
    const controles = elemento.querySelector('[data-carrusel-controles]');
    const ubicacion = elemento.querySelector('[data-carrusel-ubicacion]');
    const boton = elemento.querySelector('[data-carrusel-reproduccion]');
    const icono = boton.querySelector('.bi');
    const texto = boton.querySelector('span');
    let reproduciendo = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function actualizarReproduccion() {
        if (reproduciendo) {
            carrusel.cycle();
        } else {
            carrusel.pause();
        }
        boton.setAttribute('aria-label', reproduciendo ? 'Pausar carrusel' : 'Reanudar carrusel');
        icono.classList.toggle('bi-pause-fill', reproduciendo);
        icono.classList.toggle('bi-play-fill', !reproduciendo);
        texto.textContent = reproduciendo ? 'Pausar' : 'Reanudar';
    }

    boton.addEventListener('click', () => {
        reproduciendo = !reproduciendo;
        actualizarReproduccion();
    });
    elemento.addEventListener('slid.bs.carousel', (evento) => {
        ubicacion.textContent = evento.relatedTarget.dataset.ubicacion;
    });
    actualizarReproduccion();
    controles.hidden = false;
})();

(() => {
    const seccion = document.querySelector('#promociones');
    if (!seccion) {
        return;
    }

    const plantilla = seccion.querySelector('#plantilla-promocion');
    const tarjetas = document.createDocumentFragment();
    for (const paquete of PAQUETES_TRAVELGO.filter((producto) => producto.descuento)) {
        const tarjeta = plantilla.content.cloneNode(true);
        const foto = tarjeta.querySelector('img');
        foto.src = paquete.foto.archivo;
        foto.alt = paquete.foto.alt;
        foto.width = paquete.foto.ancho;
        foto.height = paquete.foto.alto;
        tarjeta.querySelector('.card-title').textContent = paquete.nombre;
        tarjeta.querySelector('[data-promocion-descuento]').textContent = '−' + paquete.descuento + ' %';
        tarjeta.querySelector('[data-promocion-original]').textContent = formatoPrecio.format(paquete.precio);
        tarjeta.querySelector('[data-promocion-precio]').textContent = formatoPrecio.format(precioPorPersona(paquete, true));

        const enlace = tarjeta.querySelector('[data-promocion-enlace]');
        const parametros = new URLSearchParams({ paquete: paquete.nombre, promo: paquete.id });
        enlace.href = 'reservaciones.html?' + parametros.toString();
        enlace.setAttribute('aria-label', 'Reservar con promoción: ' + paquete.nombre);
        tarjetas.append(tarjeta);
    }

    seccion.querySelector('#lista-promociones').append(tarjetas);
    seccion.hidden = false;
})();
