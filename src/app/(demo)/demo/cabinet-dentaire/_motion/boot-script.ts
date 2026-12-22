/**
 * Posé en ligne en tête de `<body>`, avant le premier rendu : les hauteurs de
 * scène et les états de départ (CSS sous `data-motion="on"`) sont là d'emblée,
 * rien ne se décale ensuite. Sans JavaScript ou en mouvement réduit, la page
 * reste en flux normal. Si l'animation n'a pas démarré quelques secondes après
 * le chargement, l'attribut est retiré : tout le contenu redevient visible.
 */
export const MOTION_BOOT_SCRIPT = `(function(){var r=document.documentElement;
if(!window.matchMedia||!matchMedia("(prefers-reduced-motion: no-preference)").matches)return;
r.setAttribute("data-motion","on");
addEventListener("load",function(){setTimeout(function(){
if(!r.hasAttribute("data-motion-ready"))r.removeAttribute("data-motion")},5000)})})()`;
