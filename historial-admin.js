import {
    collection,
    getDocs,
    query,
    orderBy,
    where
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const tbody = document.getElementById("listaRondas");
const combo = document.getElementById("filtroOficial");

const btnBuscar = document.getElementById("btnBuscar");
const btnLimpiar = document.getElementById("btnLimpiar");

const totalOficiales = document.getElementById("totalOficiales");
const totalRondas = document.getElementById("totalRondas");
const totalPuntos = document.getElementById("totalPuntos");
const totalIncidencias = document.getElementById("totalIncidencias");

async function cargarResumen() {

    totalOficiales.innerHTML =
        (await getDocs(collection(db, "oficiales"))).size;

    totalRondas.innerHTML =
        (await getDocs(collection(db, "rondas"))).size;

    totalPuntos.innerHTML =
        (await getDocs(collection(db, "puntos"))).size;

    totalIncidencias.innerHTML =
        (await getDocs(collection(db, "incidencias"))).size;

}

async function cargarOficiales() {

    combo.innerHTML = `<option value="">Todos</option>`;

    const consulta = await getDocs(collection(db, "oficiales"));

    consulta.forEach((documento) => {

        const oficial = documento.data();

        combo.innerHTML += `
            <option value="${oficial.codigo}">
                ${oficial.codigo} - ${oficial.nombre}
            </option>
        `;

    });

}

async function cargarHistorial() {

    tbody.innerHTML = "";

    let consulta;

    if (combo.value == "") {

        consulta = query(
            collection(db, "rondas"),
            orderBy("fechaHora", "desc")
        );

    } else {

        consulta = query(
            collection(db, "rondas"),
            where("oficial", "==", combo.value),
            orderBy("fechaHora", "desc")
        );

    }

    const resultados = await getDocs(consulta);

    resultados.forEach((documento) => {

        const ronda = documento.data();

        let fecha = "";

        if (ronda.fechaHora) {

            const d = ronda.fechaHora.toDate();

            fecha =
                d.toLocaleDateString() +
                " " +
                d.toLocaleTimeString();

        }

        let botonMapa = "-";

        if (ronda.latitud && ronda.longitud) {

            botonMapa = `
                <button
                    class="btn btn-sm btn-primary"
                    onclick="window.open(
                    'https://www.google.com/maps?q=${ronda.latitud},${ronda.longitud}',
                    '_blank')">

                    📍 Ver mapa

                </button>
            `;

        }

        tbody.innerHTML += `
        <tr>

            <td>${fecha}</td>

            <td>${ronda.nombreOficial}</td>

            <td>${ronda.nombrePunto}</td>

            <td class="text-center">

                ${botonMapa}

            </td>

        </tr>
        `;

    });

}

btnBuscar.addEventListener("click", () => {

    cargarHistorial();

});

btnLimpiar.addEventListener("click", () => {

    combo.value = "";

    document.getElementById("fechaDesde").value = "";

    document.getElementById("fechaHasta").value = "";

    cargarHistorial();

});

cargarResumen();

cargarOficiales();

cargarHistorial();