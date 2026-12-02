/* Generado por build-data.mjs desde content/*.json. No editar a mano: edita los JSON y vuelve a generar. */
window.MAREA = {
 "marca": {
  "nombre": "Pacífico",
  "nombreCompleto": "Festival Pacífico",
  "logoAlt": "Festival Pacífico · Música y mar",
  "logoLeyenda": "Música y mar · Costa & ritmo",
  "lema": "Reggae y salsa frente al mar",
  "edicion": "2027",
  "fechasCorto": "13—15 AGO 2027",
  "fechasLargo": "Del viernes 13 al domingo 15 de agosto de 2027",
  "apertura": "2027-08-13T16:00:00-05:00",
  "fin": "2027-08-16T01:00:00-05:00",
  "zonaHoraria": "hora de Panamá (UTC−5)",
  "lugar": "Costa del Pacífico, Panamá · lugar por confirmar",
  "direccion": "Por confirmar",
  "telefono": "Por confirmar",
  "correo": "Por confirmar",
  "moneda": "B/.",
  "whatsappDemo": "50700000000",
  "whatsappDemoLegible": "+507 0000-0000",
  "avisoDemo": "Sitio de demostración: festival, artistas, fechas, precios y datos de contacto son ficticios.",
  "avisoArtistas": "Artistas ficticios · demostración"
 },
 "ui": {
  "_nota": "Rótulos de la interfaz por zona. Variables siempre disponibles: {marca} {marcaCompleta} {lema} {aviso} {ficticios} {numero} {moneda} {fechas} {lugar}. Plurales: { \"cero\"?, \"uno\", \"otros\" } con la variable n.",
  "meta": {
   "titulo": "{marcaCompleta} · Reggae y salsa frente al mar",
   "descripcion": "{marcaCompleta}: festival ficticio de reggae y salsa frente al mar, del 13 al 15 de agosto de 2027. {aviso}",
   "pagina": "{pagina} · {marcaCompleta}"
  },
  "saltar": "Saltar al contenido",
  "noscript": "{marcaCompleta} necesita JavaScript para mostrar el programa y las entradas. {aviso}",
  "sintonia": {
   "_nota": "Entrada «Sintonía» (M118). Frecuencias y emisoras ficticias. Cada emisora muestra la foto y el nombre del artista con ese id (artistas.json). La separación entre frecuencias decide el ritmo: la banda frena, así que las últimas emisoras van más juntas en MHz pero no en tiempo.",
   "saltar": "Saltar",
   "saltarAria": "Saltar la entrada y ver la portada",
   "lectura": "{freq} MHz",
   "aviso": "Dial de demostración",
   "emisoras": [
    {
     "freq": 89.1,
     "id": "iris-calma"
    },
    {
     "freq": 92.3,
     "id": "metales-de-altamar"
    },
    {
     "freq": 96.2,
     "id": "congas-del-muelle"
    },
    {
     "freq": 99.4,
     "id": "selecta-faro"
    },
    {
     "freq": 100.9,
     "id": "saxo-marea"
    }
   ],
   "final": {
    "freq": 101.7,
    "nombre": "{marca}",
    "foto": "escenario-noche"
   }
  },
  "cabecera": {
   "inicioAria": "{marcaCompleta}, inicio",
   "menuAria": "Principal",
   "menu": "Menú",
   "agenda": "Agenda",
   "agendaAria": {
    "cero": "Mi agenda, vacía",
    "uno": "Mi agenda, 1 set guardado",
    "otros": "Mi agenda, {n} sets guardados"
   },
   "entradas": "Entradas"
  },
  "nav": {
   "inicio": "Inicio",
   "lineup": "Line-up",
   "programa": "Programa",
   "agenda": "Mi agenda",
   "entradas": "Entradas",
   "recinto": "Recinto",
   "info": "Info"
  },
  "pie": {
   "aviso": "{aviso}",
   "lema": "{lema}",
   "fechas": "{fechas} · {lugar}",
   "navAria": "Pie de página",
   "contacto": "Contacto: por confirmar",
   "sinMusica": "Sin audio: las barras de ecualizador son solo un adorno."
  },
  "comun": {
   "ficticios": "{ficticios}",
   "verTodo": "Ver todo el line-up",
   "verPrograma": "Ver el programa",
   "verEntradas": "Ver entradas",
   "verRecinto": "Ver el plano del recinto",
   "volverInicio": "Volver al inicio",
   "cabeza": "Cabeza de cartel",
   "horario": "{dia} · {inicio}–{fin}",
   "enEscenario": "{escenario}",
   "precio": "{moneda} {precio}"
  },
  "agenda": {
   "anadir": "Añadir a mi agenda",
   "quitar": "Quitar de mi agenda",
   "corazonAnadir": "Añadir {nombre} a mi agenda",
   "corazonQuitar": "Quitar {nombre} de mi agenda",
   "anadido": "{nombre} está en tu agenda.",
   "quitado": "{nombre} salió de tu agenda.",
   "copiar": "Copiar mi agenda",
   "copiado": "Copiada ✓",
   "copiaOk": "Agenda copiada al portapapeles.",
   "copiaError": "No se pudo copiar: selecciona el texto y cópialo a mano.",
   "textoTitulo": "Mi agenda en el {marcaCompleta} 2027",
   "textoLinea": "{dia} {inicio}–{fin} · {nombre} ({escenario})",
   "textoCruce": "  ⚠ se cruza con {otro}",
   "cruce": "Se cruza con {otro} ({escenario}, {inicio}–{fin}).",
   "crucesResumen": {
    "cero": "Ningún cruce de horarios.",
    "uno": "1 cruce de horarios: decide a cuál vas.",
    "otros": "{n} cruces de horarios: decide a cuál vas."
   },
   "contador": {
    "cero": "Sin sets guardados",
    "uno": "1 set guardado",
    "otros": "{n} sets guardados"
   },
   "previa": "Así queda el texto que se copia",
   "vaciar": "Vaciar agenda"
  },
  "lineup": {
   "filtrosAria": "Filtrar artistas",
   "dia": "Día",
   "genero": "Género",
   "escenario": "Escenario",
   "todos": "Todos",
   "todas": "Todos",
   "contador": {
    "cero": "Ningún artista con esos filtros",
    "uno": "1 artista",
    "otros": "{n} artistas"
   },
   "limpiar": "Quitar filtros",
   "vacio": "Nadie toca con esa combinación. Prueba con otro día o quita los filtros.",
   "verFicha": "Ver la ficha de {nombre}",
   "generos": {
    "reggae": "Reggae",
    "salsa": "Salsa",
    "fusion": "Fusión y más"
   }
  },
  "artista": {
   "volver": "Todo el line-up",
   "cuando": "Cuándo",
   "donde": "Dónde",
   "genero": "Género",
   "anterior": "Antes ese día",
   "siguiente": "Después ese día",
   "navAria": "Otros artistas del mismo día",
   "eqAria": "Barras de ecualizador decorativas, sin sonido",
   "noExiste": "Ese artista no está en el cartel."
  },
  "programa": {
   "tabsAria": "Días del festival",
   "rejillaAria": "Horario del {dia} por escenario",
   "escenario": "Escenario",
   "hora": "Hora",
   "nada": "Sin actuaciones en este escenario ese día."
  },
  "entradas": {
   "anadir": "Añadir",
   "anadida": "Añadida ✓",
   "menos": "Quitar uno de {nombre}",
   "mas": "Añadir uno de {nombre}",
   "cantidadAria": "Cantidad de {nombre}",
   "maximo": "Máximo {n} por tipo.",
   "enPedido": {
    "cero": "",
    "uno": "1 en tu pedido",
    "otros": "{n} en tu pedido"
   },
   "verPedido": "Mi pedido",
   "verPedidoAria": {
    "cero": "Mi pedido, vacío",
    "uno": "Mi pedido, 1 entrada",
    "otros": "Mi pedido, {n} entradas"
   },
   "porPersona": "por persona",
   "talon": "Talón",
   "avisoAnadida": "{nombre} añadido a tu pedido. Total: {total}.",
   "avisoMax": "Ya tienes el máximo de {n} {nombre}."
  },
  "panel": {
   "ceja": "Demostración · no se paga ni se envía nada",
   "titulo": "Mi pedido",
   "cerrar": "Cerrar",
   "listaAria": "Entradas en tu pedido",
   "vacio": "Tu pedido está vacío. Elige un pase y aquí se arma el mensaje.",
   "vacioCta": "Ver los pases",
   "linea": "{cantidad} × {nombre}",
   "total": "Total estimado",
   "totalNota": "precios de demostración",
   "quitar": "Quitar {nombre}",
   "vaciar": "Vaciar pedido",
   "nombre": "Tu nombre (opcional)",
   "previa": "Así quedaría tu mensaje",
   "copiar": "Copiar mensaje",
   "copiado": "Copiado ✓",
   "copiaOk": "Mensaje copiado al portapapeles.",
   "copiaError": "No se pudo copiar: selecciona el texto y cópialo a mano.",
   "whatsapp": "WhatsApp (demo)",
   "demo": "El número {numero} es ficticio: el enlace abre WhatsApp con tu mensaje, pero no le llega a nadie.",
   "msgSaludo": "Hola, quiero estas entradas para el {marcaCompleta} 2027 (pedido de demostración):",
   "msgLinea": "{i}. {cantidad} × {nombre} — {subtotal}",
   "msgTotal": "Total estimado: {total}",
   "msgNombre": "A nombre de: {nombre}"
  },
  "recinto": {
   "planoAria": "Plano ilustrado del recinto con {n} puntos. Usa Tab para recorrerlos.",
   "cerrar": "Cerrar",
   "puntoAria": "{nombre}: ver detalles",
   "tipos": {
    "escenario": "Escenario",
    "zona": "Zona",
    "servicio": "Servicio"
   },
   "leyenda": "Leyenda",
   "mar": "Océano Pacífico",
   "playa": "Playa",
   "via": "Vía de acceso (por confirmar)"
  },
  "info": {
   "preguntas": "Preguntas frecuentes",
   "normas": "Normas",
   "accesibilidad": "Accesibilidad",
   "contacto": "Contacto",
   "demo": "De demostración"
  },
  "cuenta": {
   "antes": "Faltan",
   "dias": {
    "uno": "día",
    "otros": "días"
   },
   "horas": {
    "uno": "hora",
    "otros": "horas"
   },
   "min": {
    "uno": "min",
    "otros": "min"
   },
   "seg": {
    "uno": "seg",
    "otros": "seg"
   },
   "accesible": "Faltan {d} días, {h} horas y {m} minutos para abrir puertas.",
   "pie": "para abrir puertas · viernes 13, 16:00 (hora de Panamá)",
   "enCurso": "El festival ya empezó",
   "enCursoPie": "Hasta el domingo 15 por la noche. Mira quién toca ahora en el programa.",
   "terminado": "El festival terminó",
   "terminadoPie": "Gracias por venir a la orilla. Esta edición era de demostración."
  },
  "noEncontrada": {
   "titulo": "Esta página no está en el cartel",
   "texto": "La dirección no existe o cambió. Vuelve al inicio o busca en el line-up.",
   "cta": "Volver al inicio"
  }
 },
 "textos": {
  "_nota": "Textos de cada página. Las mismas variables que interfaz.json: {marca} {marcaCompleta} {lema} {aviso} {ficticios} {numero} {moneda} {fechas} {lugar}.",
  "inicio": {
   "titulo": "Inicio",
   "cartel": {
    "foto": "escenario-noche",
    "alt": "Escenario frente al mar de noche, con haces de luz magenta y azul sobre la arena",
    "ceja": "Festival frente al mar · 2027",
    "fechas": "13—15 AGO",
    "dias": [
     {
      "dia": "vie",
      "texto": "VIE · REGGAE"
     },
     {
      "dia": "sab",
      "texto": "SÁB · SALSA"
     },
     {
      "dia": "dom",
      "texto": "DOM · FUSIÓN"
     }
    ],
    "lugar": "Costa del Pacífico, Panamá",
    "lugarNota": "lugar por confirmar",
    "lema": "Reggae y salsa frente al mar",
    "cta": "Comprar entradas",
    "cta2": "Ver el line-up"
   },
   "marquesinaAria": "Artistas del cartel",
   "manifiesto": {
    "ceja": "Por qué Pacífico",
    "texto": "Tres días con la arena todavía tibia. El viernes manda el contratiempo, el sábado mandan las trompetas y el domingo todo se mezcla. Los tres escenarios miran al mar: tú decides a cuál llegas primero y en cuál te quedas hasta que apaguen las luces."
   },
   "cabezas": {
    "ceja": "Cabezas de cartel",
    "titulo": "Una por noche, frente al mar"
   },
   "dias": {
    "ceja": "Programa",
    "titulo": "Tres días, tres pulsos"
   },
   "entradas": {
    "ceja": "Entradas",
    "titulo": "Elige tu pase",
    "nota": "Precios de demostración en balboas. No se cobra nada en este sitio."
   },
   "recinto": {
    "ceja": "El recinto",
    "titulo": "Arena, sombra y un camping con vista al mar",
    "texto": "Tres escenarios a pocos pasos entre sí, una hilera de quioscos de comida y una zona de tiendas sobre la hierba. El plano marca dónde queda cada cosa.",
    "foto": "recinto-playa",
    "alt": "Playa al atardecer con palmeras a la izquierda, huellas en la arena y una bandera de colores"
   }
  },
  "lineup": {
   "titulo": "Line-up",
   "h1": "Line-up",
   "intro": "Diecisiete nombres en tres días. Toca el corazón para guardar un set en tu agenda; toca el nombre para ver su ficha."
  },
  "programa": {
   "titulo": "Programa",
   "h1": "Programa",
   "intro": "Cada bloque mide lo que dura el set. Hay cruces entre escenarios: guarda en tu agenda lo que no te quieres perder y te avisamos si dos se pisan."
  },
  "agenda": {
   "titulo": "Mi agenda",
   "h1": "Mi agenda",
   "intro": "Tus sets guardados, en orden de hora. Se guardan solo en este navegador.",
   "vacioTitulo": "Tu agenda está vacía",
   "vacioTexto": "Toca el corazón de un artista en el line-up o en el programa y aparecerá aquí, ordenado por hora.",
   "vacioCta": "Ir al line-up",
   "vacioFoto": "publico-espaldas",
   "vacioAlt": "Público de espaldas con los brazos en alto frente a un escenario iluminado de noche"
  },
  "entradas": {
   "titulo": "Entradas",
   "h1": "Entradas",
   "intro": "Elige tus pases y la cantidad. Tu pedido se arma en «Mi pedido» como un mensaje de WhatsApp de demostración: aquí no se paga nada.",
   "campingTitulo": "Complemento",
   "foto": "publico-espaldas",
   "fotoAlt": "Público de espaldas con los brazos en alto frente a un escenario iluminado de noche",
   "notas": [
    "Máximo 10 entradas por tipo.",
    "Precios de demostración en balboas (B/.).",
    "La venta real, sus condiciones y devoluciones están por confirmar."
   ]
  },
  "recinto": {
   "titulo": "Recinto",
   "h1": "Recinto",
   "intro": "Un plano dibujado para ubicarte: toca, pasa el ratón o recorre con Tab cada punto. La distribución real está por confirmar.",
   "campingTitulo": "Dormir junto al mar",
   "campingTexto": "La zona de camping está sobre la hierba, a pocos pasos de la arena y con agua y baños cerca. Se reserva con el complemento de camping, por persona.",
   "campingCta": "Añadir camping",
   "llegarTitulo": "Cómo llegar",
   "llegar": [
    "Costa del Pacífico, Panamá. Lugar exacto por confirmar.",
    "Transporte desde la ciudad: por confirmar.",
    "Estacionamiento: por confirmar."
   ]
  },
  "info": {
   "titulo": "Info",
   "h1": "Info",
   "intro": "Lo práctico antes de llegar. Todo lo marcado «de demostración» es un ejemplo; lo factual está por confirmar.",
   "contacto": [
    "Correo: por confirmar",
    "Teléfono: por confirmar",
    "Dirección: por confirmar"
   ]
  }
 },
 "artistas": [
  {
   "id": "lauro-bruma",
   "nombre": "Lauro Bruma",
   "genero": "reggae acústico",
   "dia": "vie",
   "escenario": "mayor",
   "inicio": "17:00",
   "fin": "18:00",
   "foto": "artista-reggae-cantautor",
   "posicion": "42% 22%",
   "cabeza": false,
   "descripcion": "Reggae acústico de guitarra y voz, con letras sobre la marea baja y los puertos pequeños. Abre el Escenario Mayor cuando todavía hay luz.",
   "alt": "Hombre con camisa oscura y guitarra acústica en un escenario con luz azul y humo",
   "familia": "reggae"
  },
  {
   "id": "iris-calma",
   "nombre": "Iris Calma",
   "genero": "reggae",
   "dia": "vie",
   "escenario": "mayor",
   "inicio": "19:00",
   "fin": "20:15",
   "foto": "artista-reggae-cantante",
   "posicion": "45% 26%",
   "cabeza": false,
   "descripcion": "Voz grave sobre un riddim lento de bajo y órgano. Canciones para escuchar de pie, mirando el agua.",
   "alt": "Mujer con el pelo recogido canta con un micrófono antiguo bajo luz azul",
   "familia": "reggae"
  },
  {
   "id": "marejada-sur",
   "nombre": "Marejada Sur",
   "genero": "reggae",
   "dia": "vie",
   "escenario": "mayor",
   "inicio": "21:30",
   "fin": "23:00",
   "foto": "artista-reggae-banda",
   "posicion": "50% 40%",
   "cabeza": true,
   "descripcion": "Banda completa de reggae con el bajo al frente, la guitarra en contratiempo y coros de todo el grupo. Cierra el viernes en el Escenario Mayor.",
   "alt": "Cinco músicos posan sonrientes en un escenario de noche, con bajo, guitarra, batería y teclado",
   "familia": "reggae"
  },
  {
   "id": "guitarra-seca",
   "nombre": "Guitarra Seca",
   "genero": "reggae",
   "dia": "vie",
   "escenario": "sombra",
   "inicio": "16:30",
   "fin": "17:30",
   "foto": "artista-guitarra",
   "posicion": "40% 40%",
   "cabeza": false,
   "descripcion": "Una guitarra eléctrica limpia, sin pedales de más, marcando el contratiempo bajo el árbol del Escenario Sombra.",
   "alt": "Guitarra eléctrica apoyada en su soporte sobre un escenario con luz azul",
   "familia": "reggae"
  },
  {
   "id": "voz-de-cabina",
   "nombre": "Voz de Cabina",
   "genero": "reggae",
   "dia": "vie",
   "escenario": "sombra",
   "inicio": "18:30",
   "fin": "19:30",
   "foto": "artista-microfono",
   "posicion": "50% 35%",
   "cabeza": false,
   "descripcion": "Un micrófono y bases grabadas: toasting en español sobre ritmos de reggae de raíz.",
   "alt": "Micrófono antiguo en su pie, iluminado por un foco desde arriba",
   "familia": "reggae"
  },
  {
   "id": "sound-system-costa-norte",
   "nombre": "Sound System Costa Norte",
   "genero": "reggae",
   "dia": "vie",
   "escenario": "soundsystem",
   "inicio": "20:00",
   "fin": "22:00",
   "foto": "artista-soundsystem",
   "posicion": "50% 50%",
   "cabeza": false,
   "descripcion": "Colectivo de selectores con su propia torre de bocinas en la playa. Bajos que se sienten en la arena.",
   "alt": "Torre de bocinas apiladas sobre la arena de una playa al atardecer",
   "familia": "reggae"
  },
  {
   "id": "selecta-faro",
   "nombre": "Selecta Faro",
   "genero": "selecta de vinilos (reggae y salsa)",
   "dia": "vie",
   "escenario": "soundsystem",
   "inicio": "23:30",
   "fin": "01:00",
   "foto": "artista-tornamesa",
   "posicion": "45% 60%",
   "cabeza": false,
   "descripcion": "Vinilos de reggae y salsa mezclados a dos tornamesas para la última hora del viernes.",
   "alt": "Dos tornamesas y una mezcladora en una cabina con humo naranja",
   "familia": "fusion"
  },
  {
   "id": "congas-del-muelle",
   "nombre": "Congas del Muelle",
   "genero": "salsa",
   "dia": "sab",
   "escenario": "mayor",
   "inicio": "17:00",
   "fin": "18:00",
   "foto": "artista-percusion",
   "posicion": "45% 60%",
   "cabeza": false,
   "descripcion": "Percusión afrocaribeña a dos congas y coro para abrir la noche de salsa.",
   "alt": "Par de congas en su soporte en un escenario al anochecer",
   "familia": "salsa"
  },
  {
   "id": "amparo-clave",
   "nombre": "Amparo Clave",
   "genero": "salsa",
   "dia": "sab",
   "escenario": "mayor",
   "inicio": "19:00",
   "fin": "20:15",
   "foto": "artista-salsa-pianista",
   "posicion": "45% 32%",
   "cabeza": false,
   "descripcion": "Piano montuno y voz: salsa de salón con arreglos para bailar en pareja.",
   "alt": "Mujer de pelo blanco sonríe mientras toca un teclado en un escenario de noche",
   "familia": "salsa"
  },
  {
   "id": "metales-de-altamar",
   "nombre": "Metales de Altamar",
   "genero": "salsa",
   "dia": "sab",
   "escenario": "mayor",
   "inicio": "21:00",
   "fin": "22:15",
   "foto": "artista-salsa-metales",
   "posicion": "40% 36%",
   "cabeza": false,
   "descripcion": "Una sección de trompetas en bloque y una base rítmica que no frena. Salsa dura para bailar.",
   "alt": "Sección de trompetistas tocando en un escenario con luz azul",
   "familia": "salsa"
  },
  {
   "id": "dalia-candela",
   "nombre": "Dalia Candela",
   "genero": "salsa",
   "dia": "sab",
   "escenario": "mayor",
   "inicio": "22:45",
   "fin": "00:15",
   "foto": "artista-salsa-cantante",
   "posicion": "58% 24%",
   "cabeza": true,
   "descripcion": "Salsa con orquesta completa y una voz que llena el escenario. Cierra el sábado en el Escenario Mayor.",
   "alt": "Mujer con vestido rojo y naranja canta con el brazo en alto en un escenario de noche",
   "familia": "salsa"
  },
  {
   "id": "nito-parche",
   "nombre": "Ñito Parche",
   "genero": "salsa",
   "dia": "sab",
   "escenario": "sombra",
   "inicio": "17:30",
   "fin": "18:45",
   "foto": "artista-salsa-timbalero",
   "posicion": "45% 24%",
   "cabeza": false,
   "descripcion": "Timbales, cencerro y sonero al frente: descargas de salsa bajo el árbol.",
   "alt": "Hombre de pelo canoso toca timbales y cencerros con baquetas",
   "familia": "salsa"
  },
  {
   "id": "saxo-marea",
   "nombre": "Saxo Marea",
   "genero": "jazz latino",
   "dia": "sab",
   "escenario": "sombra",
   "inicio": "19:30",
   "fin": "20:45",
   "foto": "artista-saxofon",
   "posicion": "60% 45%",
   "cabeza": false,
   "descripcion": "Saxofón tenor con piano y contrabajo: jazz latino sin prisa en el Escenario Sombra.",
   "alt": "Saxofón dorado en su soporte sobre un escenario de noche",
   "familia": "fusion"
  },
  {
   "id": "bateria-tormenta",
   "nombre": "Batería Tormenta",
   "genero": "fusión",
   "dia": "dom",
   "escenario": "mayor",
   "inicio": "17:30",
   "fin": "18:45",
   "foto": "artista-bateria",
   "posicion": "50% 55%",
   "cabeza": false,
   "descripcion": "La batería al centro y ritmos que van del reggae a la cumbia y vuelven. Abre el domingo.",
   "alt": "Batería con platillos en un escenario de noche",
   "familia": "fusion"
  },
  {
   "id": "los-bajos-de-la-isla",
   "nombre": "Los Bajos de la Isla",
   "genero": "fusión",
   "dia": "dom",
   "escenario": "mayor",
   "inicio": "19:30",
   "fin": "20:45",
   "foto": "artista-bajo",
   "posicion": "55% 60%",
   "cabeza": false,
   "descripcion": "Dos bajos eléctricos, percusión y voces: fusión caribeña con el grave como protagonista.",
   "alt": "Mástil de un bajo eléctrico en primer plano sobre un escenario",
   "familia": "fusion"
  },
  {
   "id": "trio-orilla",
   "nombre": "Trío Orilla",
   "genero": "fusión",
   "dia": "dom",
   "escenario": "mayor",
   "inicio": "21:30",
   "fin": "23:00",
   "foto": "artista-fusion-trio",
   "posicion": "48% 42%",
   "cabeza": true,
   "descripcion": "Bajo, guitarra y congas: reggae, salsa y son en un mismo set, tocado en círculo. Cierran el festival.",
   "alt": "Tres músicos con bajo, guitarra y congas tocan sobre una tarima de madera frente al mar al atardecer",
   "familia": "fusion"
  },
  {
   "id": "dub-del-faro",
   "nombre": "Dub del Faro",
   "genero": "dub",
   "dia": "dom",
   "escenario": "soundsystem",
   "inicio": "20:00",
   "fin": "22:00",
   "foto": "artista-sintetizador",
   "posicion": "55% 50%",
   "cabeza": false,
   "descripcion": "Dub en vivo con sintetizador, ecos y reverberación largos sobre la torre del Sound System.",
   "alt": "Sintetizador con perillas y teclado en un escenario con humo",
   "familia": "reggae"
  }
 ],
 "programa": {
  "horario": {
   "desde": "16:00",
   "hasta": "01:00"
  },
  "dias": [
   {
    "id": "vie",
    "nombre": "Viernes 13",
    "corto": "Vie",
    "largo": "Viernes 13 de agosto",
    "fecha": "2027-08-13",
    "tema": "Reggae",
    "frase": "Puertas a las 16:00. Guitarras al atardecer, banda completa con la noche y la torre de bocinas en la arena.",
    "foto": "escenario-atardecer",
    "alt": "Escenario grande frente al mar al atardecer, con focos encendidos sobre la arena"
   },
   {
    "id": "sab",
    "nombre": "Sábado 14",
    "corto": "Sáb",
    "largo": "Sábado 14 de agosto",
    "fecha": "2027-08-14",
    "tema": "Salsa",
    "frase": "Congas para abrir, trompetas en bloque y una orquesta completa para cerrar pasada la medianoche.",
    "foto": "escenario-noche",
    "alt": "El mismo escenario de noche, con haces de luz magenta y azul"
   },
   {
    "id": "dom",
    "nombre": "Domingo 15",
    "corto": "Dom",
    "largo": "Domingo 15 de agosto",
    "fecha": "2027-08-15",
    "tema": "Fusión y cierre",
    "frase": "Batería, dos bajos y un trío frente al mar. El dub sigue en la playa mientras cierra el Mayor.",
    "foto": "publico-espaldas",
    "alt": "Público de espaldas con los brazos en alto frente a un escenario iluminado de noche"
   }
  ],
  "escenarios": [
   {
    "id": "mayor",
    "nombre": "Escenario Mayor",
    "corto": "Mayor",
    "lugar": "frente al mar",
    "foto": "escenario-atardecer",
    "texto": "El escenario grande, de cara al Pacífico. Aquí tocan las cabezas de cartel cada noche."
   },
   {
    "id": "sombra",
    "nombre": "Escenario Sombra",
    "corto": "Sombra",
    "lugar": "bajo el árbol",
    "foto": "recinto-escenario-sombra",
    "texto": "Una tarima con farolillos bajo un árbol grande: sets cortos y cercanos."
   },
   {
    "id": "soundsystem",
    "nombre": "Sound System",
    "corto": "Sound System",
    "lugar": "en la playa",
    "foto": "artista-soundsystem",
    "texto": "Una torre de bocinas en la arena, selectores y dub hasta tarde."
   }
  ]
 },
 "entradas": {
  "max": 10,
  "pases": [
   {
    "id": "dia",
    "nombre": "Pase 1 día",
    "precio": 45,
    "corto": "1 día",
    "detalle": "Entrada a los tres escenarios el día que elijas.",
    "incluye": [
     "Escenario Mayor, Sombra y Sound System",
     "Zona de gastronomía",
     "Eliges el día al canjear"
    ],
    "color": "coral"
   },
   {
    "id": "tres",
    "nombre": "Pase 3 días",
    "precio": 110,
    "corto": "3 días",
    "detalle": "Viernes, sábado y domingo, con salida y reingreso.",
    "incluye": [
     "Los tres días completos",
     "Salida y reingreso con pulsera",
     "Zona de gastronomía"
    ],
    "color": "ambar",
    "destacado": true
   },
   {
    "id": "vip",
    "nombre": "VIP 3 días",
    "precio": 240,
    "corto": "VIP",
    "detalle": "Los tres días, con acceso a una zona elevada frente al Escenario Mayor.",
    "incluye": [
     "Los tres días completos",
     "Zona elevada frente al Escenario Mayor"
    ],
    "color": "magenta"
   }
  ],
  "camping": {
   "id": "camping",
   "nombre": "Camping 3 noches",
   "precio": 30,
   "corto": "Camping",
   "detalle": "Complemento por persona: una plaza en la zona de camping junto al mar, del viernes al lunes por la mañana. Se compra junto con un pase; no da entrada a los escenarios.",
   "foto": "recinto-camping",
   "alt": "Zona de camping con tiendas de colores sobre la hierba, frente al mar al atardecer"
  }
 },
 "recinto": {
  "_nota": "Puntos del plano en % del dibujo (x: izquierda→derecha, y: arriba→abajo). lado = hacia dónde abre la tarjeta (der|izq); v = abajo|arriba. foto = id de imagen o null. El plano es ilustrativo: la distribución real está por confirmar. Los puntos van ordenados de arriba abajo: así la tabulación sigue el orden visual.",
  "puntos": [
   {
    "id": "acceso",
    "nombre": "Acceso principal",
    "tipo": "servicio",
    "x": 50,
    "y": 11,
    "lado": "der",
    "v": "abajo",
    "foto": null,
    "texto": "Entrada peatonal, revisión de bolsos y cambio de entrada por pulsera. Ubicación exacta por confirmar."
   },
   {
    "id": "auxilios",
    "nombre": "Primeros auxilios",
    "tipo": "servicio",
    "x": 30,
    "y": 18,
    "lado": "der",
    "v": "abajo",
    "foto": null,
    "texto": "Puesto sanitario abierto durante todo el horario del festival (por confirmar)."
   },
   {
    "id": "informacion",
    "nombre": "Información y pulseras",
    "tipo": "servicio",
    "x": 62,
    "y": 18,
    "lado": "der",
    "v": "abajo",
    "foto": null,
    "texto": "Dudas, objetos perdidos y reposición de pulseras dañadas."
   },
   {
    "id": "camping",
    "nombre": "Camping",
    "tipo": "zona",
    "x": 84,
    "y": 30,
    "lado": "izq",
    "v": "abajo",
    "foto": "recinto-camping",
    "alt": "Tiendas de campaña de colores sobre la hierba frente al mar al atardecer",
    "texto": "Zona de tiendas sobre la hierba, con vista al mar. Se reserva con el complemento de camping."
   },
   {
    "id": "sombra",
    "nombre": "Escenario Sombra",
    "tipo": "escenario",
    "x": 17,
    "y": 40,
    "lado": "der",
    "v": "abajo",
    "foto": "recinto-escenario-sombra",
    "alt": "Tarima con farolillos encendidos bajo un árbol grande, al anochecer",
    "texto": "Tarima con farolillos bajo un árbol grande. Sets cortos, público cerca."
   },
   {
    "id": "agua",
    "nombre": "Agua y baños",
    "tipo": "servicio",
    "x": 66,
    "y": 42,
    "lado": "izq",
    "v": "abajo",
    "foto": null,
    "texto": "Puntos de agua para rellenar botellas y baños. Hay otro módulo junto al camping."
   },
   {
    "id": "gastronomia",
    "nombre": "Gastronomía",
    "tipo": "zona",
    "x": 38,
    "y": 44,
    "lado": "der",
    "v": "abajo",
    "foto": "recinto-gastronomia",
    "alt": "Hilera de quioscos de madera con luces colgantes y mesas de picnic sobre la arena",
    "texto": "Una hilera de quioscos de madera con mesas largas sobre la arena."
   },
   {
    "id": "mayor",
    "nombre": "Escenario Mayor",
    "tipo": "escenario",
    "x": 50,
    "y": 70,
    "lado": "der",
    "v": "arriba",
    "foto": "escenario-atardecer",
    "alt": "Escenario grande con focos encendidos sobre la arena, con el mar detrás al atardecer",
    "texto": "El escenario grande, con el mar detrás. Delante, la zona elevada para VIP."
   },
   {
    "id": "soundsystem",
    "nombre": "Sound System",
    "tipo": "escenario",
    "x": 85,
    "y": 72,
    "lado": "izq",
    "v": "arriba",
    "foto": "artista-soundsystem",
    "alt": "Torre de bocinas apiladas sobre la arena de una playa al atardecer",
    "texto": "La torre de bocinas en la arena, a la orilla. Selectores y dub hasta tarde."
   }
  ]
 },
 "info": {
  "preguntas": [
   {
    "id": "edad",
    "p": "¿Hay edad mínima?",
    "r": "Por confirmar. Mientras tanto, cuenta con que menores de edad entren solo acompañados de una persona adulta responsable."
   },
   {
    "id": "horario",
    "p": "¿A qué hora abren las puertas?",
    "r": "El viernes 13 a las 16:00, hora de Panamá. El horario de sábado y domingo se publica en el programa; la última actuación de cada noche termina pasada la medianoche."
   },
   {
    "id": "reingreso",
    "p": "¿Puedo salir y volver a entrar?",
    "r": "Con el pase de 3 días y el VIP, sí: la pulsera permite salir y volver a entrar. Con el pase de 1 día, la salida es definitiva (de demostración)."
   },
   {
    "id": "pago",
    "p": "¿Cómo se pagan las entradas?",
    "r": "En este sitio de demostración no se paga nada: el pedido arma un mensaje de ejemplo para WhatsApp a un número ficticio. La venta real está por confirmar."
   },
   {
    "id": "camping",
    "p": "¿Qué incluye el camping?",
    "r": "Una plaza por persona en la zona de tiendas, del viernes al lunes por la mañana, con agua y baños cerca. Trae tu propia tienda (de demostración)."
   },
   {
    "id": "lluvia",
    "p": "¿Qué pasa si llueve?",
    "r": "Agosto es temporada de lluvias en Panamá. Los escenarios tienen techo; el público no. Trae impermeable ligero: los paraguas grandes no se permiten delante del Escenario Mayor (de demostración)."
   },
   {
    "id": "comida",
    "p": "¿Puedo entrar con comida y bebida?",
    "r": "Agua en botella reutilizable vacía, sí: hay puntos para rellenarla. Comida y bebidas de fuera, no; dentro está la zona de gastronomía (de demostración)."
   },
   {
    "id": "agenda",
    "p": "¿Cómo armo mi agenda?",
    "r": "Toca el corazón junto a cada artista, en el line-up o en el programa. «Mi agenda» ordena los sets por hora y te avisa si dos se cruzan. Se guarda solo en este navegador."
   }
  ],
  "normas": [
   "Sin envases de vidrio ni objetos cortantes.",
   "Sin drones ni equipo de grabación profesional sin acreditación.",
   "Sin fuego ni fogatas en la playa ni en el camping.",
   "Recoge lo que traigas: hay puntos de reciclaje en cada zona.",
   "Respeta a las demás personas: cualquier acoso se reporta en Información y se saca del recinto a quien lo cometa."
  ],
  "accesibilidad": [
   "Pasarelas firmes sobre la arena desde el acceso hasta el Escenario Mayor y la zona de gastronomía (por confirmar).",
   "Plataforma con vista al Escenario Mayor para personas usuarias de silla de ruedas y una persona acompañante (por confirmar).",
   "Baños adaptados junto a cada módulo de servicios (por confirmar).",
   "Se permite el ingreso con perros de asistencia."
  ]
 },
 "dias": {
  "vie": {
   "claro": "#F2735A",
   "oscuro": "#0A0F2C",
   "fondo": "coral"
  },
  "sab": {
   "claro": "#E04DAA",
   "oscuro": "#0A0F2C",
   "fondo": "magenta"
  },
  "dom": {
   "claro": "#FCA448",
   "oscuro": "#0A0F2C",
   "fondo": "ambar"
  }
 },
 "img": {
  "artista-bajo": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 39
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 99
    }
   }
  },
  "artista-bateria": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 41
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 109
    }
   }
  },
  "artista-fusion-trio": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 43
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 117
    }
   }
  },
  "artista-guitarra": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 31
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 82
    }
   }
  },
  "artista-microfono": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 27
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 80
    }
   }
  },
  "artista-percusion": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 38
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 108
    }
   }
  },
  "artista-reggae-banda": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 52
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 145
    }
   }
  },
  "artista-reggae-cantante": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 38
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 117
    }
   }
  },
  "artista-reggae-cantautor": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 35
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 101
    }
   }
  },
  "artista-salsa-cantante": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 33
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 87
    }
   }
  },
  "artista-salsa-metales": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 47
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 133
    }
   }
  },
  "artista-salsa-pianista": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 31
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 82
    }
   }
  },
  "artista-salsa-timbalero": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 43
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 136
    }
   }
  },
  "artista-saxofon": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 54
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 170
    }
   }
  },
  "artista-sintetizador": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 41
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 102
    }
   }
  },
  "artista-soundsystem": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 38
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 107
    }
   }
  },
  "artista-tornamesa": {
   "ratio": 0.8056,
   "anchos": {
    "640": {
     "w": 640,
     "h": 794,
     "kb": 45
    },
    "1280": {
     "w": 1280,
     "h": 1589,
     "kb": 115
    }
   }
  },
  "escenario-atardecer": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 48
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 157
    }
   }
  },
  "escenario-noche": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 35
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 115
    }
   }
  },
  "publico-espaldas": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 39
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 106
    }
   }
  },
  "recinto-camping": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 51
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 150
    }
   }
  },
  "recinto-escenario-sombra": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 76
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 254
    }
   }
  },
  "recinto-gastronomia": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 49
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 130
    }
   }
  },
  "recinto-playa": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 48
    },
    "1600": {
     "w": 1600,
     "h": 893,
     "kb": 129
    }
   }
  },
  "textura-papel-cartel": {
   "ratio": 1.7917,
   "anchos": {
    "800": {
     "w": 800,
     "h": 447,
     "kb": 76
    }
   }
  },
  "logo-pacifico": {
   "ratio": 0.9561,
   "anchos": {
    "320": {
     "w": 320,
     "h": 335,
     "kb": 36
    },
    "640": {
     "w": 640,
     "h": 669,
     "kb": 93
    },
    "1024": {
     "w": 1024,
     "h": 1071,
     "kb": 190
    }
   }
  }
 },
 "contrastes": [
  {
   "texto": "papel",
   "fondo": "noche",
   "uso": "texto sobre fondo noche",
   "ratio": 15.9,
   "ok": true
  },
  {
   "texto": "papel",
   "fondo": "noche2",
   "uso": "texto en tarjetas oscuras",
   "ratio": 13.97,
   "ok": true
  },
  {
   "texto": "noche",
   "fondo": "papel",
   "uso": "texto sobre fondo papel",
   "ratio": 15.9,
   "ok": true
  },
  {
   "texto": "noche",
   "fondo": "papel2",
   "uso": "texto en tarjetas claras",
   "ratio": 13.9,
   "ok": true
  },
  {
   "texto": "noche",
   "fondo": "coral",
   "uso": "texto sobre bloques coral (botón principal)",
   "ratio": 6.6,
   "ok": true
  },
  {
   "texto": "noche",
   "fondo": "ambar",
   "uso": "texto sobre bloques ámbar",
   "ratio": 9.43,
   "ok": true
  },
  {
   "texto": "sobreMagenta",
   "fondo": "magenta",
   "uso": "texto sobre bloques magenta",
   "ratio": 5.2,
   "ok": true
  },
  {
   "texto": "coral",
   "fondo": "noche",
   "uso": "acento coral sobre noche (titulares y precios)",
   "ratio": 6.6,
   "ok": true
  },
  {
   "texto": "ambar",
   "fondo": "noche",
   "uso": "acento ámbar sobre noche",
   "ratio": 9.43,
   "ok": true
  },
  {
   "texto": "bruma",
   "fondo": "noche",
   "uso": "texto atenuado M26 (lista del line-up) y notas",
   "ratio": 6.22,
   "ok": true
  },
  {
   "texto": "bruma",
   "fondo": "noche2",
   "uso": "notas en tarjetas oscuras",
   "ratio": 5.46,
   "ok": true
  },
  {
   "texto": "tintaSuave",
   "fondo": "papel",
   "uso": "texto atenuado M27 (manifiesto) y notas sobre papel",
   "ratio": 5.59,
   "ok": true
  },
  {
   "texto": "tintaSuave",
   "fondo": "papel2",
   "uso": "notas en tarjetas claras",
   "ratio": 4.88,
   "ok": true
  }
 ]
};
