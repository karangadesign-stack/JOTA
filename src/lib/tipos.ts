import { z } from "zod";

export const STATUS = ["disponivel", "reservado", "vendido", "rascunho"] as const;
export type Status = (typeof STATUS)[number];
export const NOME_STATUS: Record<Status, string> = { disponivel: "Disponível", reservado: "Reservado", vendido: "Vendido", rascunho: "Rascunho" };

export const CARROCERIAS = ["Hatch", "Sedã", "SUV", "Picape", "Van", "Moto", "Outro"] as const;
export type Carroceria = (typeof CARROCERIAS)[number];
export const CAMBIOS = ["Manual", "Automático", "Automatizado", "CVT"] as const;
export const COMBUSTIVEIS = ["Flex", "Gasolina", "Etanol", "Diesel", "Híbrido", "Elétrico", "GNV"] as const;

export type Foto = { id: string; largura: number; altura: number };
export type Veiculo = {
  id: string; slug: string; marca: string; modelo: string; versao: string; anoFabricacao: number; anoModelo: number;
  /** Em centavos. null = "sob consulta". */
  preco: number | null;
  km: number; cambio: string; combustivel: string; carroceria: Carroceria; cor: string; portas: number | null; finalPlaca: string;
  opcionais: string[]; descricao: string; mensagem: string; status: Status; destaque: boolean; exemplo: boolean; fotos: Foto[];
};

export type Documento = { id: string; nome: string; tamanho: number };
/** Só para o administrador. Fica fora de Veiculo de propósito. Valores em centavos. */
export type DadosPrivados = { custo: number | null; observacoes: string; gastos: { data: string; descricao: string; valor: number }[]; documentos: Documento[] };
export const DOCUMENTO_MAX = 20 * 1024 * 1024;
export const DOCUMENTO_PARTE = 2 * 1024 * 1024;

