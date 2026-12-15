import { listarPublicos, SITE } from "@/lib/dados";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const v = await listarPublicos();
  return ["", "/catalogo", "/privacidade", ...v.map((x) => `/veiculo/${x.slug}`)].map((p) => ({ url: SITE + p }));
}
