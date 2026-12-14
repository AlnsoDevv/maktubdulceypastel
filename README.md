# Maktub · Dulce y Pastel — Vitrina Interactiva & Catálogo

Aplicación web moderna de **pastelería artesanal y catálogo interactivo** construida con **React + Vite + TypeScript + Tailwind CSS**, pensada tanto para producción real (como **@maktubdulceypastel**) como para reutilizarse rápidamente como template para nuevos clientes editando solo **2 archivos**.

---

## Lo mejor de la página

- **Doble modo de navegación desde la barra superior**:
  - **Vitrina (Showroom)**: experiencia visual tipo escaparate donde cada producto protagoniza su propia sección mientras bajas.
  - **Catálogo (Compacto)**: vista en cuadrícula rápida con **buscador en vivo** y **filtros automáticos por categoría**.
- **Compra ultra rápida sin fricción**:
  - Puedes **cambiar las fotos de cada producto**, elegir su **opción/variante** (tamaños, sabores o formatos) y ajustar la **cantidad (`- 1 +`)** directamente desde la vitrina o el catálogo, sin necesidad de entrar a la ficha.
- **Carrito persistente + WhatsApp inteligente**:
  - Guarda el pedido en `localStorage` para no perderlo al recargar.
  - Incluye selector de modalidad de entrega (**🚇 Entrega en Metro Grecia** o **🏠 Retiro en Maktub · Peñalolén**).
  - Muestra una **vista previa en vivo del mensaje de WhatsApp** antes de enviarlo con los precios formateados en CLP.
- **Ficha de producto completa**: galería multi-foto con miniaturas y flechas, especificaciones, selector de variantes y sección de reseñas.
- **Optimizada especialmente para celulares**:
  - En móviles (`< 768px`) el logo cambia automáticamente a un medallón circular estático liviano, se desactivan efectos pesados (`backdrop-filter`, nieve, SVGs repetidos y `clip-path`) y el scroll corre de forma nativa y fluida.
- **100% configurable para cualquier marca o temporada**: colores, logo, textos, productos, modo Navidad y funciones activables/desactivables desde un solo archivo.

---

## Animaciones integradas

1. **Cortina Preloader de entrada**: pantalla inicial con rayas pastel, logo animado y barra de carga que se eleva suavemente para revelar la portada.
2. **Logo Moneda 3D sólida (escritorio)**: moneda circular construida en 3D real con **60 facetas de canto estriado** en chocolate y dorado, núcleo interno opaco sin rendijas y giro continuo a 60fps con `requestAnimationFrame` (acelera suavemente al pasar el mouse).
3. **Entradas coreografiadas al hacer scroll**: usando `IntersectionObserver`, cada producto se ensambla fluidamente desde **izquierda y derecha hacia el centro** (tarjeta, categoría, título, subtítulo cruzado, chips, precio y botones) sin depender de la velocidad de la rueda.
4. **Transición deslizante entre Vitrina y Catálogo**: al cambiar de modo desde cualquier punto de la página, la nueva vista se desliza lateralmente por encima de la actual sin saltos bruscos.
5. **Ambientación Especial Navidad**:
   - Cinta de bastón de caramelo en la parte superior y guirnalda de **luces navideñas cálidas** parpadeando en escritorio.
   - **Nieve suave** cayendo en escritorio (desactivada en celulares para máxima fluidez).
   - Divisor de **chocolate derritiéndose**, detalles de acebo con bayas rojas y adornos flotantes en la portada.
6. **Microinteracciones**: barra de progreso de lectura en el navbar, brillo diagonal al pasar sobre las tarjetas, animación del contador del carrito y panel lateral/toast con entrada y salida suaves.

---

## Cómo se usa y cómo adaptarla a otro cliente

### Requisitos e instalación local

```bash
npm install
npm run dev      # Inicia servidor local en http://localhost:5173
npm run build    # Verifica tipos TypeScript y genera la build en dist/
npm run preview  # Previsualiza la build de producción
```

### Estructura clave para personalizar en minutos