const anoMax = new Date().getFullYear() + 2;
const texto = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`);
export const VARIAVEIS = ["{veiculo}", "{marca}", "{modelo}", "{versao}", "{ano}", "{preco}", "{link}"] as const;
const semErroDeVariavel = (s: string) => (s.match(/\{[^{}]*\}/g) ?? []).every((v) => (VARIAVEIS as readonly string[]).includes(v));
const avisoVariavel = `Há um dado entre chaves que não existe. Use: ${VARIAVEIS.join(", ")}.`;
const numero = (nome: string, min: number, max: number) => z.coerce.number({ error: `Informe ${nome}.` }).int().min(min, `Confira ${nome}.`).max(max, `Confira ${nome}.`);

export const esquemaVeiculo = z.object({
  marca: texto(40).min(1, "Informe a marca."),
  modelo: texto(60).min(1, "Informe o modelo."),
  versao: texto(80),
  anoFabricacao: numero("o ano de fabricação", 1920, anoMax),
  anoModelo: numero("o ano do modelo", 1920, anoMax),
  preco: z.number().int().min(0).max(10_000_000_000, "Confira o preço.").nullable(),
  km: z.number().int().min(0).max(5_000_000, "Confira a quilometragem."),
  cambio: z.enum(CAMBIOS), combustivel: z.enum(COMBUSTIVEIS), carroceria: z.enum(CARROCERIAS),
  cor: texto(30), portas: z.number().int().min(0).max(9).nullable(),
  finalPlaca: z.string().trim().regex(/^\d?$/, "Use só o último número da placa."),
  opcionais: z.array(texto(60)).max(60), descricao: texto(3000), mensagem: texto(600).refine(semErroDeVariavel, avisoVariavel),
  status: z.enum(STATUS), destaque: z.boolean(),
});

const valor = z.number({ error: "Informe o valor." }).int().min(0).max(10_000_000_000, "Confira o valor.");
export const esquemaPrivado = z.object({ custo: valor.nullable(), observacoes: texto(5000) });
export const esquemaGasto = z.object({ data: z.union([z.literal(""), z.iso.date()], "Confira a data."), descricao: texto(120).min(1, "Informe o serviço."), valor });

const cor = z.string().regex(/^#[0-9a-f]{6}$/i, "Use uma cor no formato #00E0CF.");
export const esquemaConfig = z.object({
  contato: z.object({
    whatsapp: z.string().regex(/^\d{12,15}$/, "Informe o WhatsApp com DDD, por exemplo (98) 98404-4371."),
    instagram: z.string().regex(/^[a-zA-Z0-9._]{0,30}$/, "Informe só o usuário do Instagram, sem espaços."),
    email: z.union([z.literal(""), z.email("Confira o e-mail.")]),
    endereco: texto(200), mapa: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "O link do mapa precisa começar com https://" })]), horario: texto(300),
  }),
  whatsapp: z.object({
    geral: texto(600).min(1, "Escreva a mensagem geral."), veiculo: texto(600).min(1, "Escreva a mensagem dos veículos.").refine(semErroDeVariavel, avisoVariavel),
    vendido: texto(600).min(1, "Escreva a mensagem dos vendidos.").refine(semErroDeVariavel, avisoVariavel), botaoFlutuante: z.boolean(),
  }),
  aparencia: z.object({
    boasVindas: texto(60), tituloForte: texto(40).min(1, "Escreva o título."), tituloLeve: texto(40), subtitulo: texto(200),
    botaoCatalogo: texto(30).min(1, "Escreva o texto do botão."), tema: z.enum(["claro", "escuro"]), corDestaque: cor,
    capa: z.string().max(64), aviso: texto(120), colunasCelular: z.enum(["1", "2"]), mostrarPrecos: z.boolean(), mostrarVendidos: z.boolean(),
    mostrarDestaques: z.boolean(), mostrarComoFunciona: z.boolean(), mostrarContato: z.boolean(),
    tituloBusca: texto(70), descricaoBusca: texto(170),
  }),
  privacidade: z.object({
    razaoSocial: texto(120), cnpj: texto(20), encarregado: texto(120), emailEncarregado: z.union([z.literal(""), z.email("Confira o e-mail do encarregado.")]),
    textoAdicional: texto(5000), atualizadaEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data da política."),
    googleAnalytics: z.string().regex(/^(G-[A-Z0-9]{4,20})?$/, "O código do Google Analytics começa com G-."),
    metaPixel: z.string().regex(/^(\d{8,20})?$/, "O código do Meta Pixel só tem números."),
  }),
});
export type Config = z.infer<typeof esquemaConfig>;

export const CONFIG_PADRAO: Config = {
  contato: { whatsapp: "5598984044371", instagram: "jotaauto", email: "", endereco: "", mapa: "", horario: "" },
  whatsapp: {
    geral: "Olá! Estou vindo pelo site da Jota Auto e gostaria de um atendimento.",
    veiculo: "Olá! Estou vindo pelo \"{veiculo}\" do site e gostaria de mais informações.\n\n{link}",
    vendido: "Olá! Vi no site que o \"{veiculo}\" não está mais disponível. Vocês têm algum parecido?",
    botaoFlutuante: true,
  },
  aparencia: {
    boasVindas: "Bem-vindo à Jota Auto", tituloForte: "Seu próximo carro", tituloLeve: "está aqui",
    subtitulo: "Escolha no catálogo e fale direto com a gente pelo WhatsApp.", botaoCatalogo: "Ver catálogo",
    tema: "claro", corDestaque: "#00E0CF", capa: "", aviso: "", colunasCelular: "1", mostrarPrecos: true, mostrarVendidos: true,
    mostrarDestaques: true, mostrarComoFunciona: true, mostrarContato: true,
    tituloBusca: "Jota Auto | Catálogo de veículos", descricaoBusca: "Veja os veículos disponíveis na Jota Auto e fale com um atendente pelo WhatsApp.",
  },
  privacidade: {
    razaoSocial: "", cnpj: "", encarregado: "", emailEncarregado: "", textoAdicional: "", atualizadaEm: "2026-12-15", googleAnalytics: "", metaPixel: "",
  },
};
