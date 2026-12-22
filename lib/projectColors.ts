// Label colours a project can use. The admin picks one per project; with none
// picked the project follows its status. Client-safe.
import type { CSSProperties } from "react";
import type { Project, ProjectColor, Status } from "./types";

/** bg / fg: the label. edge: the map pin outline (gold on Premium, where labels also get a thin gold line). */
export const PROJECT_COLOR: Record<ProjectColor, { label: string; bg: string; fg: string; edge: string }> = {
  yellow: { label: "Yellow", bg: "#f4c22b", fg: "#051f20", edge: "#ffffff" },
  green: { label: "Green", bg: "#1f7f4c", fg: "#ffffff", edge: "#ffffff" },
  blue: { label: "Blue", bg: "#1d5fa8", fg: "#ffffff", edge: "#ffffff" },
  purple: { label: "Royal Purple", bg: "#5b2d86", fg: "#ffffff", edge: "#ffffff" },
  premium: { label: "Premium (Black & Gold)", bg: "#0c1413", fg: "#e6c15c", edge: "#d8b04f" },
};

export const STATUS_COLOR: Record<Status, ProjectColor> = { ongoing: "yellow", upcoming: "green", completed: "blue" };

type Colored = Pick<Project, "status" | "color">;

export const colorOf = (p: Colored) => PROJECT_COLOR[p.color ?? STATUS_COLOR[p.status]];

/** CSS variables for one project: use with bg-(--pc), text-(--pc-fg), border-(--pc-edge). */
export const colorVars = (p: Colored) => {
  const c = colorOf(p);
  return { "--pc": c.bg, "--pc-fg": c.fg, "--pc-edge": c.edge === "#ffffff" ? c.bg : c.edge } as CSSProperties;
};
