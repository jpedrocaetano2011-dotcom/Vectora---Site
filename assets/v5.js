/* E4M v5: menu, painéis da família, entrada dos blocos, contadores e a fita da página. */
(function () {
    "use strict";
    document.documentElement.classList.add("js");

    // menu do celular
    const hamb = document.getElementById("hamb"), menu = document.getElementById("menu");
    if (hamb && menu) {
        hamb.addEventListener("click", () => {
            const aberto = menu.classList.toggle("aberto");
            hamb.setAttribute("aria-expanded", aberto ? "true" : "false");
        });
        menu.addEventListener("click", e => { if (e.target.closest("a")) { menu.classList.remove("aberto"); hamb.setAttribute("aria-expanded", "false"); } });
    }

    // menu Produtos: abre no clique (e passando o mouse no computador), fecha fora ou com Esc
    const mp = document.querySelector(".menu-prod"), mpBt = document.getElementById("menuProd");
    if (mp && mpBt) {
        const abrir = sim => { mp.classList.toggle("aberto", sim); mpBt.setAttribute("aria-expanded", sim ? "true" : "false"); };
        const mouse = () => matchMedia("(hover: hover) and (min-width: 821px)").matches;
        mpBt.addEventListener("click", () => abrir(!mp.classList.contains("aberto")));
        let fechaDepois = 0;
        mp.addEventListener("mouseenter", () => { clearTimeout(fechaDepois); if (mouse()) abrir(true); });
        mp.addEventListener("mouseleave", () => { if (mouse()) fechaDepois = setTimeout(() => abrir(false), 250); });
        document.addEventListener("click", e => { if (!mp.contains(e.target)) abrir(false); });
        document.addEventListener("keydown", e => { if (e.key === "Escape") { abrir(false); if (menu) { menu.classList.remove("aberto"); hamb?.setAttribute("aria-expanded", "false"); } } });
    }

    // família: um painel aberto por vez (clique, toque ou passar o mouse no computador)
    const paineis = document.getElementById("paineis");
    if (paineis) {
        const abrir = p => paineis.querySelectorAll(".painel").forEach(x => { x.classList.toggle("ativo", x === p); x.setAttribute("aria-expanded", x === p ? "true" : "false"); });
        paineis.querySelectorAll(".painel").forEach(p => {
            p.setAttribute("aria-expanded", p.classList.contains("ativo") ? "true" : "false");
            p.addEventListener("click", () => abrir(p));
            p.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover) and (min-width: 761px)").matches) abrir(p); });
        });
    }

    // blocos entram ao chegar na tela
    const blocos = document.querySelectorAll(".manifesto .titulo-l, .tres > div, .cab, .cab-s, .paineis, .eciton-texto, .telas-v5, .estudo-passos li, .estudo-numero, .etapa, .eng-lista li, .final-in > *, .itens > *, .numero, .prod-card, .serv-card, .pessoa, .linha-tempo li, .nomes > div, .capitulo-in, .nome-atta > *");
    blocos.forEach(b => b.classList.add("rv"));
    const contar = el => {
        const fim = Number(el.dataset.ate) || 0, t0 = performance.now();
        const passo = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(fim * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(passo); };
        requestAnimationFrame(passo);
    };
    if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(es => es.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.classList.add("visto");
            e.target.querySelectorAll?.(".conta").forEach(contar);
            obs.unobserve(e.target);
        }), { rootMargin: "0px 0px -10% 0px" });
        blocos.forEach(b => obs.observe(b));
    } else blocos.forEach(b => b.classList.add("visto"));

    // a fita da página: o Atta desce junto com a leitura
    const atta = document.querySelector(".fita-atta"), fita = document.querySelector(".fita-pagina");
    if (atta && fita) {
        let pedido = false;
        const mover = () => {
            pedido = false;
            const max = document.documentElement.scrollHeight - innerHeight;
            const k = max > 0 ? scrollY / max : 0;
            atta.style.top = Math.round(k * (fita.clientHeight - 26)) + "px";
        };
        addEventListener("scroll", () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } }, { passive: true });
        addEventListener("resize", mover);
        mover();
    }
})();
