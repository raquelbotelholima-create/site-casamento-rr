# Site Casamento R&R

Site do casamento de Raquel & Ricardo — 08.08.2026.

## Como publicar pelo GitHub + Netlify

1. Suba todos os arquivos deste projeto para o repositório `site-casamento-rr`.
2. No Netlify, clique em **Add new site > Import an existing project**.
3. Escolha **GitHub** e selecione o repositório.
4. Em configurações de build, deixe vazio:
   - Build command: vazio
   - Publish directory: `.`
5. Clique em **Deploy site**.

## Lista de presentes

O arquivo `script.js` já está apontando para o Apps Script informado pela Raq.

A planilha precisa ter as colunas:

`id | nome | categoria | descricao | status | reservado_por | data_reserva`

Use o arquivo `presentes_base.csv` para copiar os itens iniciais para a planilha.

Status disponível: `disponivel`
Status reservado: `reservado`
