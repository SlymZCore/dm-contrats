/* Choix de la main : fusain ou plume pour le maladroit et pour les tableaux avec décor, gravure pour les images détourées. */
import { sketch as croquis } from "./croquis.mjs";
import { sketch as gravure } from "./gravure.mjs";

/** Recadre sur le sujet et efface l'ombre portée. Rend null si l'image n'est pas détourée. */
export function subjectBox({ data, width, height }) {
  let x0 = width, y0 = height, x1 = -1, y1 = -1, empty = 0;
  for (let y = 0, i = 3; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
    if (data[i] < 26) empty++;
    if (data[i] < 90) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 || empty < width * height * .08 ? null : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

export function sketch(image, { skill, seed }) {
  const cut = subjectBox(image);
  if (cut) for (let i = 3; i < image.data.length; i += 4) if (image.data[i] < 90) image.data[i] = 0;
  return cut && skill > 1 ? gravure(image, { skill, seed }) : croquis(image, { skill, seed });
}
