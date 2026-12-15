import Link from "next/link";
export default function NaoEncontrada() {
  return (
    <main className="erro"><img src="/brand/logo-claro.svg" alt="Jota Auto" width={218} height={66} />
      <h1>Não achamos essa página</h1><p>O carro pode ter sido vendido ou o endereço mudou.</p><Link href="/catalogo">Ver catálogo</Link></main>
  );
}
