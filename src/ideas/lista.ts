// Las 5 ideas de la plantilla gratis. Cada una: número, título (el del archivo final) y su definición.
import { IdeaDef } from "../motor/video";
import { IDEA_1 } from "./1";
import { IDEA_2 } from "./2";
import { IDEA_3 } from "./3";
import { IDEA_4 } from "./4";
import { IDEA_5 } from "./5";
import { IDEA_6 } from "./6";
import { IDEA_7 } from "./7";
import { IDEA_8 } from "./8";
import { IDEA_9 } from "./9";
import { IDEA_10 } from "./10";
import { IDEA_11 } from "./11";
import { IDEA_12 } from "./12";
import { IDEA_13 } from "./13";
import { IDEA_14 } from "./14";

export const IDEAS: { n: number; titulo: string; idea: IdeaDef }[] = [
  { n: 1, titulo: "El despertador humano", idea: IDEA_1 },
  { n: 2, titulo: "Los colocadores de bolos", idea: IDEA_2 },
  { n: 3, titulo: "El hombre de la bandera roja", idea: IDEA_3 },
  { n: 4, titulo: "La piña de alquiler", idea: IDEA_4 },
  { n: 5, titulo: "El hielo que viajó a la India", idea: IDEA_5 },
  // ideas propias
  { n: 6, titulo: "La guerra del cerdo", idea: IDEA_6 },
  { n: 7, titulo: "Niños enviados por correo", idea: IDEA_7 },
  { n: 8, titulo: "El pollo sin cabeza", idea: IDEA_8 },
  { n: 9, titulo: "El cerebro de Einstein", idea: IDEA_9 },
  { n: 10, titulo: "El hipo de 68 años", idea: IDEA_10 },
  { n: 11, titulo: "El robo de la Mona Lisa", idea: IDEA_11 },
  { n: 12, titulo: "La chica que cayó en la selva", idea: IDEA_12 },
  { n: 13, titulo: "La barra de hierro de Phineas Gage", idea: IDEA_13 },
  { n: 14, titulo: "La rana que se congela", idea: IDEA_14 },
];
