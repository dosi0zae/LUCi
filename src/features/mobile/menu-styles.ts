// One look for every action list in the app (the ⋯ menus, the share sheet's rows): a 48 px row, a 20 px blue line
// icon with no circle behind it, the label at 15 px semibold. A destructive row is red, icon included. The side menu
// is the app's main navigation and keeps its larger rows.

export const MENU_ROW = "ios-menu-item flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[0.9375rem] font-semibold";

export function menuRowTone(danger = false) {
  return danger ? "text-danger" : "text-foreground";
}

export function menuIcon(danger = false) {
  return danger ? "h-5 w-5 shrink-0 text-danger" : "h-5 w-5 shrink-0 text-primary";
}
