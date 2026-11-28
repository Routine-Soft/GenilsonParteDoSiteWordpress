/*
 * Script único dos formulários do aluno:
 *  - acesso à prova (src/assets/acessos/*.html): senha da prova + registro no histórico;
 *  - capa do curso (src/assets/page/capamodulo/*.html): senha do estudo;
 *  - RACs e cursos com apostila (src/assets/page/page-racs e pages-cursos): sem senha + histórico.
 *
 * O <main class="acesso"> diz o que fazer:
 *  data-destino   página aberta no fim (prova, app de estudo ou módulo)
 *  data-senha     "prova" | "estudo" | "nao"   (padrão "prova")
 *  data-registrar "sim" | "nao"                (padrão "sim": grava o início da prova no histórico)
 * Campos que a página não tiver (ex.: e-mail na capa, senha nos RACs) são ignorados.
 */
(function () {
  'use strict';

  const API = 'https://genilson-next.vercel.app/api';

  const pagina = document.querySelector('.acesso');
  const form = document.getElementById('acesso-form');
  if (!pagina || !form) return;

  const tipoSenha = pagina.dataset.senha || 'prova';
  const registrar = (pagina.dataset.registrar || 'sim') === 'sim';

  const campos = {
    nome: document.getElementById('acesso-nome'),
    cpf: document.getElementById('acesso-cpf'),
    whatsapp: document.getElementById('acesso-whatsapp'),
    email: document.getElementById('acesso-email'),
    empresa: document.getElementById('acesso-empresa'),
    data: document.getElementById('acesso-data'),
    senha: tipoSenha === 'nao' ? null : document.getElementById('acesso-senha'),
  };
  const botao = form.querySelector('button[type="submit"]');
  const textoBotao = botao.textContent;
  const avisoGeral = document.getElementById('acesso-aviso');

  function cada(funcao) {
    Object.keys(campos).forEach(function (chave) {
      if (campos[chave]) funcao(campos[chave], chave);
    });
  }

  // ---------- máscaras ----------
  function soNumeros(valor) {
    return String(valor || '').replace(/\D/g, '');
  }

  function mascaraCPF(valor) {
    const n = soNumeros(valor).slice(0, 11);
    return n
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }

  function mascaraTelefone(valor) {
    const n = soNumeros(valor).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
    if (n.length <= 2) return n.length ? '(' + n : '';
    if (n.length <= 6) return '(' + n.slice(0, 2) + ') ' + n.slice(2);
    if (n.length <= 10) return '(' + n.slice(0, 2) + ') ' + n.slice(2, 6) + '-' + n.slice(6);
    return '(' + n.slice(0, 2) + ') ' + n.slice(2, 7) + '-' + n.slice(7);
  }

  campos.cpf.addEventListener('input', function () { campos.cpf.value = mascaraCPF(campos.cpf.value); });
  campos.whatsapp.addEventListener('input', function () { campos.whatsapp.value = mascaraTelefone(campos.whatsapp.value); });

  // ---------- dados já digitados neste aparelho (capa do curso → prova) ----------
  function lerLocal(chave) {
    try {
      const valor = localStorage.getItem(chave);
      return valor && valor !== 'null' && valor !== 'undefined' ? valor : '';
    } catch (e) {
      return '';
    }
  }
  if (campos.nome) campos.nome.value = lerLocal('name');
  if (campos.cpf) campos.cpf.value = mascaraCPF(lerLocal('cpf'));
  if (campos.whatsapp) campos.whatsapp.value = mascaraTelefone(lerLocal('whatsapp'));
  if (campos.email) campos.email.value = lerLocal('email');
  if (campos.empresa) campos.empresa.value = lerLocal('empresa');

  // ---------- senha: só números e botão de olho ----------
  if (campos.senha) {
    campos.senha.addEventListener('input', function () { campos.senha.value = soNumeros(campos.senha.value); });
    const olho = form.querySelector('.senha-olho');
    olho.addEventListener('click', function () {
      const mostrar = campos.senha.type === 'password';
      campos.senha.type = mostrar ? 'text' : 'password';
      olho.setAttribute('aria-label', mostrar ? 'Esconder senha' : 'Mostrar senha');
      olho.setAttribute('aria-pressed', String(mostrar));
      olho.classList.toggle('senha-olho-aberto', mostrar);
    });
  }

  // ---------- validação ----------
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

  function mostrarErro(campo, mensagem) {
    const caixa = campo.closest('.campo');
    const erro = caixa.querySelector('.campo-erro');
    caixa.classList.toggle('campo-invalido', Boolean(mensagem));
    campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
    erro.textContent = mensagem || '';
    erro.hidden = !mensagem;
  }

  function validar() {
    const email = campos.email ? campos.email.value.trim() : '';
    const erros = [
      [campos.nome, campos.nome.value.trim().length < 3 ? 'Digite seu nome completo.' : ''],
      [campos.cpf, !cpfValido(campos.cpf.value) ? 'CPF inválido. Confira os 11 números.' : ''],
      [campos.whatsapp, soNumeros(campos.whatsapp.value).length < 10 ? 'Digite o WhatsApp com DDD.' : ''],
      [campos.email, email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'E-mail inválido. Se não tiver, deixe em branco.' : ''],
      [campos.data, campos.data && !campos.data.value ? 'Preencha a data.' : ''],
      [campos.senha, campos.senha && !campos.senha.value ? 'Digite a senha.' : ''],
    ].filter(function (par) { return par[0]; });
    erros.forEach(function (par) { mostrarErro(par[0], par[1]); });
    const primeiro = erros.find(function (par) { return par[1]; });
    if (primeiro) primeiro[0].focus();
    return !primeiro;
  }

  // tira o erro do campo assim que o aluno corrige
  cada(function (campo) {
    campo.addEventListener('input', function () {
      if (campo.closest('.campo').classList.contains('campo-invalido')) mostrarErro(campo, '');
    });
  });

  function avisar(mensagem) {
    avisoGeral.textContent = mensagem;
    avisoGeral.hidden = !mensagem;
  }

  function carregando(sim, texto) {
    botao.disabled = sim;
    botao.textContent = sim ? texto : textoBotao;
  }

  // ---------- envio ----------
  async function senhaValida(senha) {
    const resposta = await fetch(API + '/senha-acesso/validar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: tipoSenha, senha: senha }),
    });
    if (!resposta.ok) throw new Error('Erro ao verificar a senha');
    return (await resposta.json()).valida === true;
  }

  async function registrarInicio(dados) {
    try {
      await fetch(API + '/historicoprova/criar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tituloProva: document.title.trim(),
          name: dados.nome,
          email: dados.email,
          // Só números, como a maioria do histórico (a busca do painel compara o texto)
          whatsapp: soNumeros(dados.whatsapp),
          cpf: soNumeros(dados.cpf),
        }),
      });
    } catch (e) {
      // Sem registro, o aluno ainda pode seguir (como antes)
    }
  }

  form.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    avisar('');
    if (!validar()) return;

    if (campos.senha) {
      carregando(true, 'Verificando...');
      try {
        if (!(await senhaValida(campos.senha.value))) {
          mostrarErro(campos.senha, 'Senha incorreta. Confira com quem passou a senha e tente de novo.');
          campos.senha.focus();
          carregando(false);
          return;
        }
      } catch (e) {
        avisar('Não foi possível verificar a senha. Confira sua internet e tente de novo.');
        carregando(false);
        return;
      }
    }

    const dados = {
      nome: campos.nome.value.trim().replace(/\s+/g, ' '),
      cpf: campos.cpf.value,
      whatsapp: campos.whatsapp.value,
      email: campos.email ? campos.email.value.trim().toLowerCase() : lerLocal('email'),
      empresa: campos.empresa ? campos.empresa.value.trim() : '',
      data: campos.data ? campos.data.value.split('-').reverse().join('/') : '',
    };

    // Dados usados no comprovante da prova (prova.js) e para já preencher a próxima página
    try {
      localStorage.setItem('name', dados.nome);
      localStorage.setItem('cpf', dados.cpf);
      localStorage.setItem('whatsapp', dados.whatsapp);
      localStorage.setItem('email', dados.email);
      localStorage.setItem('empresa', dados.empresa);
      if (campos.data) localStorage.setItem('dataAluno', dados.data);
    } catch (e) {
      // navegador sem localStorage: o comprovante sai sem os dados
    }

    carregando(true, 'Abrindo...');
    if (registrar) await registrarInicio(dados);
    window.location.href = pagina.dataset.destino;
  });
})();
