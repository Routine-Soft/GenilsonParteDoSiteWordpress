# Site de cursos: como está organizado

Todas as páginas (menos a inicial, `index.html`, que usa `index.css`) usam um único visual: `src/assets/css/site.css` (só tema claro, pedido do cliente).
Não coloque `<style>` nem `<script>` dentro das páginas: o funcionamento fica nos scripts de `src/assets/js/`.

| Páginas | Script | O que fazem |
|---|---|---|
| `src/assets/page/capamodulo/*.html` (capa do curso) | `acesso.js` | Objetivo do curso + formulário com a senha do estudo; abre o app ou o módulo de estudo |
| `src/assets/page/modulos/*.html` (material de estudo) | `modulo.js` | Vídeo + Módulos 1 a 4 em abas; no fim, "Fazer a prova" |
| `src/assets/page/page-racs/*.html` e `pages-cursos/*.html` | `acesso.js` | Apostila em PDF + formulário **sem senha** que registra no histórico e abre a prova |
| `src/assets/page/racs.html` e `src/provas/provas.html` | (nenhum) | Listas de RACs e de provas |
| `src/assets/acessos/*.html` (acesso à prova) | `acesso.js` | Dados do aluno + senha da prova; registra no histórico e abre a prova |
| `src/provas/*.html` (provas) | `prova.js` + `pdf.js` | Correção e comprovante em PDF |
| `src/modules/presenca.html` (lista de presença) | `presenca.js` + `pdf.js` | Comprovante de presença em PDF |

O formulário do `acesso.js` é configurado no `<main class="acesso">`: `data-destino` (página aberta no fim), `data-senha` (`prova`, `estudo` ou `nao`) e `data-registrar` (`sim` grava o início da prova no histórico).
Os dados do aluno ficam guardados no aparelho (`localStorage`: `name`, `cpf`, `empresa`, `email`, `whatsapp`) e já preenchem a página seguinte.

Senhas do estudo e da prova: painel `app.cestsegtrabalho.com.br/desenvolvedor`.

## Arquivo de uma prova

Cada prova tem só as perguntas:

```html
<main class="prova" data-nota-minima="80">
    <header class="prova-topo">... logo e <h1 class="prova-titulo">Nome da prova</h1></header>
    <form id="prova-form" class="prova-questoes" novalidate>
        <fieldset class="questao">
            <legend>Texto da pergunta</legend>
            <label class="opcao"><input type="radio" name="q1" value="errada"><span>Opção</span></label>
            <label class="opcao"><input type="radio" name="q1" value="certa"><span>Opção certa</span></label>
        </fieldset>
    </form>
</main>
```

- A resposta certa é a opção com `value="certa"` (uma por questão). O `name` muda por questão: `q1`, `q2`...
- Números das questões e letras (A, B, C...) são colocados pelo script: não escreva no texto.
- Nota mínima: `data-nota-minima` em porcentagem (padrão 80).
- Prova nova: copie uma prova existente e troque título e perguntas.

## Comprovante

Quando o aluno é aprovado, aparece o comprovante. O PDF é gerado no próprio navegador (biblioteca html2pdf.js, carregada do jsDelivr só nessa hora):
"Baixar comprovante (PDF)" baixa o arquivo direto e, nos celulares que permitem, "Enviar comprovante" abre o compartilhar (WhatsApp, e-mail...) com o PDF anexado.
Se a biblioteca não carregar, o botão abre a impressão do navegador como reserva.
Os dados vêm do `localStorage`, gravados pela página de acesso: `name`, `cpf`, `empresa`, `email` e `whatsapp`.

## Páginas de acesso (`src/assets/acessos/*.html`)

Cada página tem só:

- `<title>`: vai para o histórico do aluno, não mude sem necessidade;
- o nome do curso no `<h1 class="prova-titulo">`;
- `data-prova` no `<main>`: o link da prova.

Campos obrigatórios: nome, CPF (com dígito conferido), WhatsApp e senha. E-mail e empresa são opcionais.
Página de acesso nova: copie uma existente e troque esses três itens.

## Módulos de estudo

Cada módulo tem o vídeo (Google Drive) e quatro `<section class="modulo-texto">`. O texto é HTML comum: `<h3>` para títulos, `<p>` para parágrafos e `<ul><li>` para listas.
O botão "Fazer a prova" aponta para a página de acesso do curso.
