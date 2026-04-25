export const pascal = (slug) => slug.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
export const slugValido = (slug) => /^[a-z0-9-]+$/.test(slug ?? "");
