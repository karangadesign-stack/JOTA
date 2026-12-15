import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derivar = (senha: string, sal: Buffer) =>
  new Promise<Buffer>((ok, erro) => scrypt(senha.normalize(), sal, 64, { N: 16384, r: 8, p: 5 }, (e, k) => (e ? erro(e) : ok(k))));

export async function hashSenha(senha: string) {
  const sal = randomBytes(16);
  return `${sal.toString("hex")}:${(await derivar(senha, sal)).toString("hex")}`;
}

export async function confereSenha(senha: string, guardada: string) {
  const [sal, hash] = guardada.split(":");
  return timingSafeEqual(await derivar(senha, Buffer.from(sal, "hex")), Buffer.from(hash, "hex"));
}
