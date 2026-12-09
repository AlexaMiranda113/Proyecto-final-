const API_BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w780";
const DEMO_MOVIES = [
 {id:101,title:"Everything Everywhere All at Once",release_date:"2022-03-24",vote_average:7.8,poster_path:"",overview:"Una inmigrante chino-estadounidense se ve envuelta en una aventura extraordinaria donde deberá conectar con versiones alternativas de sí misma para salvar el multiverso.",genre_ids:[28,12,878]},
 {id:102,title:"Spider-Man: Into the Spider-Verse",release_date:"2018-12-06",vote_average:8.4,poster_path:"",overview:"Miles Morales descubre que cualquiera puede llevar la máscara cuando distintos universos arácnidos chocan en una aventura visualmente explosiva.",genre_ids:[28,12,16,878]},
 {id:103,title:"Barbie",release_date:"2023-07-19",vote_average:7.0,poster_path:"",overview:"Después de una crisis existencial, Barbie emprende un viaje al mundo real para descubrir quién quiere ser.",genre_ids:[35,12,14]},
 {id:104,title:"The Grand Budapest Hotel",release_date:"2014-02-26",vote_average:8.1,poster_path:"",overview:"Un legendario conserje y su joven aprendiz se ven envueltos en el robo de una valiosa pintura y una disputa familiar.",genre_ids:[35,18,12]},
 {id:105,title:"Dune: Part Two",release_date:"2024-02-27",vote_average:8.2,poster_path:"",overview:"Paul Atreides se une a Chani y los Fremen mientras busca venganza contra quienes destruyeron a su familia.",genre_ids:[878,12]},
 {id:106,title:"La La Land",release_date:"2016-12-01",vote_average:7.9,poster_path:"",overview:"Una actriz y un músico se enamoran mientras persiguen sus sueños en Los Ángeles.",genre_ids:[35,18,10749]},
 {id:107,title:"Coco",release_date:"2017-10-27",vote_average:8.2,poster_path:"",overview:"Miguel viaja accidentalmente al mundo de los muertos y descubre los secretos de su historia familiar.",genre_ids:[10751,16,14]},
 {id:108,title:"Get Out",release_date:"2017-02-24",vote_average:7.6,poster_path:"",overview:"Una visita familiar aparentemente normal se transforma en una experiencia inquietante y llena de secretos.",genre_ids:[27,9648,53]}
];
const GENRES = {28:"Acción",12:"Aventura",16:"Animación",35:"Comedia",80:"Crimen",99:"Documental",18:"Drama",10751:"Familia",14:"Fantasía",36:"Historia",27:"Terror",10402:"Música",9648:"Misterio",10749:"Romance",878:"Ciencia ficción",10770:"Película de TV",53:"Suspenso",10752:"Bélica",37:"Western"};
let movies = [...DEMO_MOVIES], activeGenre = "all", currentView = "discover", currentMovie = null;
let favorites = JSON.parse(localStorage.getItem("mf_favorites") || "[]");
let apiKey = localStorage.getItem("mf_tmdb_key") || "";
const $ = id => document.getElementById(id);

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function updateFavoriteCount(){$("favoriteCount").textContent=favorites.length}
function isFavorite(id){return favorites.some(m=>String(m.id)===String(id))}
function posterUrl(path){return path ? IMG_BASE+path : ""}
function safeText(value){return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderMovies(list){
 const grid=$("movieGrid"); grid.innerHTML="";
 if(!list.length){grid.innerHTML='<div class="empty-state"><strong>No encontramos películas por aquí.</strong>Prueba otra búsqueda o cambia el género.</div>';return}
 list.forEach(movie=>{
  const card=document.createElement("article");card.className="movie-card";card.tabIndex=0;
  const poster=posterUrl(movie.poster_path);
  card.innerHTML=`<div class="poster-wrap">${poster?`<img loading="lazy" src="${poster}" alt="Póster de ${safeText(movie.title)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:""}<div class="poster-placeholder" ${poster?'style="display:none"':""}>${safeText(movie.title)}</div><span class="rating-pill">★ ${Number(movie.vote_average||0).toFixed(1)}</span><button class="heart-button ${isFavorite(movie.id)?"saved":""}" aria-label="Agregar a favoritos">${isFavorite(movie.id)?"♥":"♡"}</button></div><div class="movie-info"><h3>${safeText(movie.title || movie.name)}</h3><p>${(movie.release_date||movie.first_air_date||"").slice(0,4)||"Año no disponible"} · ${((movie.genre_ids||[]).slice(0,2).map(g=>GENRES[g]).filter(Boolean).join(" / "))||"Cine"}</p></div>`;
  card.querySelector(".heart-button").addEventListener("click",e=>{e.stopPropagation();toggleFavorite(movie);renderMovies(getVisibleMovies())});
  card.addEventListener("click",()=>openDetails(movie));card.addEventListener("keydown",e=>{if(e.key==="Enter")openDetails(movie)});
  grid.appendChild(card);
 });
 $("resultCount").textContent=`${String(list.length).padStart(2,"0")} — RESULTADOS`;
}
function getVisibleMovies(){
 let list=currentView==="favorites"?favorites:movies;
 if(activeGenre!=="all")list=list.filter(m=>(m.genre_ids||[]).includes(Number(activeGenre)));
 return list;
}
function toggleFavorite(movie){
 if(isFavorite(movie.id))favorites=favorites.filter(m=>String(m.id)!==String(movie.id));
 else favorites.push(movie);
 localStorage.setItem("mf_favorites",JSON.stringify(favorites));updateFavoriteCount();
 if(currentMovie && String(currentMovie.id)===String(movie.id))updateDetailFavorite();
 toast(isFavorite(movie.id)?"Agregada a tus favoritos ♥":"Eliminada de favoritos");
}
function openModal(id){$(id).classList.add("open");$(id).setAttribute("aria-hidden","false")}
function closeModal(id){$(id).classList.remove("open");$(id).setAttribute("aria-hidden","true")}
function openDetails(movie){
 currentMovie=movie;const image=posterUrl(movie.poster_path);
 $("detailPoster").innerHTML=image?`<img src="${image}" alt="Póster de ${safeText(movie.title)}">`:`<div class="poster-placeholder">${safeText(movie.title)}</div>`;
 $("detailTitle").textContent=movie.title||movie.name;
 $("detailMeta").textContent=`${(movie.release_date||"").slice(0,4)||"PELÍCULA"} · INFORMACIÓN`;
 $("detailRating").textContent=`★ ${Number(movie.vote_average||0).toFixed(1)} / 10`;
 $("detailOverview").textContent=movie.overview||"No hay sinopsis disponible para esta película.";
 $("detailTags").innerHTML=(movie.genre_ids||[]).map(g=>GENRES[g]).filter(Boolean).map(g=>`<span>${safeText(g)}</span>`).join("");
 updateDetailFavorite();openModal("detailModal");
}
function updateDetailFavorite(){$("detailFavorite").textContent=isFavorite(currentMovie?.id)?"♥ EN TUS FAVORITOS":"♡ AGREGAR A FAVORITOS"}
async function apiFetch(path){
 const url=new URL(API_BASE+path);url.searchParams.set("api_key",apiKey);url.searchParams.set("language","es-MX");
 const response=await fetch(url);if(!response.ok)throw new Error(`TMDB respondió con error ${response.status}`);
 return response.json();
}
async function loadPopular(){
 $("statusMessage").textContent="Buscando películas...";
 if(!apiKey){movies=[...DEMO_MOVIES];$("sourceLabel").textContent="MODO DEMO";$("statusMessage").textContent="Estás explorando una selección de demostración. Conecta tu API de TMDB para cargar resultados en vivo.";renderMovies(getVisibleMovies());return}
 try{const data=await apiFetch("/movie/popular");movies=data.results||[];$("sourceLabel").textContent="TMDB CONECTADO";$("statusMessage").textContent="Catálogo actualizado desde The Movie Database.";renderMovies(getVisibleMovies())}
 catch(err){$("statusLabel");$("sourceLabel").textContent="MODO DEMO";$("statusMessage").textContent="No se pudo conectar con TMDB. Revisa tu clave o conexión; mostramos una selección de demostración.";movies=[...DEMO_MOVIES];renderMovies(getVisibleMovies())}
}
async function searchMovies(query){
 if(!query.trim()){loadPopular();return}
 $("statusMessage").textContent=`Buscando “${query}”...`;
 if(!apiKey){const q=query.toLowerCase();movies=DEMO_MOVIES.filter(m=>m.title.toLowerCase().includes(q));$("sourceLabel").textContent="MODO DEMO";$("statusMessage").textContent="Búsqueda en la selección de demostración. Conecta TMDB para buscar en todo el catálogo.";renderMovies(getVisibleMovies());return}
 try{const data=await apiFetch("/search/movie?query="+encodeURIComponent(query));movies=data.results||[];$("statusMessage").textContent=`Resultados de TMDB para “${query}”.`;renderMovies(getVisibleMovies())}
 catch(err){$("statusMessage").textContent="No se pudo realizar la búsqueda. Revisa tu conexión o tu API key.";renderMovies([])}
}
async function loadGenre(genre){
 activeGenre=String(genre);
 document.querySelectorAll(".genre-chip").forEach(b=>b.classList.toggle("selected",b.dataset.genre===activeGenre));
 if(activeGenre==="all"){loadPopular();return}
 if(apiKey){try{const data=await apiFetch("/discover/movie?with_genres="+activeGenre+"&sort_by=popularity.desc");movies=data.results||[];$("statusMessage").textContent=`Explorando películas de ${GENRES[activeGenre]||"este género"}.`;}catch(e){movies=DEMO_MOVIES.filter(m=>m.genre_ids.includes(Number(activeGenre)));}}
 else movies=DEMO_MOVIES.filter(m=>m.genre_ids.includes(Number(activeGenre)));
 renderMovies(getVisibleMovies());
}
function setView(view){
 currentView=view;activeGenre="all";
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $("sectionEyebrow").textContent=view==="favorites"?"TU COLECCIÓN PERSONAL":"LO MÁS VISTO";
 $("sectionTitle").innerHTML=view==="favorites"?'Tus <span>favoritos.</span>':'Películas <span>populares.</span>';
 $("genreSection").style.display=view==="favorites"?"none":"block";
 if(view==="favorites"){$("statusMessage").textContent="Películas que guardaste para ver después.";renderMovies(favorites)}
 else loadPopular();
}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();currentView="discover";document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view==="discover"));activeGenre="all";document.querySelectorAll(".genre-chip").forEach(b=>b.classList.toggle("selected",b.dataset.genre==="all"));searchMovies($("searchInput").value);$("movieSection").scrollIntoView({behavior:"smooth",block:"start"})});
document.querySelectorAll(".genre-chip").forEach(b=>b.addEventListener("click",()=>loadGenre(b.dataset.genre)));
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
$("settingsButton").addEventListener("click",()=>{$("apiKeyInput").value=apiKey;openModal("settingsModal")});
$("saveApiButton").addEventListener("click",()=>{const value=$("apiKeyInput").value.trim();if(!value){toast("Pega primero tu API key.");return}apiKey=value;localStorage.setItem("mf_tmdb_key",apiKey);closeModal("settingsModal");activeGenre="all";loadPopular();toast("Conectando con TMDB...")});
$("demoButton").addEventListener("click",()=>{apiKey="";localStorage.removeItem("mf_tmdb_key");closeModal("settingsModal");activeGenre="all";loadPopular();toast("Modo demo activado")});
$("detailFavorite").addEventListener("click",()=>{if(currentMovie){toggleFavorite(currentMovie);renderMovies(getVisibleMovies())}});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".modal-backdrop.open").forEach(m=>closeModal(m.id))});
updateFavoriteCount();loadPopular();
