/** Conteúdo de `../portaisnovo/Interno/Documentacao/XML-Exemplo.xml`, exibido em `/integracao-xml`. */
export const XML_EXAMPLE = `<?xml version='1.0' encoding='UTF-8'?>
<Carga xmlns:xsi='http://www.w3.org/2001/XMLSchema-instance' xmlns:xsd='http://www.w3.org/2001/XMLSchema'>
<Imoveis>
  <Imovel>
    <CodigoImovel>1</CodigoImovel>
    <TipoImovel>Apartamento</TipoImovel>
    <Cidade>Petrópolis</Cidade>
    <Bairro>Itaipava</Bairro>
    <UF>RJ</UF>
    <QtdDormitorios>3</QtdDormitorios>
    <QtdBanheiros>1</QtdBanheiros>
    <QtdSuites>1</QtdSuites>
    <QtdVagas>1</QtdVagas>
    <AreaUtil>300</AreaUtil>
    <AreaTotal>800</AreaTotal>
    <PrecoVenda>1500000</PrecoVenda>
    <PrecoLocacao>2000</PrecoLocacao>
    <PrecoLocacaoTemporada>40000</PrecoLocacaoTemporada>
    <DestaquePortal>1</DestaquePortal>
    <InfraEstruturaImovel>Piscina;Sauna seca;Play ground;Churrasqueira;Garagem;Casa de hóspedes;Portão eletrônico;</InfraEstruturaImovel>
    <DentroCondominio>1</DentroCondominio>
    <InfraEstruturaCondominio>Campo de futebol;Piscina;</InfraEstruturaCondominio>
    <Taxas>
      <Taxa>
        <TaxaValor>167</TaxaValor>
        <TaxaDescricao>IPTU</TaxaDescricao>
        <TaxaObs>Iptu R$ 2.000 ano</TaxaObs>
      </Taxa>
      <Taxa>
        <TaxaValor>1000</TaxaValor>
        <TaxaDescricao>Caseiro</TaxaDescricao>
      </Taxa>
    </Taxas>
    <Observacao>
      <![CDATA[
        Descrição Imóvel
      ]]>
    </Observacao>
    <Fotos>
      <Foto>
        <URLArquivo>http://www.petropolisimoveis.com.br/Upload/Imovel-cod-1-foto1.jpg</URLArquivo>
        <Principal>1</Principal>
      </Foto>
      <Foto>
        <URLArquivo>http://www.petropolisimoveis.com.br/Upload/Imovel-cod-1-foto2.jpg</URLArquivo>
        <Principal>0</Principal>
      </Foto>
    </Fotos>
  </Imovel>
  <Imovel>
    <CodigoImovel>2</CodigoImovel>
    <TipoImovel>Casa</TipoImovel>
    <Cidade>Petrópolis</Cidade>
    <Bairro>Itaipava</Bairro>
    <UF>RJ</UF>
    <QtdDormitorios>3</QtdDormitorios>
    <QtdBanheiros>1</QtdBanheiros>
    <QtdSuites>0</QtdSuites>
    <QtdVagas>1</QtdVagas>
    <AreaUtil>300</AreaUtil>
    <AreaTotal>800</AreaTotal>
    <PrecoVenda>1500000</PrecoVenda>
    <PrecoLocacao>2000</PrecoLocacao>
    <PrecoLocacaoTemporada>40000</PrecoLocacaoTemporada>
    <DestaquePortal>0</DestaquePortal>
    <InfraEstruturaImovel>Piscina;Sauna seca;Play ground;Churrasqueira;Garagem;Casa de hóspedes;Portão eletrônico;</InfraEstruturaImovel>
    <DentroCondominio>1</DentroCondominio>
    <InfraEstruturaCondominio>Campo de futebol;Piscina;</InfraEstruturaCondominio>
    <Taxas>
      <Taxa>
        <TaxaValor>167</TaxaValor>
        <TaxaDescricao>IPTU</TaxaDescricao>
        <TaxaObs>Iptu R$ 2.000 ano</TaxaObs>
      </Taxa>
      <Taxa>
        <TaxaValor>1000</TaxaValor>
        <TaxaDescricao>Caseiro</TaxaDescricao>
      </Taxa>
    </Taxas>
    <Observacao>
      <![CDATA[
        Descrição Imóvel
      ]]>
    </Observacao>
    <Fotos>
      <Foto>
        <URLArquivo>http://www.petropolisimoveis.com.br/Upload/Imovel-cod-1-foto1.jpg</URLArquivo>
        <Principal>1</Principal>
      </Foto>
      <Foto>
        <URLArquivo>http://www.petropolisimoveis.com.br/Upload/Imovel-cod-1-foto2.jpg</URLArquivo>
        <Principal>0</Principal>
      </Foto>
    </Fotos>
  </Imovel>
</Imoveis>
</Carga>`;

