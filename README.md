# PosicionAI

Landing page estática em português. Para visualizar no computador, extraia o ZIP e abra `index.html`.

## Conectar os pagamentos

Em `config.js`, preencha os três campos com os links HTTPS do seu provedor de pagamento.

| Campo | Checkout | Onde aparece |
| --- | --- | --- |
| `checkoutBasico` | Básico por R$ 10,00 | Continuar com o Básico na comparação de planos |
| `checkoutPremium` | Premium por R$ 27,00 | Botão do cartão Premium |
| `checkoutEspecial` | Premium por R$ 19,90 | Upgrade ao escolher o Básico e presente de saída |

Cadastre os três preços no seu provedor e vincule a oferta especial à mesma entrega do Premium. Os links estão vazios para você preencher. Enquanto um link estiver vazio ou inválido, o botão correspondente exibe um aviso de indisponibilidade.

## Oferta apresentada

O Básico entrega apenas o pack reduzido de comandos. O Premium inclui o banco completo com mais de 100 comandos e exemplos, além dos quatro bônus — o Assistente de Ensaio, o Guia Anti-Cara-de-IA, o roteiro Comece em 5 Minutos e o Checklist das 12 Fotos Essenciais. A página anuncia 12 meses de acesso e 7 dias de garantia. Confira se a entrega no checkout corresponde a essa divisão.

## Publicar no GitHub e na Vercel

1. Extraia o ZIP e envie seu conteúdo para a raiz do repositório. Deixe `index.html` no primeiro nível, junto de `config.js`, `pagina.js`, `estilo.css` e das pastas de imagens e fontes.
2. Importe o repositório na Vercel como projeto estático, com o preset **Other** e a raiz do repositório como diretório do projeto. As configurações de saída estão em `vercel.json`.
3. Publique e confira se cada botão leva à oferta e ao valor corretos na plataforma de pagamento.

## Testar os pop-ups

- Escolha o plano Básico ou acrescente `?popup=1` ao endereço para conferir a comparação. A visitante pode manter o Básico por R$ 10 ou escolher o Premium por R$ 19,90.
- Acrescente `?presente=1` para abrir o presente diretamente. Três toques revelam o Premium por R$ 19,90.
- O presente automático aparece uma vez por aba/sessão. No computador, é acionado ao levar o cursor para fora do topo. No celular, também pode aparecer ao rolar de volta ao início. Após interação com a página, há suporte ao primeiro Voltar quando o navegador permite. O fechamento da aba é controlado pelo navegador.
- Para uma nova visita de teste independente, abra outra sessão privada.

