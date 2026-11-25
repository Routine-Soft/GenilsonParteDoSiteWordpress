/*
 * Lista de presença (src/modules/presenca.html): confere os dados e monta o comprovante
 * de presença, que o aluno baixa em PDF ou envia pelo celular (pdf.js).
 */
(function () {
  'use strict';

  const form = document.getElementById('presenca-form');
  const resultado = document.getElementById('presenca-resultado');
  if (!form || !resultado) return;

  const campos = {
    nome: document.getElementById('presenca-nome'),
    cpf: document.getElementById('presenca-cpf'),
    empresa: document.getElementById('presenca-empresa'),
    treinamento: document.getElementById('presenca-treinamento'),
    carga: document.getElementById('presenca-carga'),
    data: document.getElementById('presenca-data'),
  };

  function escapar(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function soNumeros(valor) {
    return String(valor || '').replace(/\D/g, '');
  }

  function mascaraCPF(valor) {
    return soNumeros(valor).slice(0, 11)
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }

  function cpfValido(cpf) {
    const n = soNumeros(cpf);
    if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
    for (let t = 9; t < 11; t++) {
      let soma = 0;
      for (let i = 0; i < t; i++) soma += Number(n[i]) * (t + 1 - i);
      if (((soma * 10) % 11) % 10 !== Number(n[t])) return false;
    }
    return true;
  }

  function lerLocal(chave) {
    try {
      const v = localStorage.getItem(chave);
      return v && v !== 'null' && v !== 'undefined' ? v : '';
    } catch (e) {
      return '';
    }
  }

  // já preenche com o que o aluno digitou antes neste aparelho, e a data de hoje
  campos.nome.value = lerLocal('name');
  campos.cpf.value = mascaraCPF(lerLocal('cpf'));
  campos.empresa.value = lerLocal('empresa');
  const hoje = new Date();
  campos.data.value = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0') + '-' + String(hoje.getDate()).padStart(2, '0');

  campos.cpf.addEventListener('input', function () { campos.cpf.value = mascaraCPF(campos.cpf.value); });

  function mostrarErro(campo, mensagem) {
    const caixa = campo.closest('.campo');
    const erro = caixa.querySelector('.campo-erro');
    caixa.classList.toggle('campo-invalido', Boolean(mensagem));
    campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
    erro.textContent = mensagem || '';
    erro.hidden = !mensagem;
  }

  Object.keys(campos).forEach(function (chave) {
    campos[chave].addEventListener('input', function () {
      if (campos[chave].closest('.campo').classList.contains('campo-invalido')) mostrarErro(campos[chave], '');
    });
  });

  function validar() {
    const erros = [
      [campos.nome, campos.nome.value.trim().length < 3 ? 'Digite seu nome completo.' : ''],
      [campos.cpf, !cpfValido(campos.cpf.value) ? 'CPF inválido. Confira os 11 números.' : ''],
      [campos.treinamento, !campos.treinamento.value.trim() ? 'Digite o nome do treinamento.' : ''],
      [campos.carga, !campos.carga.value.trim() ? 'Digite a carga horária.' : ''],
      [campos.data, !campos.data.value ? 'Escolha a data.' : ''],
    ];
    erros.forEach(function (par) { mostrarErro(par[0], par[1]); });
    const primeiro = erros.find(function (par) { return par[1]; });
    if (primeiro) primeiro[0].focus();
    return !primeiro;
  }

  function campo(rotulo, valor) {
    return '<div class="comp-campo"><dt>' + rotulo + '</dt><dd>' +
      (valor ? escapar(valor) : '<span class="comp-vazio">Não informado</span>') + '</dd></div>';
  }

  function montarComprovante(d) {
    const agora = new Date();
    const gerado = agora.toLocaleDateString('pt-BR') + ' às ' + agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return '<article class="comprovante" id="comprovante">' +
      '<header class="comp-topo">' +
        '<img src="/src/assets/img/logo.png" alt="CESTSEG Trabalho">' +
        '<div class="comp-emissor"><strong>CEST Segurança do Trabalho</strong><span>cestsegtrabalho.com.br</span><span>WhatsApp (21) 97356-1012</span></div>' +
      '</header>' +
      '<div class="comp-faixa"><h2>Comprovante de presença</h2><span class="comp-situacao">Presente</span></div>' +
      '<p class="comp-declaracao">Declaramos que <strong>' + escapar(d.nome) + '</strong>, CPF <strong>' + escapar(d.cpf) +
        '</strong>, esteve presente no treinamento <strong>' + escapar(d.treinamento) + '</strong>, com carga horária de <strong>' +
        escapar(d.carga) + '</strong>, em ' + escapar(d.data) + '.</p>' +
      '<div class="comp-blocos">' +
        '<section class="comp-bloco"><h3>Dados do aluno</h3><dl>' +
          campo('Nome', d.nome) + campo('CPF', d.cpf) + campo('Empresa', d.empresa) +
        '</dl></section>' +
        '<section class="comp-bloco"><h3>Treinamento</h3><dl>' +
          campo('Curso', d.treinamento) + campo('Carga horária', d.carga) + campo('Data', d.data) +
        '</dl></section>' +
      '</div>' +
      '<footer class="comp-rodape">' +
        '<div class="comp-assinaturas"><div><span></span>Assinatura do(a) aluno(a)</div><div><span></span>Visto da empresa</div></div>' +
        '<p>Documento gerado pelo site da CEST Segurança do Trabalho em ' + gerado + '.</p>' +
      '</footer>' +
    '</article>';
  }

  form.addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (!validar()) return;

    const partes = campos.data.value.split('-');
    const dados = {
      nome: campos.nome.value.trim().replace(/\s+/g, ' '),
      cpf: campos.cpf.value,
      empresa: campos.empresa.value.trim(),
      treinamento: campos.treinamento.value.trim(),
      carga: campos.carga.value.trim(),
      data: partes[2] + '/' + partes[1] + '/' + partes[0],
    };
    try {
      localStorage.setItem('name', dados.nome);
      localStorage.setItem('cpf', dados.cpf);
      localStorage.setItem('empresa', dados.empresa);
    } catch (e) { /* sem localStorage: segue sem guardar */ }

    document.getElementById('presenca-comprovante').innerHTML = montarComprovante(dados);
    form.hidden = true;
    resultado.hidden = false;
    resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // botões novos a cada envio (se o aluno corrigiu os dados, o PDF antigo não vale mais)
    ['baixar', 'enviar'].forEach(function (acao) {
      const velho = resultado.querySelector('[data-acao="' + acao + '"]');
      const novo = velho.cloneNode(true);
      if (acao === 'enviar') novo.hidden = true;
      velho.replaceWith(novo);
    });
    resultado.querySelector('.resultado-status').hidden = true;

    const limpar = window.CestPDF.limparNome;
    window.CestPDF.ligarBotoes({
      elemento: document.getElementById('comprovante'),
      nomeArquivo: 'Presenca-' + limpar(dados.treinamento) + '-' + limpar(dados.nome) + '-CPF-' + soNumeros(dados.cpf) + '.pdf',
      baixar: resultado.querySelector('[data-acao="baixar"]'),
      enviar: resultado.querySelector('[data-acao="enviar"]'),
      status: resultado.querySelector('.resultado-status'),
      textoEnvio: 'Comprovante de presença de ' + dados.nome + ' no treinamento ' + dados.treinamento + '.',
    });
  });

  // volta ao formulário com os dados preenchidos
  resultado.querySelector('[data-acao="corrigir"]').addEventListener('click', function () {
    resultado.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    campos.nome.focus();
  });
})();
