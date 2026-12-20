/**
 * Mélanges de lumière identiques sur le canvas (valeurs sRGB) et dans la passe
 * que le verre réfracte (valeurs linéaires). Sans cela, les halos seraient bien
 * plus clairs en version légère, et sauteraient quand le verre s'efface.
 *
 * Le calcul suppose le fond bleu marine : c'est lui qu'on éclaire presque
 * partout. Dans la passe linéaire, les deux fonctions ne changent rien.
 */
export const ADD_LIGHT = /* glsl */ `
  uniform vec3 uBackdrop;

  vec3 encode(vec3 color) {
    return linearToOutputTexel(vec4(color, 1.0)).rgb;
  }

  // Lumière ajoutée à ce qui est déjà dessiné (mélange additif).
  vec3 addLight(vec3 light) {
    return encode(uBackdrop + light) - encode(uBackdrop);
  }

  // Couche de verre : lumière (rgb) et part retenue (a), pour un mélange
  // « écran » (1, 1 - source). Exact sur le fond ; sur le fil, déjà presque
  // blanc, chaque couleur s'ajoute sans saturer : le violet ne vire pas au rose.
  vec3 screenLayer(vec4 layer) {
    vec3 base = encode(uBackdrop);
    vec3 lit = encode(uBackdrop * (1.0 - layer.a) + layer.rgb);
    return clamp((lit - base) / (1.0 - base), 0.0, 1.0);
  }
`;
