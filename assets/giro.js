/* E4M · Opcional Giro: por que existe
   Duas vistas de cima da mesma curva em L, lado a lado: sem Giro o carrinho gira junto com o Atta
   e varre um círculo maior que o corredor; com Giro a mesa gira ao contrário e só o Atta vira.
   Medidas em metros; a colisão é calculada, não desenhada à mão. */
(function () {
    "use strict";
    const raiz = document.querySelector("[data-giro]");
    if (!raiz) return;

    // medidas do exemplo (iguais às da nota da página)
    const AL = 0.9, AW = 0.6;          // Atta E
    const CL = 1.0, CW = 0.8;          // carrinho
    const MEIO = 0.6;                  // corredores de 1,2 m
    const DA = 2.7, DB = 2.5;          // quanto ele anda antes e depois da curva
    const CICLO = 10;                  // segundos por volta
    const NS = "http://www.w3.org/2000/svg";
    const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // vista: x de -3,3 a 1,1; y de -1,1 a 3,1 (metros) → 440 × 420
    const X0 = -3.3, Y1 = 3.1, S = 100;
    const X = x => ((x - X0) * S).toFixed(1), Y = y => ((Y1 - y) * S).toFixed(1);

    // fases (fração do ciclo): chega, gira, segue, pausa
    const F = [0.30, 0.62, 0.90];
    const suave = u => u * u * (3 - 2 * u);
    function pose(t) {
        if (t < F[0]) return { x: -DA * (1 - suave(t / F[0])), y: 0, h: 0, fase: 0 };
        if (t < F[1]) return { x: 0, y: 0, h: 90 * suave((t - F[0]) / (F[1] - F[0])), fase: 1 };
        if (t < F[2]) return { x: 0, y: DB * suave((t - F[1]) / (F[2] - F[1])), h: 90, fase: 2 };
        return { x: 0, y: DB, h: 90, fase: 3 };
    }

    function cantos(cx, cy, L, W, deg) {
        const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        return [[L / 2, W / 2], [-L / 2, W / 2], [-L / 2, -W / 2], [L / 2, -W / 2]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
    }
    // parede: abaixo do corredor A, à direita do corredor B e o bloco de prateleiras de dentro da curva
    const naParede = ([x, y]) => y < -MEIO - 1e-6 || x > MEIO + 1e-6 || (x < -MEIO - 1e-6 && y > MEIO + 1e-6);
    function bate(pts) {
        for (let i = 0; i < 4; i++) {
            const a = pts[i], b = pts[(i + 1) % 4];
            for (let k = 0; k <= 24; k++) { const f = k / 24; if (naParede([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])) return true; }
        }
        return false;
    }
    const pontos = pts => pts.map(([x, y]) => X(x) + "," + Y(y)).join(" ");

    function el(tag, at, pai) {
        const e = document.createElementNS(NS, tag);
        for (const k in at) e.setAttribute(k, at[k]);
        if (pai) pai.appendChild(e);
        return e;
    }

    function montar(fig) {
        const svg = el("svg", { viewBox: "0 0 440 420", role: "img", "aria-label": fig.dataset.rotulo, class: "giro-svg" });
        fig.querySelector(".giro-vista").appendChild(svg);
        // chão e paredes
        el("rect", { x: 0, y: 0, width: 440, height: 420, class: "g-chao" }, svg);
        const paredes = el("g", { class: "g-paredes" }, svg);
        const bloco = (x0, y0, x1, y1) => el("rect", { x: X(x0), y: Y(y1), width: ((x1 - x0) * S).toFixed(1), height: ((y1 - y0) * S).toFixed(1), class: "g-parede" }, paredes);
        bloco(X0, -1.1, 1.1, -MEIO);           // parede de baixo
        bloco(MEIO, -MEIO, 1.1, Y1);           // parede da direita
        bloco(X0, MEIO, -MEIO, Y1);            // prateleiras de dentro da curva
        // bordas que acendem quando algo encosta
        const borda = el("g", { class: "g-bordas" }, svg);
        const bBaixo = el("line", { x1: X(X0), y1: Y(-MEIO), x2: X(MEIO), y2: Y(-MEIO) }, borda);
        const bDir = el("line", { x1: X(MEIO), y1: Y(-MEIO), x2: X(MEIO), y2: Y(Y1) }, borda);
        // fita no chão
        el("polyline", { points: `${X(X0)},${Y(0)} ${X(0)},${Y(0)} ${X(0)},${Y(Y1)}`, class: "g-fita" }, svg);
        el("text", { x: X(-3.15), y: Y(0.32), class: "g-rot" }, svg).textContent = "corredor A · 1,2 m";
        el("text", { x: X(-0.75), y: Y(2.85), class: "g-rot", "text-anchor": "end" }, svg).textContent = "corredor B · 1,2 m";
        el("text", { x: X(-0.75), y: Y(0.85), class: "g-rot g-rot-p", "text-anchor": "end" }, svg).textContent = "prateleiras";
        // círculo varrido, Atta, mesa, carrinho
        const varre = el("circle", { class: "g-varre", r: 0 }, svg);
        const atta = el("polygon", { class: "g-atta" }, svg);
        const seta = el("polygon", { class: "g-seta" }, svg);
        const disco = el("g", { class: "g-disco" }, svg);
        const dCirc = el("circle", { r: 26 }, disco);
        const dRisco = el("line", {}, disco);
        const carro = el("polygon", { class: "g-carro" }, svg);
        const frente = el("line", { class: "g-frente" }, svg);
        const aviso = el("text", { class: "g-aviso", "text-anchor": "middle" }, svg);
        return { fig, svg, varre, atta, seta, disco, dCirc, dRisco, carro, frente, aviso, bBaixo, bDir, bateu: false };
    }

    const paineis = [...raiz.querySelectorAll(".giro-p")].map(montar);
    const passos = [...raiz.querySelectorAll(".giro-passos li")];
    const btn = raiz.querySelector(".giro-play"), barra = raiz.querySelector(".giro-tempo");

    function desenhar(t) {
        const q = pose(t);
        paineis.forEach(P => {
            const com = P.fig.dataset.modo === "com";
            const hc = com ? 0 : q.h;                       // o carrinho
            const pa = cantos(q.x, q.y, AL, AW, q.h), pc = cantos(q.x, q.y, CL, CW, hc);
            const hit = bate(pc);
            if (t < 0.02) P.bateu = false;
            if (hit) P.bateu = true;
            P.atta.setAttribute("points", pontos(pa));
            // seta do Atta: aponta para onde ele anda
            const a = q.h * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
            const pt = (u, v) => [q.x + u * c - v * s, q.y + u * s + v * c];
            P.seta.setAttribute("points", pontos([pt(0.4, 0), pt(0.22, 0.1), pt(0.22, -0.1)]));
            // disco da mesa: gira ao contrário do Atta (com) ou junto (sem)
            P.disco.setAttribute("transform", `translate(${X(q.x)} ${Y(q.y)})`);
            const ad = hc * Math.PI / 180;
            P.dRisco.setAttribute("x1", 0); P.dRisco.setAttribute("y1", 0);
            P.dRisco.setAttribute("x2", (26 * Math.cos(ad)).toFixed(1)); P.dRisco.setAttribute("y2", (-26 * Math.sin(ad)).toFixed(1));
            P.disco.classList.toggle("ativo", com && q.fase === 1);
            P.carro.setAttribute("points", pontos(pc));
            P.carro.classList.toggle("bate", hit);
            // a frente do carrinho (o lado que o operador vai pegar)
            const ac = hc * Math.PI / 180, cc = Math.cos(ac), sc = Math.sin(ac);
            const f = (u, v) => [q.x + u * cc - v * sc, q.y + u * sc + v * cc];
            const f1 = f(CL / 2 - 0.03, CW / 2 - 0.08), f2 = f(CL / 2 - 0.03, -CW / 2 + 0.08);
            P.frente.setAttribute("x1", X(f1[0])); P.frente.setAttribute("y1", Y(f1[1]));
            P.frente.setAttribute("x2", X(f2[0])); P.frente.setAttribute("y2", Y(f2[1]));
            // o que varre o chão durante o giro
            const girando = q.fase === 1;
            const r = com ? Math.hypot(AL, AW) / 2 : Math.max(Math.hypot(CL, CW), Math.hypot(AL, AW)) / 2;
            P.varre.setAttribute("cx", X(q.x)); P.varre.setAttribute("cy", Y(q.y));
            P.varre.setAttribute("r", (r * S).toFixed(1));
            P.varre.classList.toggle("on", girando);
            P.varre.classList.toggle("ruim", !com);
            // bordas que o carrinho alcança
            const hb = pc.some(([x, y]) => y < -MEIO - 1e-6), hd = pc.some(([x, y]) => x > MEIO + 1e-6);
            P.bBaixo.classList.toggle("on", hb); P.bDir.classList.toggle("on", hd);
            P.aviso.setAttribute("x", X(-1.4)); P.aviso.setAttribute("y", Y(-0.92));
            P.aviso.textContent = hit ? "o carrinho bate na parede" : "";
            P.fig.classList.toggle("bateu", P.bateu);
        });
        passos.forEach((li, i) => li.classList.toggle("agora", i === Math.min(q.fase, 2)));
        if (barra && document.activeElement !== barra) barra.value = Math.round(t * 1000);
    }

    let t = reduzir ? 0.46 : 0, rodando = false, ult = 0, visivel = false;
    function quadro(ts) {
        if (!rodando) return;
        const dt = ult ? Math.min(0.05, (ts - ult) / 1000) : 0; ult = ts;
        if (visivel && !document.hidden) { t = (t + dt / CICLO) % 1; desenhar(t); }
        requestAnimationFrame(quadro);
    }
    function tocar(sim) {
        rodando = sim; ult = 0;
        btn.setAttribute("aria-pressed", sim ? "true" : "false");
        btn.textContent = sim ? "Pausar" : "Continuar";
        if (sim) requestAnimationFrame(quadro);
    }
    btn.addEventListener("click", () => tocar(!rodando));
    if (barra) barra.addEventListener("input", () => { tocar(false); t = +barra.value / 1000; desenhar(t); });

    desenhar(t);
    raiz.classList.add("pronto");
    new IntersectionObserver(es => es.forEach(e => {
        visivel = e.isIntersecting;
        if (visivel && !reduzir && !rodando && !raiz.dataset.parou) tocar(true);
    }), { threshold: 0.25 }).observe(raiz);
    btn.addEventListener("click", () => { if (!rodando) raiz.dataset.parou = "1"; });
    if (reduzir) btn.textContent = "Ver o giro";
})();
