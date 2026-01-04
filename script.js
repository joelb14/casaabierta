/*************************
 📌 VARIABLES GLOBALES
**************************/
let phLabels = [];
let phExpData = [];
let phTeoData = [];
let grafPH = null;

let datosPardeamiento = [];
let grafPardeamiento = null;

let grafComparativa = null;


/*************************
 📌 DISOCIACIÓN
**************************/
function mostrarDisociacion() {
  const datos = {
    vinagre: {
      eq: "CH₃COOH ⇌ H⁺ + CH₃COO⁻",
      exp: "El ácido acético se disocia parcialmente, liberando H⁺."
    },
    limon: {
      eq: "H₃C₆H₅O₇ ⇌ H⁺ + H₂C₆H₅O₇⁻",
      exp: "El ácido cítrico libera protones aumentando la acidez."
    },
    agua: {
      eq: "H₂O ⇌ H⁺ + OH⁻",
      exp: "El agua se autoioniza ligeramente."
    },
    bicarbonato: {
      eq: "HCO₃⁻ + H₂O ⇌ H₂CO₃ + OH⁻",
      exp: "El bicarbonato actúa como base débil."
    },
    detergente: {
      eq: "Base + H₂O ⇌ BH⁺ + OH⁻",
      exp: "Los detergentes generan OH⁻ haciendo el medio básico."
    }
  };

  const s = document.getElementById("sustancia").value;
  document.getElementById("disociacion").innerText = s ? datos[s].eq : "";
  document.getElementById("explicacionDisociacion").innerText = s ? datos[s].exp : "";
}


/*************************
 📌 TABLA pH EXPERIMENTAL vs TEÓRICO
**************************/
function agregarPH() {
  let m = document.getElementById("muestraPH").value;
  let exp = parseFloat(document.getElementById("phExp").value);
  let teo = parseFloat(document.getElementById("phTeo").value);
  let error = Math.abs((exp - teo) / teo) * 100;

  document.getElementById("tablaPH").innerHTML +=
    `<tr><td>${m}</td><td>${exp}</td><td>${teo}</td><td>${error.toFixed(2)}</td></tr>`;

  phLabels.push(m);
  phExpData.push(exp);
  phTeoData.push(teo);

  dibujarGrafPH();
}

function dibujarGrafPH() {
  if (grafPH) grafPH.destroy();

  grafPH = new Chart(document.getElementById("grafPH"), {
    type: "bar",
    data: {
      labels: phLabels,
      datasets: [
        { label: "pH experimental", data: phExpData, backgroundColor:"red"},
        { label: "pH teórico", data: phTeoData, backgroundColor:"green"}
      ]
    },
    options: {
      scales: { y: { min: 0, max: 14 } }
    }
  });
}


/*************************
 📌 PARDEAMIENTO REAL + GRÁFICA
**************************/
function agregarPardeamiento() {
  let a = document.getElementById("alimento").value;
  let c = document.getElementById("condicion").value;
  let t = parseInt(document.getElementById("tiempo").value);
  let g = parseInt(document.getElementById("pardeamiento").value);

  datosPardeamiento.push({ a, c, t, g });

  document.getElementById("tablaPardeamiento").innerHTML +=
    `<tr><td>${a}</td><td>${c}</td><td>${t}</td><td>${g}</td></tr>`;

  dibujarPardeamiento();
}

function dibujarPardeamiento() {
  if (grafPardeamiento) grafPardeamiento.destroy();

  let grupos = {};
  datosPardeamiento.forEach(d => {
    let key = d.a + " (" + d.c + ")";
    if (!grupos[key]) grupos[key] = [];
    grupos[key].push({ x: d.t, y: d.g });
  });

  let datasets = Object.keys(grupos).map(k => ({
    label: k,
    data: grupos[k],
    showLine: true,
    borderWidth: 2
  }));

  grafPardeamiento = new Chart(document.getElementById("grafPardeamiento"), {
    type: "scatter",
    data: { datasets },
    options: {
      scales: {
        x: { title: { display: true, text: "Tiempo (min)" } },
        y: { min: 0, max: 10, title: { display: true, text: "Grado de pardeamiento" } }
      }
    }
  });
}


