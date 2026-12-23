/**
 * Posé en ligne en tête de `<body>`, avant le premier rendu : les hauteurs de
 * scène et les états de départ (CSS sous `data-motion="on"`) sont là d'emblée,
 * rien ne se décale ensuite. Sans JavaScript ou en mouvement réduit, la page
 * reste en flux normal. Si l'animation n'a pas démarré quelques secondes après
 * le chargement, l'attribut est retiré : tout le contenu redevient visible.
 *
 * `data-hero-pending` : tant que la photo du héros n'est pas là, celles des
 * étapes ne se téléchargent pas (règle dans `visit.module.css`).
 */
export const MOTION_BOOT_SCRIPT = `(function(){var r=document.documentElement;
if(!window.matchMedia||!matchMedia("(prefers-reduced-motion: no-preference)").matches)return;
r.setAttribute("data-motion","on");
r.setAttribute("data-hero-pending","");
var d=document,go=function(){r.removeAttribute("data-hero-pending");
d.removeEventListener("load",seen,true);d.removeEventListener("error",seen,true)},
seen=function(e){if(e.target.closest&&e.target.closest("[data-hero-photo]"))go()};
d.addEventListener("load",seen,true);d.addEventListener("error",seen,true);
addEventListener("load",go);
addEventListener("load",function(){setTimeout(function(){
if(!r.hasAttribute("data-motion-ready"))r.removeAttribute("data-motion")},5000)})})()`;
