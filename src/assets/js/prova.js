/*
 * Script único das provas online (src/provas/*.html).
 *
 * Cada prova tem só as perguntas: <fieldset class="questao"> com as opções em
 * <input type="radio" value="certa|errada">. Este arquivo cuida de:
 *  - mostrar o aluno (nome e CPF salvos na página de acesso) e o progresso;
 *  - corrigir a prova (nota mínima em data-nota-minima, padrão 80%);
 *  - montar o comprovante; o PDF (baixar ou enviar pelo celular) sai de pdf.js,
 *    que a página da prova carrega antes deste arquivo.
 */
(function () {
  'use strict';

  const WHATSAPP = '5521973561012';
  const LINKS = {
    orcamento: 'https://api.whatsapp.com/send?phone=' + WHATSAPP + '&text=Quero%20Solicitar%20Or%C3%A7amento',
    certificado: 'https://wa.me/' + WHATSAPP + '?text=Vi%20no%20site%2C%20quero%20fazer%20pagamento%20do%20certificado!',
    cursos: 'https://cestsegtrabalho.com.br/',
  };
  const LOGO = '/src/assets/img/logo.png';
  const LETRAS = 'ABCDEFGH';

  const prova = document.querySelector('.prova');
  const form = document.getElementById('prova-form');
  if (!prova || !form) return;

  const questoes = Array.from(form.querySelectorAll('.questao'));
  const notaMinima = Number(prova.dataset.notaMinima) || 80;
  const acertosMinimos = Math.ceil((questoes.length * notaMinima) / 100);
  const tituloProva = prova.querySelector('.prova-titulo').textContent.trim();

  // ---------- utilitários ----------
  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function lerLocal(chave) {
    try {
      const valor = localStorage.getItem(chave);
      return valor && valor !== 'null' && valor !== 'undefined' ? valor.trim() : '';
    } catch (e) {
      return '';
    }
  }

  function formatarCPF(cpf) {
    const numeros = cpf.replace(/\D/g, '');
    if (numeros.length !== 11) return cpf;
    return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  function formatarTelefone(tel) {
    const n = tel.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (n.length === 11) return n.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    if (n.length === 10) return n.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return tel;
  }

  function el(tag, classe, html) {
    const node = document.createElement(tag);
    if (classe) node.className = classe;
    if (html != null) node.innerHTML = html;
    return node;
  }

  const aluno = {
    nome: lerLocal('name'),
    cpf: formatarCPF(lerLocal('cpf')),
    empresa: lerLocal('empresa'),
    data: lerLocal('dataAluno'),
    email: lerLocal('email'),
    whatsapp: formatarTelefone(lerLocal('whatsapp')),
  };

  // ---------- montagem da tela ----------
  const topo = prova.querySelector('.prova-topo');
  if (aluno.nome || aluno.cpf) {
    const info = el('p', 'prova-aluno');
    info.innerHTML =
      '<span>' + escapar(aluno.nome || 'Aluno(a)') + '</span>' +
      (aluno.cpf ? '<span class="prova-aluno-cpf">CPF ' + escapar(aluno.cpf) + '</span>' : '');
    topo.appendChild(info);
  }
  topo.appendChild(el('p', 'prova-regra',
    questoes.length + ' questões · nota mínima ' + notaMinima + '% (' + acertosMinimos + ' acertos)'));

  questoes.forEach(function (questao, i) {
    const legenda = questao.querySelector('legend');
    legenda.innerHTML = '<span class="questao-numero">' + (i + 1) + '</span><span>' + legenda.innerHTML + '</span>';
    questao.querySelectorAll('.opcao').forEach(function (opcao, j) {
      opcao.insertBefore(el('span', 'opcao-letra', LETRAS[j]), opcao.querySelector('span'));
    });
  });

  const acoes = el('div', 'prova-acoes');
  acoes.innerHTML =
    '<p class="prova-progresso" aria-live="polite"></p>' +
    '<p class="prova-aviso" role="alert" hidden></p>' +
    '<button type="submit" class="botao botao-principal botao-grande">Finalizar prova</button>';
  form.appendChild(acoes);

  const resultado = el('section', 'resultado');
  resultado.hidden = true;
  resultado.setAttribute('aria-live', 'polite');
  prova.appendChild(resultado);

  const progresso = acoes.querySelector('.prova-progresso');
  const aviso = acoes.querySelector('.prova-aviso');

  function marcada(questao) {
    return questao.querySelector('input:checked');
  }

  function atualizarProgresso() {
    const feitas = questoes.filter(marcada).length;
    progresso.textContent = 'Respondidas: ' + feitas + ' de ' + questoes.length;
    if (feitas === questoes.length) aviso.hidden = true;
  }
  atualizarProgresso();

  form.addEventListener('change', function (evento) {
    const questao = evento.target.closest('.questao');
    if (questao) questao.classList.remove('questao-pendente');
    atualizarProgresso();
  });

  // ---------- correção ----------
  form.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const pendentes = questoes.filter(function (q) { return !marcada(q); });
    if (pendentes.length) {
      pendentes.forEach(function (q) { q.classList.add('questao-pendente'); });
      aviso.textContent = pendentes.length === 1
        ? 'Falta responder 1 questão. Ela está destacada acima.'
        : 'Faltam ' + pendentes.length + ' questões para responder. Elas estão destacadas acima.';
      aviso.hidden = false;
      pendentes[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const respostas = questoes.map(function (questao, i) {
      const escolhida = marcada(questao);
      const certa = questao.querySelector('input[value="certa"]');
      const acertou = escolhida === certa;
      escolhida.closest('.opcao').classList.add(acertou ? 'opcao-certa' : 'opcao-errada');
      questao.classList.add(acertou ? 'questao-certa' : 'questao-errada');
      return {
        numero: i + 1,
        pergunta: questao.querySelector('legend span:last-child').textContent.trim(),
        respostaAluno: escolhida.closest('.opcao').querySelector('span:last-child').textContent.trim(),
        respostaCerta: certa.closest('.opcao').querySelector('span:last-child').textContent.trim(),
        acertou: acertou,
      };
    });

    form.querySelectorAll('input').forEach(function (input) { input.disabled = true; });
    acoes.hidden = true;
    form.classList.add('prova-corrigida');

    const acertos = respostas.filter(function (r) { return r.acertou; }).length;
    const nota = Math.round((acertos / questoes.length) * 100);
    const aprovado = acertos >= acertosMinimos;
    const quando = new Date();

    mostrarResultado({ respostas: respostas, acertos: acertos, nota: nota, aprovado: aprovado, quando: quando });
  });

  function mostrarResultado(r) {
    const primeiroNome = aluno.nome ? aluno.nome.split(/\s+/)[0] : '';
    const placar = 'Você acertou <strong>' + r.acertos + ' de ' + questoes.length + '</strong> questões (' + r.nota + '%).';

    if (r.aprovado) {
      resultado.className = 'resultado resultado-aprovado';
      resultado.innerHTML =
        '<div class="resultado-cartao">' +
          '<div class="resultado-icone" aria-hidden="true">✓</div>' +
          '<h2>Parabéns' + (primeiroNome ? ', ' + escapar(primeiroNome) : '') + '! Você foi aprovado(a).</h2>' +
          '<p>' + placar + '</p>' +
          '<p>Não precisa fazer mais nada: você já está registrado(a).</p>' +
          '<div class="resultado-botoes">' +
            '<button type="button" class="botao botao-principal botao-grande" data-acao="baixar">Baixar comprovante (PDF)</button>' +
            '<button type="button" class="botao botao-grande" data-acao="enviar" hidden>Enviar comprovante (WhatsApp, e-mail...)</button>' +
            '<p class="resultado-status" role="status" hidden></p>' +
            '<a class="botao botao-destaque" href="' + LINKS.certificado + '" target="_blank" rel="noopener">Pagamento de certificado e reciclagem</a>' +
            '<a class="botao" href="' + LINKS.orcamento + '" target="_blank" rel="noopener">Solicitar orçamento</a>' +
            '<a class="botao botao-texto" href="' + LINKS.cursos + '">Voltar aos cursos</a>' +
          '</div>' +
          '<p class="resultado-dica">Envie o comprovante para a sua empresa.</p>' +
        '</div>' +
        '<p class="comprovante-rotulo">Prévia do comprovante</p>' +
        '<div class="comprovante-moldura">' + montarComprovante(r) + '</div>';
      prepararBotoesPDF();
    } else {
      resultado.className = 'resultado resultado-reprovado';
      resultado.innerHTML =
        '<div class="resultado-cartao">' +
          '<div class="resultado-icone" aria-hidden="true">✗</div>' +
          '<h2>Você ainda não atingiu a nota mínima.</h2>' +
          '<p>' + placar + ' Para ser aprovado(a), precisa de ' + notaMinima + '% (' + acertosMinimos + ' acertos).</p>' +
          '<p>As respostas erradas estão marcadas em vermelho. Revise e faça a prova de novo.</p>' +
          '<div class="resultado-botoes">' +
            '<button type="button" class="botao botao-principal botao-grande" data-acao="refazer">Refazer prova</button>' +
            '<a class="botao botao-texto" href="' + LINKS.cursos + '">Voltar aos cursos</a>' +
          '</div>' +
        '</div>';
      resultado.querySelector('[data-acao="refazer"]').addEventListener('click', function () {
        window.scrollTo(0, 0);
        window.location.reload();
      });
    }

    resultado.hidden = false;
    resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- PDF do comprovante (src/assets/js/pdf.js) ----------
  function nomeArquivo() {
    const limpar = window.CestPDF.limparNome;
    return 'Comprovante-' + limpar(tituloProva.replace(/^prova\s+/i, '')) + (aluno.nome ? '-' + limpar(aluno.nome) : '') +
      (aluno.cpf ? '-CPF-' + aluno.cpf.replace(/\D/g, '') : '') + '.pdf';
  }

  function prepararBotoesPDF() {
    window.CestPDF.ligarBotoes({
      elemento: document.getElementById('comprovante'),
      nomeArquivo: nomeArquivo(),
      baixar: resultado.querySelector('[data-acao="baixar"]'),
      enviar: resultado.querySelector('[data-acao="enviar"]'),
      status: resultado.querySelector('.resultado-status'),
      textoEnvio: 'Comprovante da prova ' + tituloProva + (aluno.nome ? ' de ' + aluno.nome : '') + '.',
    });
  }

  // ---------- comprovante ----------
  function campo(rotulo, valor) {
    return '<div class="comp-campo"><dt>' + rotulo + '</dt><dd>' + (valor ? escapar(valor) : '<span class="comp-vazio">Não informado</span>') + '</dd></div>';
  }

  function montarComprovante(r) {
    const data = r.quando.toLocaleDateString('pt-BR');
    const hora = r.quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const erros = r.respostas.filter(function (x) { return !x.acertou; }).length;

    const linhas = r.respostas.map(function (x) {
      return '<li class="comp-questao ' + (x.acertou ? 'comp-acerto' : 'comp-erro') + '">' +
        '<span class="comp-marca" aria-hidden="true">' + (x.acertou ? '✓' : '✗') + '</span>' +
        '<div>' +
          '<p class="comp-pergunta"><strong>' + x.numero + '.</strong> ' + escapar(x.pergunta) + '</p>' +
          '<p class="comp-resposta">Resposta do aluno: ' + escapar(x.respostaAluno) +
            ' <em>(' + (x.acertou ? 'correta' : 'incorreta') + ')</em></p>' +
          (x.acertou ? '' : '<p class="comp-resposta comp-correta">Resposta correta: ' + escapar(x.respostaCerta) + '</p>') +
        '</div>' +
      '</li>';
    }).join('');

    return '<article class="comprovante" id="comprovante">' +
      '<header class="comp-topo">' +
        '<img src="' + LOGO + '" alt="CESTSEG Trabalho">' +
        '<div class="comp-emissor">' +
          '<strong>CEST Segurança do Trabalho</strong>' +
          '<span>cestsegtrabalho.com.br</span>' +
          '<span>WhatsApp ' + formatarTelefone(WHATSAPP) + '</span>' +
        '</div>' +
      '</header>' +

      '<div class="comp-faixa">' +
        '<h2>Comprovante de realização de prova</h2>' +
        '<span class="comp-situacao">Aprovado(a)</span>' +
      '</div>' +

      '<p class="comp-declaracao">Declaramos que <strong>' + escapar(aluno.nome || 'o(a) aluno(a)') + '</strong>' +
        (aluno.cpf ? ', CPF <strong>' + escapar(aluno.cpf) + '</strong>,' : '') +
        ' realizou a prova disponibilizada <strong>' + escapar(tituloProva) + '</strong> em ' + data + ', às ' + hora +
        ', e foi <strong>aprovado(a)</strong> com ' + r.nota + '% de acertos.</p>' +

      '<div class="comp-blocos">' +
        '<section class="comp-bloco"><h3>Dados do aluno</h3><dl>' +
          campo('Nome', aluno.nome) +
          campo('CPF', aluno.cpf) +
          campo('Empresa', aluno.empresa) +
          campo('Data', aluno.data) +
          campo('E-mail', aluno.email) +
          campo('WhatsApp', aluno.whatsapp) +
        '</dl></section>' +
        '<section class="comp-bloco"><h3>Resultado</h3><dl>' +
          campo('Prova', tituloProva) +
          campo('Data e hora', data + ' às ' + hora) +
          campo('Acertos', r.acertos + ' de ' + questoes.length + (erros ? ' (' + erros + (erros === 1 ? ' erro)' : ' erros)') : '')) +
          campo('Nota', r.nota + '% (mínima ' + notaMinima + '%)') +
          campo('Situação', 'Aprovado(a)') +
        '</dl></section>' +
      '</div>' +

      '<section class="comp-respostas"><h3>Questões da prova</h3><ol>' + linhas + '</ol></section>' +

      '<footer class="comp-rodape">' +
        '<div class="comp-assinaturas">' +
          '<div><span></span>Assinatura do(a) aluno(a)</div>' +
          '<div><span></span>Visto da empresa</div>' +
        '</div>' +
        '<p>Documento gerado automaticamente pelo sistema de provas online da CEST Segurança do Trabalho em ' + data + ' às ' + hora + '.</p>' +
      '</footer>' +
    '</article>';
  }
})();
