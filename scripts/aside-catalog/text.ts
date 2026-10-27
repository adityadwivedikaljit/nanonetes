// aside-catalog/text.ts — the text helpers (S of SOLID round 2): encode,
// decode, formatting, dates, caption cleaning. Pure string utilities.

export const esc = (s: string) => s.split("&").join("&"+"amp;").split("<").join("&"+"lt;").split(">").join("&"+"gt;").split('"').join("&"+"quot;");
export const unesc = (s: string) => s.split("&"+"quot;").join('"').split("&"+"lt;").join("<").split("&"+"gt;").join(">").split("&"+"amp;").join("&");
export const br = (s: string) => esc(s).replace(/\n/g, "<br>\n      ");
export const unbr = (s: string) => unesc(s.replace(/<br>\s*/g, "\n").replace(/<br\s*\/?>/g, "\n")).trim();
export const grp = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const digits = (s: string) => s.replace(/\D/g, "");
export const initials = (name: string) => name.split(/\s+/).filter((w) => /[a-z]/i.test(w[0] ?? "")).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "NN";
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const whenOf = (iso?: string) => {
  const m = (iso ?? "").match(/^(\d{4})-(\d{2})/);
  return m ? `${MONTHS[Number(m[2] ?? "01") - 1] ?? ""} ${m[1] ?? ""}` : "";
};

export function cleanCaption(c: string): string {
  let t = (c.split("\n\n")[0] ?? c).replace(/#[\w]+/g, " ").replace(/\s+/g, " ").trim();
  if (t.length > 240) t = t.slice(0, t.lastIndexOf(" ", 230)).trim() + "…";
  return t;
}