/*************************
 📌 CÁLCULO pH CON % m/v + ICE
**************************/
function calcularPHmv() {

  const datos = {
    vinagre: { pm: 60, K: 1.8e-5, tipo: "acido", formula: "HA ⇌ H⁺ + A⁻" },
    limon: { pm: 192, K: 7.4e-4, tipo: "acido", formula: "H₃C₆H₅O₇ ⇌ H⁺ + H₂C₆H₅O₇⁻" },
    bicarbonato: { pm: 84, K: 2.3e-8, tipo: "base", formula: "B + H₂O ⇌ BH⁺ + OH⁻" },
    detergente: { pm: 100, K: 1e-5, tipo: "base", formula: "B + H₂O ⇌ BH⁺ + OH⁻" }
  };

  let s = document.getElementById("sustanciaCalc").value;
  let d = datos[s];

  let porc = parseFloat(document.getElementById("concentracion").value);
  let Kmanual = parseFloat(document.getElementById("Kmanual").value);

  if (isNaN(porc) || porc <= 0) {
    alert("Ingrese porcentaje válido");
    return;
  }

  let K = isNaN(Kmanual) ? d.K : Kmanual;

  // Conversión % m/v
  let gL = porc * 10;               
  let C = gL / d.pm;                

  // Ecuación cuadrática: x^2 + Kx – KC = 0
  let a = 1;
  let b = K;
  let c = -K * C;

  let x = (-b + Math.sqrt(b*b - 4*a*c)) / (2*a);

  let h, oh, ph, poh;

  if (d.tipo === "acido") {
    h = x;
    ph = -Math.log10(h);
    poh = 14 - ph;
    oh = Math.pow(10, -poh);
  } else {
    oh = x;
    poh = -Math.log10(oh);
    ph = 14 - poh;
    h = Math.pow(10, -ph);
  }

  document.getElementById("resultado").innerText =
    `pH = ${ph.toFixed(2)}     pOH = ${poh.toFixed(2)}`;

  // TABLA ICE
  document.getElementById("iceTable").innerHTML = `
  <tr><th></th><th>Inicial</th><th>Cambio</th><th>Equilibrio</th></tr>
  <tr>
    <td>${d.tipo==="acido" ? "[HA]" : "[B]"}</td>
    <td>${C.toFixed(3)}</td>
    <td>−x</td>
    <td>${(C-x).toFixed(3)}</td>
  </tr>
  <tr>
    <td>${d.tipo==="acido" ? "[H⁺]" : "[OH⁻]"}</td>
    <td>0</td>
    <td>+x</td>
    <td>${x.toExponential(2)}</td>
  </tr>
  <tr>
    <td>${d.tipo==="acido" ? "[A⁻]" : "[BH⁺]"}</td>
    <td>0</td>
    <td>+x</td>
    <td>${x.toExponential(2)}</td>
  </tr>`;

  // 🔥 PROCEDIMIENTO MATEMÁTICO EN TEXTO
  document.getElementById("procedimiento").innerText = `
Conversión del porcentaje:
${porc}% m/v  →  ${gL} g/L

Concentración molar:
C = g/L ÷ PM = ${gL} / ${d.pm} = ${C.toFixed(4)} mol/L

Ecuación de equilibrio:
${d.formula}

Planteamiento ICE:
Inicial:       ${C.toFixed(4)}      0      0
Cambio:        -x                  +x     +x
Equilibrio:   ${C.toFixed(4)}-x      x      x

Constante:
K = (x·x) / (C - x)

Ecuación cuadrática:
x² + Kx − KC = 0

Sustituyendo:
x² + (${K})x − (${K}·${C.toFixed(4)}) = 0

Solución:
x = ${x}

Resultado:
[H⁺] = ${h?.toExponential(3)}
[OH⁻] = ${oh?.toExponential(3)}
pH = ${ph.toFixed(2)}
pOH = ${poh.toFixed(2)}
`;
}



/*************************
 📌 MOLARIDAD DIRECTA
**************************/
function calcularConM() {

  let tipo = document.getElementById("sustanciaM").value;
  let M = parseFloat(document.getElementById("M").value);
  let K = parseFloat(document.getElementById("Kdirecta").value);

  if(isNaN(M) || isNaN(K)){
    alert("Ingrese valores válidos");
    return;
  }

  // Fórmula general
  // x² + Kx − KM = 0
  let x = (-K + Math.sqrt(K*K + 4*K*M)) / 2;

  let ph, poh;

  if(tipo === "acido"){
    ph = -Math.log10(x);
    poh = 14 - ph;
  } else {
    let pohTemp = -Math.log10(x);
    ph = 14 - pohTemp;
    poh = pohTemp;
  }

  document.getElementById("resultadoM").innerText =
    `pH = ${ph.toFixed(2)}     pOH = ${poh.toFixed(2)}`;

  document.getElementById("pasosM").innerText = `
Datos ingresados:
M = ${M} mol/L
K = ${K}

Ecuación de equilibrio:
${tipo==="acido" ? "HA ⇌ H⁺ + A⁻" : "B + H₂O ⇌ BH⁺ + OH⁻"}

Tabla ICE:
Inicial:     ${M}     0     0
Cambio:      -x     +x    +x
Equilibrio:  ${M}-x    x     x

Constante:
K = (x²) / (M - x)

Forma cuadrática:
x² + Kx − KM = 0

Resolviendo:
x = ${x}

${tipo==="acido" ? "[H⁺]" : "[OH⁻]"} = ${x}
pH = ${ph.toFixed(2)}
pOH = ${poh.toFixed(2)}
`;
}



