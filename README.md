# MOVIE FINDER 🍿

Proyecto final individual — Lenguajes de Programación.

Movie Finder es una página web para descubrir películas, buscar títulos, explorar géneros, consultar detalles y guardar favoritos.

## Tecnologías
- HTML5
- CSS3
- JavaScript
- The Movie Database (TMDB) API
- GitHub Pages

## Cómo funciona
La página incluye un modo de demostración con una selección local de películas. Para consultar el catálogo en vivo:
1. Crea una cuenta en https://www.themoviedb.org/
2. Solicita una API key (v3) en https://www.themoviedb.org/settings/api
3. Abre Movie Finder y pulsa el botón **API** de la esquina superior derecha.
4. Pega tu API key y selecciona **Guardar y conectar**.

La clave se almacena en localStorage del navegador. No se incluye ninguna clave privada en este repositorio.

## Archivos
- `index.html`: estructura y contenido.
- `style.css`: identidad visual y diseño adaptable.
- `script.js`: lógica, búsqueda, filtros, favoritos y conexión con TMDB.

## Publicar en GitHub Pages
1. Crea un repositorio público en GitHub, por ejemplo `movie-finder`.
2. Sube `index.html`, `style.css`, `script.js` y `README.md` a la raíz del repositorio.
3. Abre Settings → Pages.
4. En Build and deployment, selecciona Deploy from a branch.
5. Selecciona `main` y `/ (root)` y guarda.
6. Espera a que GitHub genere el enlace publicado.

## Nota de uso de TMDB
Este producto utiliza la API de TMDB pero no está respaldado, certificado ni aprobado por TMDB. Consulta los términos y las políticas de atribución vigentes de TMDB antes de publicar el proyecto.
