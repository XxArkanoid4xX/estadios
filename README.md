# Estadio Regional 3D

Experiencia interactiva del Estadio Regional Calvo y Bascuñán de Antofagasta. Su objetivo es comparar el ángulo y la distancia a la cancha desde distintas tribunas antes de elegir una localidad.

[Abrir Estadio Regional 3D](https://estadios-ebon.vercel.app/)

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

`npm test` verifica el inventario y la cámara. `npm run build` comprueba los tipos y genera el sitio estático en `dist`. `npm run preview` sirve esa compilación para revisión.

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

## Supuestos y límites

La orientación usa +X al este, +Z al sur y +Y hacia arriba. Se sitúa Pacífico al oeste, Andes al este y las galerías detrás de los arcos. La base geométrica de referencia es una cancha de 105 × 68 m, arcos de 7,32 × 2,44 m y un óvalo de ocho carriles. Es una convención de modelado. Las coordenadas, la altura de ojos de 1,20 m sobre cada peldaño, pendientes y accesos, las divisiones comerciales, posición de luminarias, pantalla, cabinas, franjas de color y paisaje son aproximaciones visuales. El modelo omite parte del urbanismo y detalles secundarios. No usar para vender entradas, certificar visibilidad, calcular aforos ni planificar evacuaciones.

| Sector | Filas simuladas | Bloques | Butacas simuladas |
| --- | ---: | ---: | ---: |
| Pacífico | 36 | 12 | 8.352 |
| Andes | 26 | 10 | 5.270 |
| Norte | 14 | 10 | 3.140 |
| Sur | 16 | 10 | 3.660 |

## Estructura

Se eligió React con Vite y TypeScript porque es una única experiencia estática del lado del cliente. Three.js directo permite administrar las instancias, la selección sobre la malla y los cuadros bajo demanda sin otro reconciliador. CSS controla los paneles y breakpoints.

- `src/data/inventory.ts` define el catálogo, los identificadores y el proveedor Ticketing. Para integrarlo con una API hay que sustituir demo, adaptar la numeración a los bloques físicos, implementar estados de carga y error de red y revalidar precio y disponibilidad en el servidor antes de reservar.
- `src/model` construye geometrías y texturas. La malla de asientos y la cámara comparten el mismo cálculo de posición en layout.ts.
- `src/view` controla el renderizado, gestos, zoom, cambios de vista y selección por rayo. En reposo no se solicitan cuadros.
- `src/ui` reúne los paneles y los iconos. El estado de selección se conserva en App.tsx al volver al estadio.

## Cómo verificar el recorrido

1. Con el estadio completo en pantalla, gira el modelo, usa la rueda o + y −, restablece el encuadre y alterna la vista aérea y la cubierta.
2. Selecciona una tribuna por su marcador o directamente sobre las gradas. Al elegir el bloque y la fila, el panel muestra sus butacas numeradas. El gris indica que no se pueden seleccionar.
3. Elige un asiento celeste en la malla o en el panel. Arrastra desde esa posición para comprobar que el origen de la cámara permanece fijo. Cambia de asiento y contrasta el ángulo mirando hacia los arcos. La butaca previa debe verse en ámbar antes de cambiarla.
4. Continúa y confirma. Al volver, la tarjeta del sector debe recordar el número y la fila. «Ver mi asiento» regresa a esa posición. Recargar la página reinicia la simulación.

Las pruebas de Node comprueban identificadores, posiciones, ejes, disponibilidad, altura de la vista y viaje de cámara en dos tamaños. Para evaluar la fluidez en producción hace falta medirla en los dispositivos previstos, en especial móviles con GPU de gama baja.
