window.ReservaVisual = (function () {
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function moeda(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function render(el, st) {
    if (!el) return;
    if (!st) {
      el.innerHTML = '<svg viewBox="0 0 520 150" role="img" aria-label="Resumo visual da reserva de emergência">' +
        '<rect x="10" y="14" width="500" height="122" rx="16" fill="var(--s2,#f1f5f9)"/>' +
        '<text x="260" y="72" text-anchor="middle" fill="var(--mut,#64748b)" font-size="16" font-weight="600">Informe seu gasto mensal ou meta</text>' +
        '<text x="260" y="96" text-anchor="middle" fill="var(--mut,#64748b)" font-size="13">O gráfico mostra a meta ideal, cobertura em meses e composição</text>' +
        '</svg>';
      return;
    }
    var pct = Math.max(0, Math.min(100, st.pct || 0));
    var w1 = Math.max(10, Math.round(pct * 4.4));
    var w2 = Math.max(0, 440 - w1);
    el.innerHTML =
      '<svg viewBox="0 0 520 150" role="img" aria-label="' + esc(st.titulo) + '">' +
      '<rect x="10" y="10" width="500" height="130" rx="16" fill="var(--s2,#f1f5f9)"/>' +
      '<text x="30" y="38" fill="var(--fg,#0f172a)" font-size="15" font-weight="700">' + esc(st.titulo) + '</text>' +
      '<rect x="30" y="54" width="440" height="28" rx="14" fill="#cbd5e1"/>' +
      '<rect x="30" y="54" width="' + w1 + '" height="28" rx="14" fill="#0F766E"/>' +
      (w2 > 14 && st.secColor ? '<rect x="' + (30 + w1) + '" y="54" width="' + w2 + '" height="28" rx="14" fill="' + st.secColor + '" opacity=".85"/>' : '') +
      '<text x="480" y="73" text-anchor="end" fill="#0F766E" font-size="13" font-weight="700">' + esc(pct.toFixed(0) + '%') + '</text>' +
      '<text x="30" y="106" fill="var(--mut,#475569)" font-size="13" font-weight="600">' + esc(st.sub) + '</text>' +
      '<text x="30" y="126" fill="var(--mut,#64748b)" font-size="12">' + esc(st.rodape) + '</text>' +
      '</svg>';
  }
  return { render: render };
})();
