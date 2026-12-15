import type { Foto as TFoto } from "@/lib/tipos";
import { Silhueta } from "./Silhueta";

export function Foto({ foto, tipo, alt, sizes, prioridade }: { foto?: TFoto; tipo: string; alt: string; sizes: string; prioridade?: boolean }) {
  if (!foto) return <div className="sem-foto"><Silhueta tipo={tipo} /><span>Foto em breve</span></div>;
  return (
    <img src={`/midia/${foto.id}`} srcSet={`/midia/${foto.id}?t=p 720w, /midia/${foto.id} 1600w`} sizes={sizes} width={foto.largura} height={foto.altura}
      alt={alt} loading={prioridade ? "eager" : "lazy"} fetchPriority={prioridade ? "high" : undefined} decoding="async" />
  );
}
