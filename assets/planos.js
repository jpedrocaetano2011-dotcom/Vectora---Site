/* Planos do Eciton (v5.1): o texto da página já vem pronto; aqui os preços
   e limites são atualizados com a tabela de planos da E4M (função pública
   planos_publicos, só leitura). Sem preço cadastrado: "sob consulta". */
(() => {
    const cfg = window.E4M_SUPABASE || {};
    if (!cfg.url || !cfg.chave) return;
    const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    fetch(cfg.url.replace(/\/+$/, "") + "/rest/v1/rpc/planos_publicos", {
        method: "POST", headers: { apikey: cfg.chave, Authorization: "Bearer " + cfg.chave, "Content-Type": "application/json" }, body: "{}"
    }).then(r => r.ok ? r.json() : null).then(planos => {
        if (!Array.isArray(planos)) return;
        planos.forEach(p => {
            const card = document.querySelector(`.plano-card[data-plano="${CSS.escape(p.id)}"]`);
            if (!card) return;
            const el = card.querySelector("[data-preco]");
            const fixo = p.preco_mensal != null ? Number(p.preco_mensal) : null, porAtta = p.preco_por_agv != null ? Number(p.preco_por_agv) : null;
            if (el && (fixo || porAtta)) {
                const partes = [];
                if (porAtta) partes.push(`<b>${brl(porAtta)}</b> por Atta/mês`);
                if (fixo) partes.push(porAtta ? `+ ${brl(fixo)} fixo por mês` : `<b>${brl(fixo)}</b> por mês`);
                el.innerHTML = partes.join("<br>") + `<small>Mais impostos. A proposta traz o valor fechado.</small>`;
            }
        });
    }).catch(() => { /* sem rede: fica o texto da página */ });
})();
