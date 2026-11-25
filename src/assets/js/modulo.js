/*
 * Material de estudo (src/assets/page/modulos/*.html): troca entre os módulos.
 * Cada módulo é uma <section class="modulo-texto">; as abas e o botão "Próximo" mostram um de cada vez.
 * O módulo aberto fica no endereço (#modulo-2), para o aluno voltar onde parou.
 */
(function () {
  'use strict';

  const abas = Array.from(document.querySelectorAll('.modulo-aba'));
  const secoes = Array.from(document.querySelectorAll('.modulo-texto'));
  const area = document.querySelector('.modulo-conteudo');
  if (!abas.length || !area) return;

  function abrir(numero, rolar) {
    const n = Math.min(Math.max(Number(numero) || 1, 1), secoes.length);
    abas.forEach(function (aba, i) {
      const ativa = i === n - 1;
      aba.setAttribute('aria-selected', String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
    });
    secoes.forEach(function (secao, i) { secao.hidden = i !== n - 1; });
    if (history.replaceState) history.replaceState(null, '', '#modulo-' + n);
    if (rolar) area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () { abrir(i + 1, false); });
    // setas do teclado entre as abas
    aba.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const proxima = (i + (e.key === 'ArrowRight' ? 1 : -1) + abas.length) % abas.length;
      abrir(proxima + 1, false);
      abas[proxima].focus();
    });
  });

  document.querySelectorAll('[data-ir]').forEach(function (botao) {
    botao.addEventListener('click', function () { abrir(botao.dataset.ir, true); });
  });

  const doEndereco = (location.hash.match(/^#modulo-(\d+)$/) || [])[1];
  abrir(doEndereco || 1, false);
})();
