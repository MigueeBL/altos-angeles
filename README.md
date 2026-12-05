# Altos Ángeles: propuesta de sitio web (Opción 11)

Sitio estático: HTML, CSS y JavaScript sin dependencias. No necesita instalar nada para verse ni para publicarse.

## Qué contiene

```
index.html     El sitio completo (ya generado)
images/        Fotos en WebP y el logo
fonts/         Tipografías (Gloock, Albert Sans, Unbounded) con su licencia
src/           Código fuente: estilos, JavaScript, datos de la carta (menu.json)
build.py       Regenera index.html a partir de src/
```

## Verlo en tu computadora

Abre una terminal en esta carpeta y corre:

    python3 -m http.server 8000

Luego entra a http://localhost:8000. (Abrir `index.html` con doble clic también funciona, pero algunas tipografías pueden no cargar. Usa el servidor.)

## Publicarlo en GitHub Pages

1. Crea un repositorio nuevo en GitHub, por ejemplo `altos-angeles-propuesta`.
2. Sube el contenido de esta carpeta a la raíz del repositorio:

        git init
        git add .
        git commit -m "Propuesta de sitio Altos Ángeles (opción 11)"
        git branch -M main
        git remote add origin https://github.com/TU-USUARIO/altos-angeles-propuesta.git
        git push -u origin main

   (También puedes arrastrar los archivos desde la página del repositorio: Add file → Upload files.)
3. En el repositorio entra a **Settings → Pages**. En **Build and deployment** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En uno o dos minutos el sitio queda en `https://TU-USUARIO.github.io/altos-angeles-propuesta/`. Ese es el enlace que puedes mandarles.

Las páginas usan rutas con `#` (por ejemplo `/#/menu`), así que funcionan en GitHub Pages sin configurar nada.

## Editar contenido

- **Carta (platillos y precios):** `src/menu.json`
- **Textos, eventos, preguntas frecuentes:** `src/data.js` y `src/views.js`
- **Colores y estilos:** `src/style1.css`, `src/style2.css`, `src/style3.css`

Después de cambiar algo, corre `python3 build.py` para regenerar `index.html`.

## Por revisar antes de usarlo de verdad

- El evento "Hoy, sábado 5 de diciembre" está escrito a mano en `src/data.js` (frase del hero y opción de día en la reserva) y en `src/views.js` (tarjeta del próximo evento). Hay que actualizarlo o quitarlo.
- La dirección de los eventos: la página actual dice "Ferrocarril Norte 16-18". Confirmar con el cliente.
- Las reservaciones y solicitudes de trabajo abren WhatsApp con un mensaje ya escrito al número 55 7335 1850. Confirmar que ese sea el número que van a usar.
- El selector de variantes (abajo en pantalla) es parte de la propuesta para comparar opciones. Se quita en la versión final.
