import { useId } from "react";

/* Perfil do carro em contraluz, no mesmo degradê metálico > ciano do anel da logomarca.
   Aparece enquanto não há foto enviada pelo painel. Proporções tiradas de medidas médias de cada categoria. */
type Forma = { luz: string; vidro: string; colunas: string; portas: string; rodas: [number, number]; raio: number; farol: string; lanterna: string; vinco: string };
const CHAO = 130;

const FORMAS: Record<string, Forma> = {
  SUV: {
    luz: "M31 84C31 72 33 64 40 59C62 52 96 49 126 47C142 34 158 20 178 14C212 7 284 7 318 15C334 20 346 32 354 46C362 52 367 62 368 80",
    vidro: "M138 47C152 35 165 24 182 19C214 13 280 13 312 20C324 25 333 34 339 45Z", colunas: "M207 12L211 49M271 11L279 48",
    portas: "M143 50C139 66 139 84 144 104M211 49L213 107M279 48C282 62 276 70 268 80", rodas: [92, 298], raio: 28, farol: "M37 67L68 60", lanterna: "M349 54L366 60", vinco: "M72 66C140 58 280 56 350 60",
  },
  "Sedã": {
    luz: "M28 90C28 77 31 70 40 66C66 58 98 55 124 54C142 42 162 28 188 23C216 19 246 21 268 29C288 37 302 46 314 54C334 55 352 57 364 62C370 67 372 76 372 88",
    vidro: "M138 54C154 42 170 32 192 28C218 25 244 27 262 34C276 40 288 47 296 53Z", colunas: "M223 22L227 56",
    portas: "M143 56C139 70 140 86 145 105M227 55L228 107M284 55C286 66 280 74 272 84", rodas: [94, 296], raio: 25, farol: "M35 74L66 67", lanterna: "M350 64L370 68", vinco: "M70 71C140 64 280 63 352 67",
  },
  Hatch: {
    luz: "M50 90C50 76 53 69 62 64C84 56 106 53 128 52C144 39 162 25 188 20C222 16 264 17 296 24C318 31 332 44 338 58C345 64 349 74 350 88",
    vidro: "M140 52C155 40 170 30 192 26C224 22 262 23 290 29C304 34 314 43 320 52Z", colunas: "M223 20L227 54M279 22L287 54",
    portas: "M146 54C142 68 143 86 148 105M227 53L228 107M287 53C288 64 282 72 274 82", rodas: [106, 294], raio: 25, farol: "M57 73L86 65", lanterna: "M331 56L346 68", vinco: "M90 69C150 62 270 60 334 66",
  },
  Picape: {
    luz: "M24 84C24 70 27 63 35 58C58 50 88 47 116 46C130 34 146 20 166 15C188 11 216 11 236 15C246 23 251 36 254 48L372 50C378 52 380 58 380 82",
    vidro: "M128 46C142 34 154 24 172 20C190 17 212 17 228 20C235 27 239 36 242 46Z", colunas: "M193 14L197 48",
    portas: "M132 49C128 64 129 84 133 104M197 48L198 107M254 48L256 107", rodas: [84, 306], raio: 27, farol: "M31 66L62 59", lanterna: "M377 56L379 74", vinco: "M66 65C130 58 280 58 372 62",
  },
};

export function Silhueta({ tipo, className }: { tipo: string; className?: string }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const f = FORMAS[tipo] ?? FORMAS.SUV;
  const [a, b] = f.rodas;
  const arco = f.raio + 4;
  const [, x0] = f.luz.match(/^M(\d+)/)!;
  const x1 = f.luz.match(/ (\d+) \d+$/)![1];
  const corpo = `${f.luz}L${x1} 100L${Number(x1) - 8} 107L${b + arco} 107A${arco} ${arco} 0 0 0 ${b - arco} 107L${a + arco} 107A${arco} ${arco} 0 0 0 ${a - arco} 107L${Number(x0) + 6} 106L${x0} 97Z`;
  return (
    <svg className={className} viewBox="0 0 404 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`l${id}`} x1="0" x2="1"><stop offset="0" stopColor="#e1e3e5" /><stop offset=".35" stopColor="#fff" /><stop offset=".62" stopColor="#a3a8b1" /><stop offset=".8" stopColor="#00cdc1" /><stop offset="1" stopColor="#00f5e5" /></linearGradient>
        <linearGradient id={`c${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="108"><stop offset="0" stopColor="#7a8089" /><stop offset=".46" stopColor="#5d626a" /><stop offset=".56" stopColor="#3b3f45" /><stop offset=".8" stopColor="#24262a" /><stop offset="1" stopColor="#0f1011" /></linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a4f57" /><stop offset=".4" stopColor="#131517" /><stop offset="1" stopColor="#0c2526" /></linearGradient>
        <radialGradient id={`s${id}`}><stop offset="0" stopColor="#000" stopOpacity=".75" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy={CHAO} rx="190" ry="9" fill={`url(#s${id})`} />
      {[a, b].map((x) => <circle key={x} cx={x} cy={CHAO - f.raio} r={arco} fill="#060606" />)}
      <path d={corpo} fill={`url(#c${id})`} />
      <path d={f.vidro} fill={`url(#v${id})`} />
      <path d={f.colunas} stroke="#2a2d31" strokeWidth="5" />
      <path d={f.portas} stroke="#0a0a0a" strokeWidth="1" fill="none" opacity=".8" />
      <path d={f.vinco} stroke="#b5bac2" strokeWidth="1.200" fill="none" opacity=".6" />
      {[a, b].map((x) => (
        <g key={x} transform={`translate(${x} ${CHAO - f.raio})`}>
          <circle r={f.raio} fill="#0b0b0c" /><circle r={f.raio - 6} fill="#1c1e21" stroke="#a3a8b1" strokeWidth="1.400" />
          {[0, 72, 144, 216, 288].map((g) => <path key={g} d={`M-2 -3L-5 ${7 - f.raio}L-1.500 ${7 - f.raio}L0 -6L1.500 ${7 - f.raio}L5 ${7 - f.raio}L2 -3Z`} transform={`rotate(${g})`} fill="#c8ccd3" />)}
          <circle r="3.500" fill="#d4d8df" />
        </g>
      ))}
      <path d={f.luz} fill="none" stroke={`url(#l${id})`} strokeWidth="1.800" strokeLinecap="round" />
      <path d={f.farol} stroke="#fff" strokeWidth="3.500" strokeLinecap="round" /><path d={f.lanterna} stroke="#00f5e5" strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  );
}
