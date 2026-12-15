"use client";
import { useRef, useState } from "react";
import type { Foto } from "@/lib/tipos";
import { Icone } from "@/components/Icone";

/** Reduz a foto no próprio aparelho antes de enviar: gasta menos internet e aceita fotos grandes do celular. */
async function reduzir(arquivo: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    if (k === 1 && arquivo.size < 2_000_000) return arquivo;
    const tela = document.createElement("canvas");
    tela.width = Math.round(bmp.width * k); tela.height = Math.round(bmp.height * k);
    const x = tela.getContext("2d")!;
    x.fillStyle = "#fff"; x.fillRect(0, 0, tela.width, tela.height);
    x.drawImage(bmp, 0, 0, tela.width, tela.height);
    return await new Promise<Blob>((ok) => tela.toBlob((b) => ok(b ?? arquivo), "image/jpeg", 0.88));
  } catch { return arquivo; } // Formato que o navegador não abre: o servidor tenta.
}

export function Fotos({ nome, iniciais, max = 30 }: { nome: string; iniciais: Foto[]; max?: number }) {
  const [fotos, setFotos] = useState(iniciais);
  const [enviando, setEnviando] = useState(0);
  const [erro, setErro] = useState("");
  const entrada = useRef<HTMLInputElement>(null);
  const unica = max === 1;

  async function enviar(lista: FileList | null) {
    const todos = [...(lista ?? [])];
    const arquivos = todos.slice(0, unica ? 1 : max - fotos.length);
    setErro(arquivos.length < todos.length ? `O limite é de ${max} ${unica ? "foto" : "fotos"}. As demais ficaram de fora.` : "");
    setEnviando(arquivos.length);
    for (const a of arquivos) {
      try {
        const r = await fetch("/api/admin/fotos", { method: "POST", body: await reduzir(a) });
        const j = await r.json().catch(() => ({ erro: "O servidor recusou a foto." }));
        if (!r.ok) throw new Error(j.erro);
        setFotos((f) => (unica ? [j] : [...f, j]));
      } catch (e) { setErro(`${a.name}: ${e instanceof TypeError ? "sem conexão com o servidor." : (e as Error).message}`); }
      setEnviando((n) => n - 1);
    }
    if (entrada.current) entrada.current.value = "";
  }
  const mover = (i: number, d: number) => setFotos((f) => { const n = [...f]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });

  return (
    <div className="fotos">
      <input type="hidden" name={nome} value={fotos.map((f) => f.id).join(",")} />
      <ul>
        {fotos.map((f, i) => (
          <li key={f.id}>
            <img src={`/midia/${f.id}?t=p`} alt={`Foto ${i + 1}`} />
            {i === 0 && !unica && <span>Capa</span>}
            <div>
              {!unica && <><button type="button" aria-label={`Mover foto ${i + 1} para antes`} disabled={i === 0} onClick={() => mover(i, -1)}><Icone nome="voltar" tamanho={18} /></button>
                <button type="button" aria-label={`Mover foto ${i + 1} para depois`} disabled={i === fotos.length - 1} onClick={() => mover(i, 1)}><Icone nome="seta" tamanho={18} /></button></>}
              <button type="button" aria-label={`Tirar foto ${i + 1}`} onClick={() => setFotos((x) => x.filter((y) => y.id !== f.id))}><Icone nome="lixo" tamanho={18} /></button>
            </div>
          </li>
        ))}
        {(unica || fotos.length < max) && (
          <li className="enviar"><label><input ref={entrada} className="so-leitor" type="file" accept="image/*" multiple={!unica} disabled={enviando > 0} onChange={(e) => enviar(e.target.files)} />
            <Icone nome="mais" tamanho={26} /><strong>{enviando ? `Enviando ${enviando}…` : unica && fotos.length ? "Trocar foto" : unica ? "Enviar foto" : "Enviar fotos"}</strong></label></li>
        )}
      </ul>
      <p className="erro-campo" role="alert">{erro}</p>
    </div>
  );
}