export interface XmlField {
  element: string;
  required: "Sim" | "Não" | "Sim *" | "Sim **";
  format: string;
  isNew?: boolean;
  child?: boolean;
}

/** Estrutura do XML (paridade com a tabela de `DocumentacaoPortal.php`). */
export const XML_FIELDS: XmlField[] = [
  { element: "CodigoImovel", required: "Sim", format: "Número inteiro. Código único do imóvel no sistema do cliente." },
  { element: "TipoImovel", required: "Sim", format: "Máx. 150 caracteres. Use um dos valores aceitos listados abaixo." },
  { element: "Cidade", required: "Sim", format: "Máx. 150 caracteres. Use um dos valores aceitos listados abaixo." },
  { element: "Bairro", required: "Sim", format: "Máx. 150 caracteres. Use um dos valores aceitos listados abaixo." },
  { element: "UF", required: "Sim", format: "Sigla do estado. Ex.: RJ" },
  { element: "QtdDormitorios", required: "Não", format: "Número inteiro. Caso não tenha, informar 0." },
  { element: "QtdBanheiros", required: "Não", format: "Número inteiro. Caso não tenha, informar 0." },
  { element: "QtdSuites", required: "Não", format: "Número inteiro. Quantidade de suítes. Caso não tenha, informar 0.", isNew: true },
  { element: "QtdVagas", required: "Não", format: "Número inteiro. Caso não tenha, informar 0." },
  { element: "AreaUtil", required: "Não", format: "Número inteiro (m²). Caso não tenha, informar 0." },
  { element: "AreaTotal", required: "Não", format: "Número inteiro (m²). Caso não tenha, informar 0." },
  { element: "PrecoVenda", required: "Sim *", format: "Número inteiro, sem pontos, vírgulas ou R$. Ex.: 1500000" },
  { element: "PrecoLocacao", required: "Sim *", format: "Número inteiro, sem pontos, vírgulas ou R$. Ex.: 2000" },
  { element: "PrecoLocacaoTemporada", required: "Sim *", format: "Número inteiro, sem pontos, vírgulas ou R$. Ex.: 40000" },
  { element: "DestaquePortal", required: "Não", format: "0 = sem destaque (padrão), 1 = destaque, 2 = super destaque. A quantidade disponível depende do plano.", isNew: true },
  { element: "InfraEstruturaImovel", required: "Não", format: "Texto com itens separados por ponto e vírgula. Ex.: Piscina;Sauna;Churrasqueira;" },
  { element: "DentroCondominio", required: "Sim", format: "0 ou 1 — 1 para imóvel dentro de condomínio e 0 para fora." },
  { element: "InfraEstruturaCondominio", required: "Não", format: "Texto com itens separados por ponto e vírgula. Ex.: Portaria 24h;Piscina;" },
  { element: "Taxas", required: "Não", format: "Lista de <Taxa>. Quando presente, TaxaValor e TaxaDescricao são obrigatórios." },
  { element: "TaxaValor", required: "Sim **", format: "Valor da taxa, número inteiro.", child: true },
  { element: "TaxaDescricao", required: "Sim **", format: "Nome da taxa. Ex.: IPTU", child: true },
  { element: "TaxaObs", required: "Não", format: "Observação sobre a taxa.", child: true },
  { element: "Observacao", required: "Sim", format: "Descrição do imóvel. O conteúdo deve estar entre <![CDATA[ ... ]]>." },
  { element: "Fotos", required: "Não", format: "Lista de <Foto>. Quando presente, URLArquivo e Principal são obrigatórios." },
  { element: "URLArquivo", required: "Sim **", format: "Máx. 300 caracteres. URL completa da imagem. Ex.: https://www.site.com.br/Upload/foto1.jpg", child: true },
  { element: "Principal", required: "Sim **", format: "0 ou 1 — a foto com valor 1 será a capa do imóvel.", child: true },
];