/*************************
 🎮 SIMULADOR INTERACTIVO
**************************/
let simMuestra = null;
let simCondicion = null;
let simMin = 0;
let simGrado = 0;
let simActivo = false;

let historial = [];
let corridaActual = [];

const simVelocidad = {
  acido:0.15,
  neutro:0.4,
  basico:0.8
};

function setSample(tipo){
  simMuestra = tipo;
  simMin = 0;
  simGrado = 0;
  simActivo = false;
  corridaActual = [];

  document.getElementById("simMuestra").innerText = tipo;
  document.getElementById("simCondicion").innerText = "—";
  document.getElementById("simTiempo").innerText = 0;
  document.getElementById("simGrado").innerText = 0;

  document.getElementById("simCircle").style.filter = "brightness(100%)";
  document.getElementById("tablaSim").innerHTML = "";
}

function setCondicion(c){
  if(!simMuestra){
    alert("Seleccione primero la muestra");
    return;
  }

  simCondicion = c;
  simActivo = true;

  document.getElementById("simCondicion").innerText =
    c==="acido" ? "Ácido" :
    c==="neutro" ? "Neutro" : "Básico";
}


// 🔄 REINICIAR + GUARDAR DATOS
function reiniciarSimulacion(){

  if(simMuestra && simCondicion){
    historial.push({
      muestra: simMuestra,
      condicion: simCondicion,
      tiempo: simMin,
      grado: simGrado.toFixed(1),
      datos: [...corridaActual]
    });

    actualizarHistorial();
    actualizarGraficaComparativa();
  }

  simMin = 0;
  simGrado = 0;
  simActivo = false;
  corridaActual = [];

  document.getElementById("simTiempo").innerText = 0;
  document.getElementById("simGrado").innerText = 0;
  document.getElementById("tablaSim").innerHTML = "";
  document.getElementById("simCircle").style.filter = "brightness(100%)";
}


// 🧾 TABLA HISTORIAL
function actualizarHistorial(){
  let t = document.getElementById("historialSim");
  t.innerHTML = "";

  historial.forEach(h=>{
    let fila = document.createElement("tr");
    fila.innerHTML =
      `<td>${h.muestra}</td>
       <td>${h.condicion}</td>
       <td>${h.tiempo}</td>
       <td>${h.grado}</td>`;
    t.appendChild(fila);
  });
}


// ⏱️ SIMULACIÓN
setInterval(()=>{

  if(!simActivo) return;

  if(simMin >= 180){
    simActivo = false;
    return;
  }

  simMin += 30;
  simGrado += simVelocidad[simCondicion];

  if(simGrado > 10) simGrado = 10;

  document.getElementById("simTiempo").innerText = simMin;
  document.getElementById("simGrado").innerText = simGrado.toFixed(1);

  document.getElementById("simCircle")
    .style.filter = `brightness(${100 - simGrado*8}%)`;

  let fila = document.createElement("tr");
  fila.innerHTML =
    `<td>${simMin}</td><td>${simGrado.toFixed(1)}</td>`;
  document.getElementById("tablaSim").appendChild(fila);

  corridaActual.push({t:simMin,g:simGrado});

},1000);


/*************************
 📈 GRÁFICA COMPARATIVA
**************************/
function actualizarGraficaComparativa(){

  let ctx = document.getElementById("grafComparativa").getContext("2d");

  let colores = {
    acido: "red",
    neutro: "orange",
    basico: "green"
  };

  let datasets = [];

  historial.forEach(h => {
    datasets.push({
      label: `${h.muestra} - ${h.condicion}`,
      borderColor: colores[h.condicion],
      fill:false,
      data: h.datos.map(d=>({x:d.t, y:d.g}))
    });
  });

  if(grafComparativa) grafComparativa.destroy();

  grafComparativa = new Chart(ctx,{
    type:"line",
    data:{ datasets },
    options:{
      scales:{
        x:{type:"linear", title:{display:true,text:"Tiempo (min)" }},
        y:{min:0, max:10, title:{display:true,text:"Pardeamiento (0–10)"}}
      }
    }
  });
}
