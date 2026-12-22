// Textes des écrans, en français et en anglais. Aucun nom de marque.
const LANGUE = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
document.documentElement.lang = LANGUE;

const TEXTES = {
  fr: {
    tout: "Tout", lampes: "Lampes", vases: "Vases", tasses: "Tasses",
    panier: "Panier", nouvelle: "Nouvelle", collection: "collection", ajouter: "Ajouter",
    lampe: "Lampe globe", vase: "Vase cannelé", tasse: "Tasse en grès",
    "prix-lampe": "129\u00a0€", "prix-vase": "64\u00a0€", "prix-tasse": "28\u00a0€",
    accueil: "Accueil", recherche: "Recherche", favoris: "Favoris",
    pubs: "Vos pubs", enligne: "En ligne", ventes: "Ventes", debut: "Lundi", fin: "Aujourd’hui",
    leads: "Leads", cout: "Coût par lead", hausse: "En hausse", baisse: "En baisse",
    commandes: "Commandes", site: "Site", appli: "Appli",
    nouvellecmd: "Nouvelle", preparation: "En préparation", expediee: "Expédiée",
    attente: "Commandes en attente", stock: "Stock à écouler", enstock: "42 en stock",
    jardiniers: "Ombrelune", atelier: "L’atelier", jardins: "Nos jardins", contact: "Contact",
    vitrine1: "Site", vitrine2: "vitrine",
    promesse: "On dessine et on plante des jardins de ville.",
  },
  en: {
    tout: "All", lampes: "Lamps", vases: "Vases", tasses: "Cups",
    panier: "Cart", nouvelle: "New", collection: "collection", ajouter: "Add",
    lampe: "Globe lamp", vase: "Fluted vase", tasse: "Stoneware cup",
    "prix-lampe": "€129", "prix-vase": "€64", "prix-tasse": "€28",
    accueil: "Home", recherche: "Search", favoris: "Saved",
    pubs: "Your ads", enligne: "Live", ventes: "Sales", debut: "Monday", fin: "Today",
    leads: "Leads", cout: "Cost per lead", hausse: "Rising", baisse: "Falling",
    commandes: "Orders", site: "Website", appli: "App",
    nouvellecmd: "New", preparation: "In progress", expediee: "Shipped",
    attente: "Pending orders", stock: "Stock to clear", enstock: "42 in stock",
    jardiniers: "Ombrelune", atelier: "The studio", jardins: "Our gardens", contact: "Contact",
    vitrine1: "Showcase", vitrine2: "website",
    promesse: "We design and plant city gardens.",
  },
}[LANGUE];

// Icônes dessinées pour ces écrans (24 × 24, trait régulier).
const ICONES = {
  sac: '<path d="M5.5 8.5h13l.9 10.2a1.6 1.6 0 0 1-1.6 1.8H6.2a1.6 1.6 0 0 1-1.6-1.8z"/><path d="M8.8 11V7.2a3.2 3.2 0 0 1 6.4 0V11"/>',
  loupe: '<circle cx="11" cy="11" r="6.2"/><path d="m15.6 15.6 4.4 4.4"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  maison: '<path d="M4.5 11 12 4.5 19.5 11v7.4a1.6 1.6 0 0 1-1.6 1.6H6.1a1.6 1.6 0 0 1-1.6-1.6z"/>',
  coeur: '<path d="M12 19.6C7.4 16 4.2 13 4.2 9.5a4 4 0 0 1 7.8-1.4 4 4 0 0 1 7.8 1.4c0 3.5-3.2 6.5-7.8 10.1z"/>',
  monte: '<path d="M6.5 17.5 17.5 6.5M8.5 6.5h9v9"/>',
  descend: '<path d="M6.5 6.5 17.5 17.5M17.5 8.5v9h-9"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  lune: '<path d="M13.5 2.5A9.6 9.6 0 1 0 21.5 15.8 8 8 0 0 1 13.5 2.5z"/><path d="M15.2 11.8c0-3 2-4.9 5.6-4.9 0 3.1-2 4.9-5.6 4.9z"/>',
  ecran: '<rect x="3.5" y="5" width="17" height="11.5" rx="2"/><path d="M9 20h6"/>',
  mobile: '<rect x="7" y="3.5" width="10" height="17" rx="2.4"/>',
};

addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-t]").forEach((n) => {
    if (!(n.dataset.t in TEXTES)) throw new Error(`Texte absent : ${n.dataset.t}`);
    n.textContent = TEXTES[n.dataset.t];
  });
  document.querySelectorAll("svg[data-i]").forEach((n) => {
    n.setAttribute("viewBox", "0 0 24 24");
    n.innerHTML = ICONES[n.dataset.i];
  });
});
