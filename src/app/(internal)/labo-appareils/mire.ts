import { CanvasTexture, SRGBColorSpace } from "three";

/** Mire de contrôle : orientation, netteté, proportions, bords. */
export function createMire(largeur: number, hauteur: number, titre: string, fond: string) {
  const canvas = document.createElement("canvas");
  canvas.width = largeur;
  canvas.height = hauteur;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("Canvas 2D indisponible");
  const u = Math.min(largeur, hauteur) / 100;

  c.fillStyle = fond;
  c.fillRect(0, 0, largeur, hauteur);

  // Quadrillage carré : une image déformée se voit tout de suite.
  c.strokeStyle = "rgba(19, 35, 77, 0.16)";
  c.lineWidth = u * 0.2;
  const pas = u * 10;
  for (let x = (largeur / 2) % pas; x < largeur; x += pas) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, hauteur);
    c.stroke();
  }
  for (let y = (hauteur / 2) % pas; y < hauteur; y += pas) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(largeur, y);
    c.stroke();
  }

  // Cadre au ras du bord : le bord noir doit le laisser visible partout.
  c.strokeStyle = "#e5484d";
  c.lineWidth = u * 1;
  c.strokeRect(u * 0.5, u * 0.5, largeur - u, hauteur - u);

  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#13234d";
  c.font = `700 ${u * 9}px system-ui, sans-serif`;
  c.fillText(titre, largeur / 2, hauteur / 2 - u * 16);
  c.font = `400 ${u * 4}px system-ui, sans-serif`;
  c.fillText("Petit texte lisible : 0123456789 éàç", largeur / 2, hauteur / 2 - u * 6);

  const coin = (x: number, y: number, texte: string, teinte: string) => {
    c.fillStyle = teinte;
    c.beginPath();
    c.arc(x, y, u * 6, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.font = `700 ${u * 5}px system-ui, sans-serif`;
    c.fillText(texte, x, y + u * 0.3);
  };
  const m = u * 14;
  coin(m, m, "HG", "#0a7d4f");
  coin(largeur - m, m, "HD", "#1f5eff");
  coin(m, hauteur - m, "BG", "#b4560a");
  coin(largeur - m, hauteur - m, "BD", "#8a3ffc");

  // Damier fin (moiré, netteté) et nuances de gris (couleurs fidèles).
  const t = u * 1;
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? "#000000" : "#ffffff";
      c.fillRect(largeur / 2 - 12 * t + i * t, hauteur / 2 + u * 2 + j * t, t, t);
    }
  for (let i = 0; i < 6; i++) {
    const g = i * 51;
    c.fillStyle = `rgb(${g}, ${g}, ${g})`;
    c.fillRect(largeur / 2 - u * 24 + i * u * 8, hauteur / 2 + u * 14, u * 8, u * 8);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
