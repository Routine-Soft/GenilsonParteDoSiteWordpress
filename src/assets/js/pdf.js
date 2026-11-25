/*
 * Gera PDF de um comprovante no próprio navegador (html2pdf.js) e liga os botões
 * "Baixar" e "Enviar" (compartilhar do celular). Usado pela prova e pela lista de presença.
 *
 * Uso: CestPDF.ligarBotoes({ elemento, nomeArquivo, baixar, enviar, status, textoEnvio })
 * O elemento é copiado com a classe .comp-a4 (largura fixa de A4, veja site.css).
 */
(function () {
  'use strict';

  const HTML2PDF = 'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js';
  let biblioteca = null;

  function carregar() {
    if (window.html2pdf) return Promise.resolve();
    if (!biblioteca) {
      biblioteca = new Promise(function (ok, falha) {
        const script = document.createElement('script');
        script.src = HTML2PDF;
        script.onload = ok;
        script.onerror = function () { biblioteca = null; falha(new Error('Biblioteca do PDF não carregou')); };
        document.head.appendChild(script);
      });
    }
    return biblioteca;
  }

  // Texto seguro para nome de arquivo: sem acento, sem símbolo, com hífens
  function limparNome(texto) {
    return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^\w\s-]/g, ' ').trim().replace(/[\s-]+/g, '-');
  }

  async function gerar(elemento, nomeArquivo) {
    await carregar();
    const area = document.createElement('div');
    area.className = 'comp-pdf-area';
    area.setAttribute('aria-hidden', 'true');
    const copia = elemento.cloneNode(true);
    copia.removeAttribute('id');
    copia.classList.add('comp-a4');
    area.appendChild(copia);
    document.body.appendChild(area);
    try {
      return await window.html2pdf().set({
        margin: [12, 12, 12, 12],
        filename: nomeArquivo,
        image: { type: 'jpeg', quality: 0.95 },
        // scrollX/scrollY: sem isso o PDF sai em branco quando a página está rolada
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css'], avoid: ['.comp-questao', '.comp-rodape', '.comp-bloco'] },
      }).from(copia).outputPdf('blob');
    } finally {
      area.remove();
    }
  }

  function baixarArquivo(blob, nomeArquivo) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  // Reserva: se o PDF não puder ser gerado, a impressão do navegador usa o layout A4
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('.comprovante').forEach(function (c) { c.classList.add('comp-a4'); });
  });
  window.addEventListener('afterprint', function () {
    document.querySelectorAll('.comprovante').forEach(function (c) {
      if (!c.closest('.comp-pdf-area')) c.classList.remove('comp-a4');
    });
  });

  function ligarBotoes(opcoes) {
    const botaoBaixar = opcoes.baixar;
    const botaoEnviar = opcoes.enviar;
    const status = opcoes.status;
    const textoBaixar = botaoBaixar.textContent;
    let arquivo = null;

    function avisar(texto) {
      if (!status) return;
      status.textContent = texto || '';
      status.hidden = !texto;
    }

    // já começa a gerar, para o clique ser na hora
    const pdfPronto = gerar(opcoes.elemento, opcoes.nomeArquivo).then(function (blob) {
      arquivo = new File([blob], opcoes.nomeArquivo, { type: 'application/pdf' });
      if (botaoEnviar && navigator.canShare && navigator.canShare({ files: [arquivo] })) botaoEnviar.hidden = false;
      return blob;
    });
    pdfPronto.catch(function () { /* tratado no clique */ });

    botaoBaixar.addEventListener('click', async function () {
      botaoBaixar.disabled = true;
      botaoBaixar.textContent = 'Gerando o PDF...';
      try {
        baixarArquivo(await pdfPronto, opcoes.nomeArquivo);
        avisar('Comprovante baixado. Ele está na pasta Downloads do aparelho.');
      } catch (e) {
        avisar('Não foi possível gerar o PDF. Abrimos a impressão: escolha “Salvar como PDF”.');
        window.print();
      }
      botaoBaixar.disabled = false;
      botaoBaixar.textContent = textoBaixar;
    });

    if (botaoEnviar) {
      botaoEnviar.addEventListener('click', async function () {
        try {
          await navigator.share({ files: [arquivo], title: 'Comprovante', text: opcoes.textoEnvio || '' });
        } catch (e) {
          if (e && e.name !== 'AbortError') avisar('Não foi possível abrir o compartilhar. Use o botão “Baixar comprovante”.');
        }
      });
    }
  }

  window.CestPDF = { gerar: gerar, ligarBotoes: ligarBotoes, limparNome: limparNome };
})();
