(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var boxMeta = $('panel-meta');
  var boxTempo = $('panel-tempo');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function moeda(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'tempo' ? 'tempo' : 'meta';
  }

  function syncModo() {
    var m = modoAtual();
    if (boxMeta) boxMeta.hidden = m !== 'meta';
    if (boxTempo) boxTempo.hidden = m !== 'tempo';
    calc();
  }

  function calc() {
    var m = modoAtual();
    if (m === 'meta') {
      var gasto = num($('r-gasto'));
      var meses = parseInt(($('r-perfil') && $('r-perfil').value) || '6', 10);
      var cdiAnual = num($('r-cdi'));
      if (!(cdiAnual > 0)) cdiAnual = 12.15;

      if (!(gasto > 0)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe seu custo fixo mensal essencial para calcular a meta da reserva.';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.ReservaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var meta = gasto * meses;
      var taxaMesBruta = Math.pow(1 + cdiAnual / 100, 1 / 12) - 1;
      var rendMesLiq = meta * taxaMesBruta * 0.85; // IR 15% (>720d) referência
      var rendPoup = meta * 0.005; // 0,5% a.m. referência
      var difMes = rendMesLiq - rendPoup;

      resMain.textContent = moeda(meta);
      resMain.setAttribute('data-peek-value', moeda(meta));
      resSub.textContent = meses + ' meses de custo essencial (' + moeda(gasto) + '/mês)';
      resGrid.innerHTML = tiles([
        ['Cobertura recomendada', meses + ' meses'],
        ['Rendimento líq. 100% CDI*', moeda(rendMesLiq) + '/mês'],
        ['Referência poupança (0,5%)', moeda(rendPoup) + '/mês'],
        ['Diferença mensal CDI vs. poup.', '+' + moeda(difMes) + '/mês']
      ]);
      lastCopy = 'Reserva Clara — Meta: ' + moeda(meta) + ' (' + meses + ' meses de ' + moeda(gasto) + ') | Rendimento estimado 100% CDI líquido (IR 15%): ' + moeda(rendMesLiq) + '/mês.';

      window.ReservaVisual.render(fig, {
        titulo: 'Meta de reserva: ' + moeda(meta) + ' (' + meses + ' meses)',
        pct: Math.min(100, Math.round((meses / 12) * 100)),
        sub: '100% CDI líquido (~' + cdiAnual.toLocaleString('pt-BR') + '% a.a.): ' + moeda(rendMesLiq) + '/mês',
        rodape: '*Estimativa com alíquota de IR de 15% (prazo acima de 720 dias) em liquidez diária.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'meta', meta: meta });
    } else {
      var metaAlvo = num($('r-meta'));
      var inicial = num($('r-inicial'));
      if (!isFinite(inicial) || inicial < 0) inicial = 0;
      var aporte = num($('r-aporte'));
      var taxaAnual = num($('r-taxa'));
      if (!(taxaAnual >= 0)) taxaAnual = 10.5;

      if (!(metaAlvo > 0) || (!(aporte > 0) && inicial < metaAlvo)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe a meta da reserva e o aporte mensal para calcular em quantos meses você chega lá.';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.ReservaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var rMes = Math.pow(1 + taxaAnual / 100, 1 / 12) - 1;
      var saldo = inicial;
      var totalAportado = inicial;
      var mesesCont = 0;
      while (saldo < metaAlvo && mesesCont < 600) {
        saldo = saldo * (1 + rMes) + aporte;
        totalAportado += aporte;
        mesesCont++;
      }
      var jurosGanhos = Math.max(0, saldo - totalAportado);
      var anos = Math.floor(mesesCont / 12);
      var rem = mesesCont % 12;
      var prazoTxt = mesesCont === 0 ? 'Meta já atingida' : (anos > 0 ? anos + (anos === 1 ? ' ano' : ' anos') + (rem > 0 ? ' e ' + rem + (rem === 1 ? ' mês' : ' meses') : '') : mesesCont + (mesesCont === 1 ? ' mês' : ' meses'));

      resMain.textContent = prazoTxt;
      resMain.setAttribute('data-peek-value', prazoTxt);
      resSub.textContent = 'Para juntar ' + moeda(metaAlvo) + ' aportando ' + moeda(aporte) + '/mês';
      resGrid.innerHTML = tiles([
        ['Total de meses', mesesCont + ' meses'],
        ['Total vindo do seu bolso', moeda(totalAportado)],
        ['Juros compostos no período', moeda(jurosGanhos)],
        ['Saldo ao concluir', moeda(saldo)]
      ]);
      lastCopy = 'Reserva Clara — Prazo estimado: ' + prazoTxt + ' (' + mesesCont + ' meses) para atingir ' + moeda(metaAlvo) + ' com aporte de ' + moeda(aporte) + '/mês (juros: ' + moeda(jurosGanhos) + ').';

      var pctAporte = saldo > 0 ? (totalAportado / saldo) * 100 : 100;
      window.ReservaVisual.render(fig, {
        titulo: 'Conclusão em ' + prazoTxt + ' (' + moeda(saldo) + ')',
        pct: pctAporte,
        secColor: '#2563EB',
        sub: 'Aportes próprios: ' + moeda(totalAportado) + ' · Juros: ' + moeda(jurosGanhos),
        rodape: 'Taxa líquida estimada de ' + taxaAnual.toLocaleString('pt-BR') + '% a.a. com capitalização mensal.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'tempo', meses: mesesCont });
    }
  }

  function exemplo() {
    if (modoAtual() === 'meta') {
      $('r-gasto').value = '3500';
      $('r-perfil').value = '6';
      $('r-cdi').value = '12,15';
    } else {
      $('r-meta').value = '21000';
      $('r-inicial').value = '3000';
      $('r-aporte').value = '1000';
      $('r-taxa').value = '10,5';
    }
    calc();
  }

  function limpar() {
    ['r-gasto', 'r-meta', 'r-inicial', 'r-aporte'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  ['r-gasto', 'r-perfil', 'r-cdi', 'r-meta', 'r-inicial', 'r-aporte', 'r-taxa'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#tempo' && elModo) elModo.value = 'tempo';
  syncModo();
})();
