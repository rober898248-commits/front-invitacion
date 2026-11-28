# Invitación · Ivan & Alejandra

Invitación web móvil interactiva para la cena de despedida de solteros, construida con **Angular 22** y **Tailwind CSS 4**. El diseño replica el proyecto _Invitación Móvil Web Interactiva_ de Stitch: estética ivory/dorada, tipografías Cinzel, Alex Brush y Cormorant Garamond, y decoración floral vectorial.

## Características

- Diseño **mobile-first** y responsivo (tarjeta centrada en escritorio, ancho completo en móvil).
- Cuenta regresiva en vivo para el evento.
- Botón de ubicación con enlace a Google Maps.
- Botón flotante de música ambiental en bucle (`public/music/ambient.mp3`) con fundido suave de entrada y salida.
- La música intenta iniciarse sola al abrir la invitación; si el navegador bloquea el autoplay con sonido, se reproduce silenciada y se activa al primer toque.
- Animaciones suaves y soporte para `prefers-reduced-motion`.
- Detalles del evento: fecha, hora, lugar y código de vestimenta.

## Requisitos

- Node.js 20.19+ (probado con Node 24).
- npm 10+.

## Comandos

```bash
npm install        # instalar dependencias
npm start          # servidor de desarrollo en http://localhost:4200
npm run build      # build de producción en dist/
npx ng test        # pruebas unitarias (Vitest)
```

## Estructura

```
src/
├── app/
│   ├── app.ts          # Datos del evento y cuenta regresiva
│   ├── app.html        # Plantilla de la invitación
│   ├── app.css
│   ├── music.service.ts # Música ambiental (MP3 con fundido)
│   └── app.spec.ts
├── styles.css          # Tailwind + tema (colores, fuentes, ornamentos)
└── index.html          # Fuentes de Google y metadatos
```

## Personalizar el evento

Los datos del evento (fecha, hora, lugar, vestimenta y enlace de mapas) están centralizados en la constante `EVENT` de `src/app/app.ts`:

```ts
const EVENT: EventInfo = {
  date: new Date(2026, 11, 20, 19, 30, 0), // mes 0-indexado: 11 = diciembre
  timeLabel: '7:30 PM',
  venueName: 'Hotel Duble',
  // ...
};
```

La fecha mostrada en la tarjeta y la cuenta regresiva se generan a partir de ese valor, por lo que solo necesitas cambiarlo en un lugar. Los nombres de los novios están en `src/app/app.html` (bloque «En honor a») y en el pie de página.

Los colores y fuentes del tema se definen en `src/styles.css` dentro de `@theme`.
