import type { Carroceria, Status } from "./tipos";

type Exemplo = {
  slug: string; marca: string; modelo: string; versao: string; anoFabricacao: number; anoModelo: number; preco: number | null; km: number;
  cambio: string; combustivel: string; carroceria: Carroceria; cor: string; portas: number; finalPlaca: string; opcionais: string[];
  descricao: string; status: Status; destaque: boolean;
};
const descricao = "Anúncio de exemplo para demonstrar o catálogo. Troque os dados e envie as fotos pelo painel.";
const base = { portas: 4, descricao, status: "disponivel" as Status, destaque: false };

// Preços em centavos. Dados fictícios.
export const EXEMPLOS: Exemplo[] = [
  { ...base, slug: "jeep-compass-longitude-2022", marca: "Jeep", modelo: "Compass", versao: "Longitude 1.3 Turbo", anoFabricacao: 2021, anoModelo: 2022, preco: 13490000, km: 41200, cambio: "Automático", combustivel: "Flex", carroceria: "SUV", cor: "Cinza", finalPlaca: "4", opcionais: ["Ar-condicionado digital", "Câmera de ré", "Central multimídia", "Bancos de couro", "Chave presencial", "Piloto automático"], destaque: true },
  { ...base, slug: "toyota-corolla-xei-2021", marca: "Toyota", modelo: "Corolla", versao: "XEi 2.0", anoFabricacao: 2020, anoModelo: 2021, preco: 11890000, km: 52800, cambio: "Automático", combustivel: "Flex", carroceria: "Sedã", cor: "Prata", finalPlaca: "7", opcionais: ["Ar-condicionado digital", "Câmera de ré", "Central multimídia", "Bancos de couro", "7 airbags"], destaque: true },
  { ...base, slug: "toyota-hilux-srv-2020", marca: "Toyota", modelo: "Hilux", versao: "SRV 2.8 4x4", anoFabricacao: 2020, anoModelo: 2020, preco: 18990000, km: 78500, cambio: "Automático", combustivel: "Diesel", carroceria: "Picape", cor: "Branco", finalPlaca: "1", opcionais: ["Tração 4x4", "Câmera de ré", "Capota marítima", "Central multimídia", "Controle de descida"], destaque: true },
  { ...base, slug: "chevrolet-onix-lt-2023", marca: "Chevrolet", modelo: "Onix", versao: "LT 1.0", anoFabricacao: 2022, anoModelo: 2023, preco: 7290000, km: 28900, cambio: "Manual", combustivel: "Flex", carroceria: "Hatch", cor: "Preto", finalPlaca: "9", opcionais: ["Ar-condicionado", "Direção elétrica", "Central multimídia", "6 airbags"] },
  { ...base, slug: "hyundai-hb20-comfort-2022", marca: "Hyundai", modelo: "HB20", versao: "Comfort 1.0", anoFabricacao: 2021, anoModelo: 2022, preco: 6890000, km: 36400, cambio: "Manual", combustivel: "Flex", carroceria: "Hatch", cor: "Vermelho", finalPlaca: "2", opcionais: ["Ar-condicionado", "Direção elétrica", "Vidros elétricos", "Sensor de ré"], status: "reservado" },
  { ...base, slug: "volkswagen-t-cross-highline-2021", marca: "Volkswagen", modelo: "T-Cross", versao: "Highline 1.4 TSI", anoFabricacao: 2021, anoModelo: 2021, preco: null, km: 47100, cambio: "Automático", combustivel: "Flex", carroceria: "SUV", cor: "Azul", finalPlaca: "5", opcionais: ["Teto solar", "Painel digital", "Chave presencial", "Câmera de ré", "Bancos de couro"] },
];
