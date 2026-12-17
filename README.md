# Estadio Regional 3D

Experiencia interactiva del Estadio Regional Calvo y Bascuñán de Antofagasta. Su objetivo es comparar el ángulo y la distancia a la cancha desde distintas tribunas antes de elegir una localidad.

[Abrir Estadio Regional 3D](https://estadios-ebon.vercel.app/)

## Video de presentación

[El estadio, desde una nueva perspectiva](https://estadios-ebon.vercel.app/#presentacion) muestra el visor real, sus tribunas, el buscador, la perspectiva desde la butaca y un recorrido orientativo. El video dura 78 segundos e incluye locución y subtítulos en español. La sección queda debajo del visor y el MP4 vertical se carga al iniciar la reproducción.

## Encuentra tu asiento

Abre el plano para elegir una tribuna y explorar las butacas de cada bloque. También puedes buscar una localidad por tribuna, fila y número, o escribir su código. La búsqueda acepta, por ejemplo, `P-15-105` o `Pacífico fila 15 asiento 105`. Las sugerencias se construyen a partir del inventario de la maqueta. Al localizar un asiento, la cámara lo centra y lo destaca en ámbar. Desde el mismo panel puedes abrir la perspectiva individual, consultar la exposición solar o trazar el recorrido desde la entrada recomendada. Las localidades no disponibles se pueden consultar en el visor. La confirmación simulada exige que estén disponibles. El comparador alterna entre las dos últimas perspectivas visitadas y muestra la altura sobre la cancha y la distancia horizontal estimadas.

## Luz y recorrido

Los frentes urbanos modelados siguen la ubicación de avenida Angamos al poniente y Galleguillos Lorca al oriente. Angamos se representa con dos carriles por sentido. Las fachadas, anchos secundarios y alturas son volúmenes orientativos. [Documento municipal sobre los límites](https://www.camara.cl/verDoc.aspx?prmID=67049&prmNUMERO=2075&prmRTE=68&prmTIPO=OFICIOFISCALIZACIONRESPUESTA#page=5) · [Descripción de avenida Angamos](https://estudiosurbanos.uc.cl/wp-content/uploads/2014/04/TESIS-PGG.pdf#page=65).

En **Luz y sombras** se puede cambiar la fecha y hora, avanzar en pasos de 15 minutos, volver al momento actual y consultar el amanecer, el atardecer, el azimut y la altitud. Activa la simulación natural para proyectar las sombras en el modelo. Si hay una localidad elegida, el panel estima su exposición directa. La pestaña **Luz artificial** ofrece modo automático, encendido y apagado manuales, intensidad y umbral de activación. El simulador abre inicialmente con la vista habitual y las 14:00 del día local como referencia.

**Cómo llegar a mi asiento** muestra cuatro puntos de partida y recomienda el que ofrece menor distancia por la red modelada. Desde el buscador se abre la ruta directamente. Puedes elegir otro ingreso, seguir cada tramo con la cámara o volver a la vista anterior. Los cambios de luz y la navegación conservan la localidad de la sesión.

### Iluminación y precisión

- [SunCalc](https://github.com/mourner/suncalc) calcula el sol para 23,67014° S y 70,40460° O. La fecha y hora civil se convierten a un instante mediante Temporal e IANA `America/Santiago`. En una hora omitida por cambio de horario se muestra la hora efectiva. Al recorrer una hora repetida se conserva el desfase que corresponde.
- El azimut informado se mide desde el norte verdadero. Para orientar la luz en el modelo se aplica un giro de unos 25° al este, estimado para el extremo norte de la cancha en la [vista satelital de Esri](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-70.4065,-23.6718,-70.4026,-23.6685&bboxSR=4326&imageSR=3857&size=970,900&format=jpg&f=image).
- La luz direccional usa mapas de sombras con resolución reducida en pantallas pequeñas. Las cubiertas, fachadas, graderías y otras estructuras simplificadas ocultan la luz. El recorte visual de la cubierta conserva su sombra mientras la simulación está activa. Cinco rayos alrededor de la posición de los ojos estiman sol, sombra o exposición parcial. El porcentaje es un índice de luz directa bajo cielo despejado. La nubosidad, la radiación UV, las reflexiones y los obstáculos menores quedan fuera del cálculo.
- Las cuatro torres se representan en ubicaciones aproximadas. Se dibujaron 124 focos como referencia histórica de 2015. Los proyectores aportan luz a la cancha y un relleno a las tribunas. Dos torres opuestas proyectan sombras. El modo automático sube gradualmente la potencia a medida que el sol cae por debajo del umbral seleccionado. El inventario eléctrico y el encendido efectivo dependen de la operación del recinto. [Fotografías de referencia](https://stadiumdb.com/stadiums/chi/estadio_regional_antofagasta) · [Prueba de iluminación de 2015](https://www.diarioantofagasta.cl/deportes/40837/sistema-de-iluminacion-del-estadio-regional-de-antofagasta-listo-para-recibir-la-copa-america/)

### Ingresos y circulación

| Punto en la maqueta | Referencia disponible |
| --- | --- |
| O · Frente Av. Angamos | El frente poniente está documentado. El punto de ingreso es una aproximación. |
| E · Frente Galleguillos Lorca | El frente oriente está documentado. El punto de ingreso es una aproximación. |
| N · Explanada norte | La explanada está documentada. Se estima el enlace con la circulación perimetral. |
| S · Acceso sur | El acceso está documentado. Se estima su ubicación en el modelo. |

Dijkstra busca en una red conectada de explanada, puertas, escaleras, pasillos, filas y butacas. Las escaleras y los pasillos visibles en el modo de ruta comparten coordenadas con la red. El botón **Buscar sin escaleras** excluye esos tramos. La maqueta no dispone de una ruta continua sin peldaños hasta las localidades. Para validar entradas habilitadas, rampas, distancias, relieve, anchos y restricciones por evento hacen falta planos y confirmación de la administración. El trazado es orientativo para la exploración 3D. [Contrato municipal con la descripción del perímetro](https://www.camara.cl/verDoc.aspx?prmID=67049&prmNUMERO=2075&prmRTE=68&prmTIPO=OFICIOFISCALIZACIONRESPUESTA#page=3) · [Remodelación y paseo perimetral](https://arquitectura.mop.gob.cl/gobierno-inspecciona-avances-de-la-remodelacion-del-estadio-regional-de-antofagasta/)

## Qué incluye

- Modelo procedural con pista, cubierta, graderías, cancha y arcos. El visor permite orbitar, acercarse y cambiar a una vista aérea.
- 20.422 localidades simuladas en Pacífico, Andes, Norte y Sur. Se pueden explorar por sector, bloque, fila y número o seleccionar directamente en la malla.
- Cámara a la altura del espectador, giro desde el asiento, ficha con precio referencial y confirmación simulada. La selección se conserva al regresar al estadio durante la sesión.
- Controles para mouse, teclado y pantalla táctil. El visor requiere WebGL 2.

## Estado y alcance

La aplicación usa React, TypeScript, Vite, Three.js y CSS. El inventario, la disponibilidad y los precios en pesos chilenos son simulados. La numeración y la distribución arquitectónica se basan en aproximaciones visuales pendientes de validación oficial.

## Desarrollo

Con Node.js 24 y npm, ejecuta estos comandos desde la raíz del repositorio.

```sh
npm ci
npm run dev
```

`npm run lint` revisa el código con ESLint. `npm run typecheck` verifica TypeScript. `npm test` verifica el inventario, buscador, cámara, pantallas, iluminación y rutas. `npm run build` genera el sitio estático en `dist`. `npm run preview` sirve esa compilación para revisión.

Vercel publica desde la rama `main` con el preset de Vite, la raíz del repositorio y los comandos de `vercel.json`. Los materiales, las geometrías y las fuentes se generan o se sirven junto con la aplicación. La versión de demostración funciona sin variables de entorno.

## Estudio de la referencia

En [Teatro Caupolicán 3D](https://caupolican-3d.vercel.app/) se observó una vista elevada inicial con precios por color y disponibilidad indicada mediante butacas oscuras. El arrastre permite girar e inclinar la cámara. Al tocar una butaca, la vista desciende hacia el escenario y una ficha inferior indica ubicación, fila, número y precio. La ficha invita a mirar alrededor. El regreso cierra la ficha y recupera los controles generales. En la prueba de Platea 4, fila 2, asiento 6, la continuación mostró un aviso sobre una hipotética conexión con la ticketera. No hubo una transacción.

Aquí se conserva la selección directa en el entorno 3D y se incorpora un paso de sector con una alternativa accesible por bloque, fila y número. La cubierta se secciona según el punto de vista para facilitar la selección. La vista individual permite mirar en todas las direcciones y vuelve a mostrar el anillo completo. La confirmación solo dura en la sesión de la interfaz. No se importaron archivos del teatro.

## Investigación del recinto

- La [Dirección de Arquitectura del MOP](https://arquitectura.mop.gob.cl/gobierno-inspecciona-avances-de-la-remodelacion-del-estadio-regional-de-antofagasta/) describe el proyecto de cubierta, pasto natural, iluminación, áreas VIP y casetas de prensa. Es información de proyecto.
- La [memoria de los arquitectos en ArchDaily](https://www.archdaily.cl/cl/02-245794/estadio-regional-antofagasta-valle-cornejo-arquitectos-nicolas-lipthay) y la [galería de StadiumDB](https://stadiumdb.com/stadiums/chi/estadio_regional_antofagasta) orientan la interpretación del anillo de sombra. Se estudiaron la [vista aérea ministerial de 2015](https://stadiumdb.com/pictures/stadiums/chi/estadio_regional_antofagasta/estadio_regional_antofagasta18.jpg), la [cabina](https://stadiumdb.com/pictures/stadiums/chi/estadio_regional_antofagasta/estadio_regional_antofagasta08.jpg), el [mosaico de Andes](https://stadiumdb.com/pictures/stadiums/chi/estadio_regional_antofagasta/estadio_regional_antofagasta09.jpg) y las [cerchas y curva de la pista](https://stadiumdb.com/pictures/stadiums/chi/estadio_regional_antofagasta/estadio_regional_antofagasta10.jpg). Las tres últimas fotografías son de Andrés Valle. Se reinterpretan paños tensados, pilares exteriores, cerramiento azul, pasillos amarillos, escalonamientos, pista roja y butacas con una transición de blanco a azul.
- La [documentación municipal alojada por la Cámara](https://www.camara.cl/verDoc.aspx?prmID=67049&prmNUMERO=2075&prmRTE=68&prmTIPO=OFICIOFISCALIZACIONRESPUESTA#page=3) respalda las cuatro graderías. El [anuncio de instalación de butacas de 2012](https://www.region2.cl/aprueban-contrato-para-instalacion-de-butacas-en-el-estadio-regional/) informa un Pacífico de mayor capacidad, luego Andes, Sur y Norte. Las cantidades del contrato no se usan como inventario actual.
- [Antofagasta.cl](https://www.antofagasta.cl/regional/liguilla-ascenso-antofagasta-inicia-venta-entradas-copiapo) recoge valores de un partido. Sirven de ejemplo para Galerías, Andes, Pacífico Norte y Sur y Preferencial. Pueden variar por evento.
- No se obtuvo una planimetría de butacas por fila de los portales del [Museo](https://www.museodeantofagasta.gob.cl/) o la [Municipalidad](https://www.municipalidaddeantofagasta.cl/).

### Auditoría de arquitectura

| Elemento | Evidencia y decisión de modelado |
| --- | --- |
| Conjunto y pista | La memoria de arquitectura, la planta de cubierta y las vistas aéreas muestran el óvalo, la pista y el anillo de cubierta alrededor del vano central. El modelo conserva la pista de ocho carriles, la cancha y los arcos. Las dimensiones sirven como convención de la maqueta. |
| Cubierta, apoyos y fachada | Las fotografías de proyecto muestran tejido claro, cerchas metálicas, pilares, cierres azules y explanadas duras. Se ajustó el tono de la membrana y se añadió el paseo exterior alrededor del zócalo. Los paños modelan la continuidad del diseño original. |
| Graderías, asientos y cabina | Las fotos respaldan el escalonamiento de hormigón, los pasillos amarillos, las franjas azules y blancas, los mosaicos en Andes y la cabina de Pacífico. Se ajustaron los huecos de circulación y el ancho de la butaca para despejar pasillos sin renumerar el catálogo. |
| Pantallas norte y sur | La licitación original y los registros de operación dan cuenta de dos pantallas. Una fotografía municipal publicada en 2025 muestra el montaje bajo la cubierta de un extremo, desplazado del eje. Se reemplazó el tablero único por dos pantallas orientadas a la cancha, con marco, bastidor y anclajes. La superficie aproximada de 7,68 × 4,80 m sigue la licitación de 2026. Los desplazamientos, altura, perfiles de acero y detalle del montaje son interpretaciones visuales. El contenido configurable queda vacío por defecto. La licitación acredita la especificación. La instalación y el estado operativo actual requieren confirmación municipal. |

[Planos y galería de arquitectura](https://www.archdaily.cl/cl/02-245794/estadio-regional-antofagasta-valle-cornejo-arquitectos-nicolas-lipthay) · [Adjudicación original de las pantallas](https://www.biobiochile.cl/noticias/2012/07/20/municipalidad-de-antofagasta-adjudico-contrato-para-instalacion-de-pantallas-led-en-estadio-regional.shtml) · [Fotografía municipal de 2025](https://www.timeline.cl/estadio-calvo-y-bascunan-contara-con-nuevas-pantallas-y-sistema-de-audio-concejo-aprobo-millonaria-inversion/) · [Licitación 2430-62-LR26](https://www.mercadopublico.cl/Procurement/Modules/RFB/DetailsAcquisition.aspx?idlicitacion=2430-62-LR26)

## Supuestos y límites

La orientación usa +X hacia Andes, +Z hacia la galería sur y +Y hacia arriba. El eje tiene un giro estimado de 25° respecto al norte verdadero. Se sitúa Pacífico hacia el poniente, Andes hacia el oriente y las galerías detrás de los arcos. La base geométrica de referencia es una cancha de 105 × 68 m, arcos de 7,32 × 2,44 m y un óvalo de ocho carriles. Es una convención de modelado. La altura de ojos de 1,20 m sobre cada peldaño, las pendientes, los accesos, las divisiones comerciales, los soportes, la posición de luminarias y pantallas, las cabinas, las franjas de color y el paisaje son aproximaciones visuales. La maqueta se destina a exploración y comparación de localidades.

| Sector | Filas simuladas | Bloques | Butacas simuladas |
| --- | ---: | ---: | ---: |
| Pacífico | 36 | 12 | 8.352 |
| Andes | 26 | 10 | 5.270 |
| Norte | 14 | 10 | 3.140 |
| Sur | 16 | 10 | 3.660 |

## Estructura

Se eligió React con Vite y TypeScript porque es una única experiencia estática del lado del cliente. Three.js directo permite administrar las instancias, la selección sobre la malla y los cuadros bajo demanda sin otro reconciliador. CSS controla los paneles y breakpoints.

- `src/data/inventory.ts` define el catálogo, los identificadores y el proveedor Ticketing. `seatSearch.ts` indexa el inventario entregado por el proveedor. Una integración con una ticketera debe usar su numeración, implementar estados de carga y error de red y revalidar precio y disponibilidad en el servidor antes de reservar.
- `src/model` construye geometrías y texturas. Las cuatro mallas instanciadas comparten la geometría de la butaca y actualizan los colores afectados por la selección. La malla y la cámara comparten la posición en `layout.ts`.
- `src/view` controla el renderizado, gestos, zoom, cambios de vista y selección por rayo. En reposo no se solicitan cuadros.
- `src/ui` reúne los paneles y los iconos. El estado de selección se conserva en App.tsx al volver al estadio.

## Cómo verificar el recorrido

1. Con el estadio completo en pantalla, gira el modelo, usa la rueda o + y −, restablece el encuadre y alterna la vista aérea y la cubierta.
2. Selecciona una tribuna por su marcador o directamente sobre las gradas. Al elegir el bloque y la fila, el panel muestra sus butacas numeradas. El gris indica que no se pueden seleccionar.
3. Elige un asiento celeste en la malla o en el panel. Arrastra desde esa posición para comprobar que el origen de la cámara permanece fijo. Cambia de asiento y contrasta el ángulo mirando hacia los arcos. La butaca previa debe verse en ámbar antes de cambiarla.
4. Continúa y confirma. Al volver, la tarjeta del sector debe recordar el número y la fila. «Ver mi asiento» regresa a esa posición. Recargar la página reinicia la simulación.

Las pruebas de Node comprueban identificadores, posiciones, ejes, disponibilidad, altura de la vista y viaje de cámara en dos tamaños. Para evaluar la fluidez en producción hace falta medirla en los dispositivos previstos, en especial móviles con GPU de gama baja.

Las pruebas nuevas cubren desfases estivales e invernales, horas omitidas y repetidas, ángulos solares, encendido según altura solar, oclusión individual y rutas desde cada sector. Ejecuta `npm test` para las pruebas unitarias. Para el recorrido automatizado en navegador, ejecuta `npx playwright install chromium --only-shell`, sirve la compilación con `npm run preview -- --port 4175` y usa `npm run test:browser`. También puedes pasar la URL publicada a `npm run test:browser -- https://estadios-ebon.vercel.app/`. Las capturas de pruebas se guardan en `test-results/`.
