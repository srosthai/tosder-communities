export const CAMBODIA_MAP_WIDTH = 860;
export const CAMBODIA_MAP_HEIGHT = 700;

export type CambodiaShape = {
  slug: string;
  name: string;
  d: string;
  cx: number;
  cy: number;
  labelX: number;
  labelY: number;
  labelAnchor: "start" | "middle" | "end";
  external: boolean;
  small: boolean;
};
