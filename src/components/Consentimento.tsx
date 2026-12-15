"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const CHAVE = "jota-consentimento";
const VALIDADE = 1000 * 60 * 60 * 24 * 180;
type Escolha = "aceito" | "recusado";

/** Nada de medição carrega antes do "Aceitar". Só aparece se houver um código configurado no painel. */
export function Consentimento({ ga, pixel }: { ga: string; pixel: string }) {
  const [escolha, setEscolha] = useState<Escolha | null>(null);
  const [aberto, setAberto] = useState(false);
  const titulo = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
      if (s && Date.now() - s.em < VALIDADE) setEscolha(s.escolha);
      else setAberto(true);
    } catch { setAberto(true); }
    const reabrir = () => { setAberto(true); requestAnimationFrame(() => titulo.current?.focus()); };
    window.addEventListener("jota:cookies", reabrir);
    return () => window.removeEventListener("jota:cookies", reabrir);
  }, []);

  function decidir(nova: Escolha) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ escolha: nova, em: Date.now() })); } catch {}
    if (nova === "recusado" && escolha === "aceito") {
      // Revogou: apaga os cookies de medição e recarrega para descarregar os scripts.
      const raiz = location.hostname.split(".").slice(-2).join("."), raizBr = location.hostname.split(".").slice(-3).join(".");
      for (const c of document.cookie.split("; ").map((x) => x.split("=")[0]).filter((n) => /^(_ga|_gid|_fbp|_fbc)/.test(n)))
        for (const d of ["", `;domain=.${raiz}`, `;domain=.${raizBr}`]) document.cookie = `${c}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`;
      location.reload();
      return;
    }
    setEscolha(nova);
    setAberto(false);
  }

  return (
    <>
      {escolha === "aceito" && ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />
          <Script id="ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>
      )}
      {escolha === "aceito" && pixel && (
        <Script id="pixel">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>
      )}
      {aberto && (
        <section className="cookies" aria-label="Preferências de cookies">
          <p ref={titulo} tabIndex={-1}>
            <strong>Podemos medir sua visita?</strong> Usamos cookies de medição para saber quais carros despertam interesse. O site funciona igual se você recusar. <a href="/privacidade#cookies">Saiba mais</a>
          </p>
          <div><button type="button" onClick={() => decidir("recusado")}>Recusar</button><button type="button" onClick={() => decidir("aceito")}>Aceitar</button></div>
        </section>
      )}
    </>
  );
}
export function BotaoCookies() {
  return <button type="button" className="link" onClick={() => window.dispatchEvent(new Event("jota:cookies"))}>Preferências de cookies</button>;
}