| Archivo / Carpeta | Qué se edita ahí |
| --- | --- |
| `src/config/site.config.ts` | Nombre de marca, logo, colores, número de WhatsApp (`whatsappPhone`), saludo inicial, textos, redes sociales y switches (`enableCart`, `enableSnow`, `enablePreloader`, `showAbout`, `showBenefits`). |
| `src/data/products.ts` | Lista completa de productos: nombre, subtítulo, categoría, precio, variantes, especificaciones y galería de fotos (`gallery`). Las categorías del filtro se generan automáticamente. |
| `public/images/` | Logo principal (`maktub-logo.jpg`) y fotos reales de productos dentro de `public/images/products/`. |
| `src/components/CartDrawer.tsx` | Modalidades de entrega (actualmente *Metro Grecia* y *Retiro en Maktub*). |
| `vercel.json` | Reglas de despliegue, rewrites de SPA y cabeceras de seguridad para Vercel. |

### Publicación en Vercel + Dominio propio

1. Sube el repositorio a **GitHub**.
2. Impórtalo en **Vercel** (detecta Vite automáticamente y usa `npm run build` -> `dist`).
3. En **Project Settings → Domains**, agrega el dominio comprado por el cliente (`.cl` en NIC Chile o `.com` en Cloudflare/Namecheap) y apunta los DNS indicados por Vercel.
4. Vercel emite y renueva el certificado **HTTPS** automáticamente.

---

## Seguridad implementada

Al ser una aplicación **estática** (sin contraseñas, sin tarjetas ni datos sensibles almacenados en un servidor propio), la superficie de ataque es muy reducida. Aun así, incluye protección de nivel producción en `vercel.json` y en el código:

- **HTTPS + HSTS (`Strict-Transport-Security`)**: fuerza conexiones cifradas en todo el dominio.
- **Content Security Policy (`CSP`)**: restringe qué scripts, estilos, fuentes e imágenes puede ejecutar el navegador, mitigando inyecciones de código (XSS).
- **Anti-Clickjacking (`X-Frame-Options: DENY` y `frame-ancestors 'none'`)**: impide que terceros incrusten tu página dentro de un `<iframe>` malicioso.
- **`X-Content-Type-Options: nosniff` y `Referrer-Policy`**: evita interpretación errónea de archivos y fuga innecesaria de URLs de origen.
- **`Permissions-Policy`**: bloquea acceso innecesario a cámara, micrófono y geolocalización.
- **Sanitización y enlaces seguros**: React escapa automáticamente todo contenido renderizado en JSX, el carrito en `localStorage` se sanitiza al leerse, los mensajes de WhatsApp se codifican con `encodeURIComponent` y los enlaces externos usan `rel="noopener noreferrer"`.
- **Sin credenciales expuestas**: no hay claves privadas ni secretos en el código frontend.

---

## ¿Cuántos usuarios simultáneos aguanta?

Al desplegarse en **Vercel**, la página se compila a archivos estáticos (HTML, JS, CSS e imágenes) distribuidos en una **Edge CDN global** (servidores cercanos a cada visitante, sin una base de datos ni un servidor backend que pueda saturarse).

- **Concurrencia simultánea**: puede atender **miles de usuarios navegando al mismo tiempo** sin caerse ni ponerse lenta, porque cada archivo se entrega desde caché perimetral.
- **Límite práctico del plan gratuito (Vercel Hobby)**: el tope no son los usuarios simultáneos, sino la cuota mensual de transferencia (**100 GB de ancho de banda al mes**). Con imágenes optimizadas (`.webp` ligeras), eso equivale aproximadamente a **40.000 – 100.000+ visitas mensuales** sin pagar hosting.
- Si una campaña viral superara esa cuota, basta con pasar a **Vercel Pro** o **Cloudflare Pages** (ancho de banda ilimitado en sitios estáticos) sin cambiar una sola línea de código.

---

## ¿Es escalable?

**Sí, la arquitectura está preparada para crecer por etapas** sin tener que rehacer el sitio:

1. **Etapa 1 — Actual (Vitrina + Catálogo + WhatsApp)**
   - Costo de servidor: **\$0/mes** (solo el dominio anual).
   - Ideal para pymes, pastelerías, tiendas locales y lanzamientos rápidos.
2. **Etapa 2 — Catálogo autoadministrable**
   - Puedes reemplazar el arreglo estático de `src/data/products.ts` por una consulta a **Supabase**, **Firebase** o un CMS headless (como Sanity/Strapi) para que el cliente cambie precios, stock y fotos desde un panel propio.
3. **Etapa 3 — E-commerce completo con pagos online**
   - Como el carrito, las variantes y los totales ya están estructurados en React, se puede sumar una API serverless en Vercel (`/api/...`) para conectar **Webpay (Transbank)**, **Flow** o **Mercado Pago**, guardar órdenes en base de datos y enviar correos de confirmación automáticos.
