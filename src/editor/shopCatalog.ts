export const SHOP_CATEGORIES = ["All", "Buildings", "Nature", "Furniture", "Transport", "Decorations", "Floors & roads"] as const;
export type ShopCategory = (typeof SHOP_CATEGORIES)[number];
export function getShopCategory(id: string, name = ""): ShopCategory {
  const value = `${id} ${name}`.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  if (id.startsWith("/models/custom/flower-decor/")) return "Decorations";
  if (/floor\s*(rest|cushion)/.test(value)) return "Furniture";
  if (/floor|road|path|terrain|ground/.test(value) || name.trim().toLowerCase() === "field") return "Floors & roads";
  if (/house|building|shop|station|barn|hall|hotel|hospital|kiosk|tent|windmill|watermill/.test(value)) return "Buildings";
  if (/train|balloon|car\b|truck|vehicle|cart|boat/.test(value)) return "Transport";
  if (/tree|plant|crop|flower|grass|rock|stone|pond|waterfall|canal|river|cloud|bush|hedge|cow|sheep|pig|llama|chicken|deer/.test(value)) return "Nature";
  if (/bench|chair|table|bed|sofa|shelf|cabinet|desk|piano|guitar|stall|booth/.test(value)) return "Furniture";
  return "Decorations";
}
export function getShopPrice(id: string, name = "") {
  const category = getShopCategory(id, name);
  return category === "Floors & roads" ? 0 : category === "Buildings" ? 30 : category === "Transport" ? 20 : category === "Furniture" ? 10 : category === "Nature" ? 8 : 5;
}
