import type { Metadata } from "next";
import { BotaoCookies } from "@/components/Consentimento";
import { Topo } from "@/components/Topo";
import { getConfig } from "@/lib/dados";
import { linkGeral, linkWhatsapp, telefoneLegivel } from "@/lib/formato";

export const metadata: Metadata = { title: "Política de privacidade e LGPD", description: "Quais dados a Jota Auto usa, para quê e como exercer seus direitos pela LGPD.", alternates: { canonical: "/privacidade" } };

const SECOES = [["dados", "Dados que usamos"], ["compartilhamento", "Com quem compartilhamos"], ["cookies", "Cookies"], ["prazo", "Por quanto tempo guardamos"], ["direitos", "Seus direitos"], ["contato-lgpd", "Como falar com a gente"]];

export default async function Privacidade() {
  const c = await getConfig();
  const { privacidade: p, contato: t } = c;
  const mede = !!(p.googleAnalytics || p.metaPixel);
  const empresa = p.razaoSocial || "Jota Auto";
  const email = p.emailEncarregado || t.email;
  const pedido = linkWhatsapp(t.whatsapp, "Olá! Quero fazer um pedido sobre os meus dados pessoais (LGPD).");
  return (
    <>
      <Topo whatsapp={linkGeral(c)} escuro={c.aparencia.tema === "escuro"} />
      <main id="conteudo" className="miolo politica">
        <h1><strong>Política de privacidade</strong> e LGPD</h1>
        <p className="data">Atualizada em {p.atualizadaEm.split("-").reverse().join("/")}</p>
        <div className="resumo-lgpd">
          <p><strong>Em resumo:</strong> este site não tem cadastro nem formulário. Só recebemos seus dados quando você decide falar com a gente pelo WhatsApp, pelo Instagram ou por outro canal de contato.</p>
          <p>{mede ? "Cookies de medição só são usados se você aceitar." : "Não usamos cookies de medição nem de publicidade."} Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento.</p>
        </div>
        <nav className="indice" aria-label="Nesta página">{SECOES.map(([id, n]) => <a key={id} href={`#${id}`}>{n}</a>)}</nav>

        <h2>Quem cuida dos seus dados</h2>
        <p>{empresa}{(p.cnpj || t.endereco) && ` (${[p.cnpj && `CNPJ ${p.cnpj}`, t.endereco].filter(Boolean).join(", ")})`} é a controladora dos dados tratados neste site e no atendimento. Isso significa que é a loja quem decide como e para que eles são usados, seguindo a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018, a LGPD).</p>

        <h2 id="dados">Dados que usamos</h2>
        <div className="tabela"><table>
          <thead><tr><th>Dado</th><th>Para quê</th><th>Base legal na LGPD</th></tr></thead>
          <tbody>
            <tr><td>Nome, telefone, foto de perfil e mensagens que você envia pelo WhatsApp ou Instagram, com o veículo de interesse</td><td data-l="Para quê">Responder, informar sobre o veículo e negociar</td><td data-l="Base legal">Procedimentos preliminares a um contrato, a seu pedido (art. 7º, V) e legítimo interesse (art. 7º, IX)</td></tr>
            <tr><td>Documentos e dados para compra, venda, troca ou transferência, pedidos só se o negócio avançar</td><td data-l="Para quê">Fazer o contrato, emitir documentos e transferir o veículo</td><td data-l="Base legal">Execução de contrato (art. 7º, V) e obrigação legal (art. 7º, II)</td></tr>
            <tr><td>Endereço IP, data, hora e tipo de navegador, registrados pela hospedagem do site</td><td data-l="Para quê">Manter o site no ar, proteger contra ataques e cumprir o Marco Civil da Internet</td><td data-l="Base legal">Obrigação legal (art. 7º, II) e legítimo interesse (art. 7º, IX)</td></tr>
            {mede && <tr><td>Páginas visitadas e identificadores de cookies</td><td data-l="Para quê">Medir quais veículos despertam interesse e o resultado dos anúncios</td><td data-l="Base legal">Consentimento (art. 7º, I)</td></tr>}
          </tbody>
        </table></div>
        <p>Não pedimos dados sensíveis, não vendemos dados e não tomamos decisões automatizadas sobre você. O site não é dirigido a crianças e adolescentes.</p>

        <h2 id="compartilhamento">Com quem compartilhamos</h2>
        <ul>
          <li><strong>Meta (WhatsApp e Instagram):</strong> ao tocar nos botões de contato, você sai deste site e passa a usar esses serviços, que têm políticas próprias. O link do WhatsApp leva uma mensagem pronta com o nome do veículo, e nada é enviado até você tocar em enviar.</li>
          <li><strong>Empresa de hospedagem:</strong> guarda o site e os registros de acesso.</li>
          {mede && <li><strong>{[p.googleAnalytics && "Google Analytics", p.metaPixel && "Meta Pixel"].filter(Boolean).join(" e ")}:</strong> recebem dados de navegação, somente se você aceitar os cookies de medição.</li>}
          <li><strong>Bancos, financeiras, despachantes, cartórios e órgãos de trânsito:</strong> apenas o necessário, e apenas se você seguir com um financiamento, uma compra ou uma transferência.</li>
          <li><strong>Autoridades:</strong> quando houver obrigação legal ou ordem judicial.</li>
        </ul>
        <p>Alguns desses fornecedores podem guardar dados fora do Brasil. Nesses casos, a transferência segue as regras dos artigos 33 a 36 da LGPD.</p>

        <h2 id="cookies">Cookies</h2>
        {mede ? (
          <><p>Usamos cookies de medição somente depois que você aceita. Recusar não muda nada no funcionamento do site. Sua escolha fica salva no seu navegador por seis meses e você pode mudá-la quando quiser.</p><p><BotaoCookies /></p></>
        ) : <p>Este site não grava cookies no navegador de quem visita. Só a área restrita da loja usa um cookie, necessário para manter o login da equipe.</p>}

        <h2 id="prazo">Por quanto tempo guardamos</h2>
        <p>As conversas ficam guardadas enquanto durar o atendimento e pelo tempo necessário para responder dúvidas ou defender direitos depois dele. Documentos de compra e venda seguem os prazos da legislação fiscal e civil. Depois disso, os dados são apagados ou tornados anônimos.</p>

        <h2 id="direitos">Seus direitos</h2>
        <p>O artigo 18 da LGPD garante que você pode pedir, de graça:</p>
        <ul>
          <li>a confirmação de que usamos seus dados e o acesso a eles;</li>
          <li>a correção de dados incompletos, errados ou desatualizados;</li>
          <li>a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desacordo com a lei;</li>
          <li>a portabilidade para outro fornecedor;</li>
          <li>a eliminação dos dados tratados com o seu consentimento;</li>
          <li>a informação sobre com quem compartilhamos seus dados;</li>
          <li>a informação sobre a possibilidade de não consentir e o que acontece nesse caso;</li>
          <li>a revogação do consentimento, e a oposição a um uso que descumpra a lei.</li>
        </ul>
        <p>Podemos pedir uma confirmação de identidade antes de atender, para proteger você. A declaração completa sobre os seus dados é entregue em até 15 dias, como prevê o artigo 19. Se não ficar satisfeito com a resposta, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em <a href="https://www.gov.br/anpd" target="_blank" rel="noopener">gov.br/anpd</a>.</p>

        <h2 id="contato-lgpd">Como falar com a gente</h2>
        {p.encarregado && <p><strong>Encarregado pelos dados:</strong> {p.encarregado}</p>}
        {email && <p><strong>E-mail:</strong> <a href={`mailto:${email}`}>{email}</a></p>}
        <p><strong>WhatsApp:</strong> <a href={pedido} target="_blank" rel="noopener">{telefoneLegivel(t.whatsapp)}, fazer um pedido sobre meus dados</a></p>

        <h2>Segurança e mudanças</h2>
        <p>O acesso à área restrita é protegido por senha, e as senhas são guardadas de forma cifrada. Se houver um incidente com risco relevante para você, avisaremos você e a ANPD, como manda a lei. Se esta política mudar, a nova versão aparece nesta página com a data atualizada.</p>
        {p.textoAdicional && <p className="quebra">{p.textoAdicional}</p>}
      </main>
    </>
  );
}
