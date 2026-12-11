# Biblioteca Premium PosicionAI

Biblioteca estática em português com 100 prompts, dez categorias ilustradas e três materiais complementares. Abra `index.html` para visualizar. Um servidor local ou HTTPS libera o fluxo padrão de cópia pela área de transferência.

## Importar na Lovable

1. No painel da Lovable, clique em **+** e escolha **Import project to Lovable**.
2. Selecione **Upload code**, envie este ZIP e clique em **Start import**.
3. Na prévia da Lovable, confira as categorias, os downloads e os materiais na seção Bônus.

[Documentação da importação por ZIP](https://docs.lovable.dev/features/projects/import-project)

## Liberar os links do Drive

Edite `config.js`. Preencha os campos `checklist`, `roteiro` e `guia` com URLs HTTPS compartilhadas com suas compradoras. Os botões ficam desativados até receber os endereços. Os três arquivos em `materiais/` já podem ser baixados da biblioteca ou enviados ao Drive.

## Arquivos principais

- `index.html` e `estilo.css` contêm a interface.
- `prompts.js` contém as dez categorias e os cem comandos.
- `biblioteca.js` contém busca, personalização, cópia e downloads.

O código é uma biblioteca estática. Caso a entrega exija acesso exclusivo por compra, publique dentro da área de membros ou configure a autenticação e a autorização no ambiente de hospedagem antes de liberar a URL.
