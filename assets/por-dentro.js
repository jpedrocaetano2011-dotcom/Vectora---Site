/* ============================================================
   E4M v5 · POR DENTRO DO ATTA
   ============================================================
   O modelo de verdade do Atta (atta-e.json / atta-t.json, o mesmo da página
   do Atta) numa cena 3D presa na tela enquanto a pessoa rola:
     entrar → raio-x → guiamento (óptico, magnético, laser, LiDAR)
     → tração (diferencial, mecanum) → módulos (E, G, R, T)
   Só funções, nada de componente: sem marca, número de peça ou placa.
   O three.js (r128, cdnjs) só carrega quando a seção chega perto da tela.
   Sem WebGL: fica a foto do Atta e o texto continua trocando.
   Unidades: milímetros, z para cima, o centro do Atta na origem.
*/
const BASE_PD = document.currentScript ? new URL(".", document.currentScript.src).href : "assets/";
(function () {
    "use strict";
    const VER = "202612061";
    const sec = document.getElementById("por-dentro");
    if (!sec) return;
    const $ = id => document.getElementById(id);
    const canvas = $("pdCanvas"), passosEl = $("pdPassos"), trilho = $("pdTrilho"), rotEl = $("pdRotulos");
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const P = [
        { id: "entrar", g: "", cap: "Por dentro do Atta", t: "Entre no <em>Atta.</em>", c: "Três escolhas fazem um Atta: como ele se guia, como ele anda e o que ele leva. Role para ver cada uma.",
          cam: [2300, -1900, 1300], alvo: [0, 0, 140], raio: 0 },
        { id: "raio-x", g: "", cap: "Por dentro do Atta", t: "Uma base para <em>tudo.</em>", c: "Bateria, controle e sensores no mesmo chassi. Por cima vai o módulo de carga; por baixo, a tração e o guia.",
          cam: [1500, -1150, 900], alvo: [0, 0, 130], raio: 1,
          rot: [["Bateria", [-200, 0, 150]], ["Controle", [170, 0, 200]], ["Sensores de distância", [450, 0, 60]], ["Botão de emergência", [-120, -330, 150]], ["Luz de situação", [0, 300, 250]], ["Sensor de linha e leitor de tags", [370, 0, 10]]] },
        { id: "optico", g: "Guiamento", n: "Óptico", cap: "Guiamento · 1 de 4", t: "Linha <em>óptica.</em>", c: "Uma fita colada no chão. Um sensor embaixo do Atta enxerga a faixa e corrige a direção o tempo todo; tags no piso confirmam cada ponto.",
          selo: ["ok", "Pronto para piloto"], cam: [1800, -900, 520], alvo: [250, 0, 90], raio: .8, rot: [["Sensor de linha", [370, 0, 10]], ["Tag no piso", [900, 0, 0]]] },
        { id: "magnetico", g: "Guiamento", n: "Magnético", cap: "Guiamento · 2 de 4", t: "Fita <em>magnética.</em>", c: "O sensor lê o campo da fita, não a cor. Aguenta sujeira, óleo e empilhadeira passando por cima.",
          selo: ["", "Sob encomenda"], cam: [1750, -1150, 640], alvo: [150, 0, 110], raio: .8, rot: [["Sensor magnético", [370, 0, 10]]] },
        { id: "laser", g: "Guiamento", n: "Laser", cap: "Guiamento · 3 de 4", t: "Laser com <em>refletores.</em>", c: "Nada no chão. Um laser no alto gira e mede os refletores presos em colunas e paredes; pela posição deles, o Atta sabe onde está.",
          selo: ["", "Sob encomenda"], cam: [2300, -3000, 2100], alvo: [0, 500, 450], raio: 0 },
        { id: "lidar", g: "Guiamento", n: "LiDAR", cap: "Guiamento · 4 de 4", t: "LiDAR, sem <em>marcação.</em>", c: "O Atta enxerga paredes, máquinas e pessoas e monta o próprio mapa. Anda sem nada no chão e contorna o que aparece no caminho.",
          selo: ["dev", "Em desenvolvimento"], cam: [2000, -3300, 3300], alvo: [0, 500, 200], raio: 0 },
        { id: "diferencial", g: "Tração", n: "Diferencial", cap: "Tração · 1 de 2", t: "Tração <em>diferencial.</em>", c: "Duas rodas de tração no meio e rodízios livres. Gira no próprio eixo, com menos peças. É a do Atta E do piloto.",
          selo: ["ok", "No Atta E do piloto"], cam: [700, -1500, 2500], alvo: [0, 0, 0], raio: .85, rot: [["Rodas de tração", [0, -280, 160]]] },
        { id: "mecanum", g: "Tração", n: "Mecanum", cap: "Tração · 2 de 2", t: "Rodas <em>mecanum.</em>", c: "Quatro rodas com roletes a 45°. Combinando o giro de cada uma, o Atta anda de lado e na diagonal sem virar: entra em corredor estreito e encosta de lado na estação.",
          cam: [1500, -1900, 850], alvo: [0, 0, 120], raio: .85 },
        { id: "E", g: "Módulos", n: "E · Elevação", cap: "Módulo de carga · E", t: "Elevação: <em>Atta E.</em>", c: "Entra embaixo do carrinho, levanta a mesa de 280 para 340 mm e leva. Chegando, abaixa e sai.",
          selo: ["ok", "Pronto para piloto"], cam: [2300, -1900, 1150], alvo: [0, 0, 280], raio: 0 },
        { id: "G", g: "Módulos", n: "G · Garra", cap: "Módulo de carga · G", t: "Garra: <em>Atta G.</em>", c: "Um braço com gripper busca a caixa na estante, traz para cima do Atta e devolve no destino. O gripper é feito para a sua carga: caixa, KLT ou kit.",
          selo: ["", "Sob encomenda"], cam: [1000, -3700, 1750], alvo: [360, 0, 560], raio: 0 },
        { id: "R", g: "Módulos", n: "R · Rolos", cap: "Módulo de carga · R", t: "Rolos: <em>Atta R.</em>", c: "O Atta encosta na esteira, os rolos giram e a caixa passa para ele. Ele leva até a próxima esteira, encosta e entrega. Ninguém no meio.",
          selo: ["", "Sob encomenda"], cam: [1500, -4300, 2300], alvo: [560, 0, 260], raio: 0 },
        { id: "T", g: "Módulos", n: "T · Reboque", cap: "Módulo de carga · T", t: "Reboque: <em>Atta T.</em>", c: "O carrinho chega por trás, o pino desce e o Atta puxa o trem. É o milk run da linha.",
          selo: ["dev", "Em desenvolvimento"], cam: [1500, -2800, 1400], alvo: [-700, 0, 250], raio: 0 }
    ];

    /* ---------- passos (altura de rolagem) e trilho ---------- */
    passosEl.innerHTML = P.map(p => `<div data-passo="${p.id}"></div>`).join("");
    const grupos = [...new Set(P.map(p => p.g).filter(Boolean))];
    trilho.innerHTML = grupos.map(g => `<div class="pd-grupo" data-g="${g}"><b>${g}</b><div>${P.map((p, i) => p.g === g ? `<a href="#por-dentro" data-i="${i}">${p.n}</a>` : "").join("")}</div></div>`).join("");
    trilho.addEventListener("click", e => {
        const a = e.target.closest("[data-i]");
        if (!a) return;
        e.preventDefault();
        irPara(Number(a.dataset.i));
    });
    function topoSecao() { return sec.getBoundingClientRect().top + scrollY; }
    function alturaPasso() { return passosEl.firstElementChild ? passosEl.firstElementChild.offsetHeight : innerHeight * .85; }
    function irPara(i) { scrollTo({ top: topoSecao() + i * alturaPasso() + 2, behavior: reduzido ? "auto" : "smooth" }); }

    let atual = -1, cena = null, pedido = false;
    function passoDaRolagem() {
        const r = sec.getBoundingClientRect();
        const k = Math.floor((-r.top + innerHeight * .35) / alturaPasso());
        return Math.max(0, Math.min(P.length - 1, k));
    }
    function mostrarTexto(i) {
        const p = P[i], txt = $("pdTexto");
        $("pdCap").textContent = p.cap;
        $("pdTitulo").innerHTML = p.t;
        $("pdCorpo").textContent = p.c;
        const s = $("pdSelo");
        s.hidden = !p.selo;
        if (p.selo) { s.className = "selo " + p.selo[0]; s.textContent = p.selo[1]; }
        txt.classList.remove("troca"); void txt.offsetWidth; txt.classList.add("troca");
        trilho.querySelectorAll("[data-i]").forEach(a => a.classList.toggle("ativo", Number(a.dataset.i) === i));
        trilho.querySelectorAll(".pd-grupo").forEach(g => g.classList.toggle("ativo", g.dataset.g === p.g));
        const ativo = trilho.querySelector("a.ativo");
        if (ativo && innerWidth <= 900) ativo.scrollIntoView({ block: "nearest", inline: "center" });
    }
    function aoRolar() {
        const r = sec.getBoundingClientRect();
        const total = sec.offsetHeight - innerHeight;
        $("pdBarra").style.width = Math.max(0, Math.min(1, -r.top / Math.max(1, total))) * 100 + "%";
        const i = passoDaRolagem();
        if (i !== atual) { atual = i; mostrarTexto(i); if (cena) cena.irPasso(i); }
    }
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", aoRolar);
    aoRolar();

    /* ---------- 3D ---------- */
    function temWebGL() {
        try { const c = document.createElement("canvas"); return Boolean(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch (e) { return false; }
    }
    function carregarScript(src) {
        return new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
    }
    async function iniciar3D() {
        if (pedido) return;
        pedido = true;
        if (!temWebGL()) { $("pdParado").hidden = false; return; }
        try {
            if (!window.THREE) await carregarScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js");
            cena = await montarCena(window.THREE);
            cena.irPasso(Math.max(0, atual), true);
        } catch (e) {
            console.warn("Por dentro do Atta sem 3D:", e);
            $("pdParado").hidden = false;
        }
    }
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) iniciar3D(); }, { rootMargin: "900px 0px" }).observe(sec);
    } else iniciar3D();

    async function lerModelo(T, arquivo) {
        const r = await fetch(arquivo + "?v=" + VER);
        if (!r.ok) throw new Error("modelo " + arquivo);
        const d = await r.json();
        const g = new T.Group(), pecas = {};
        const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
        d.pecas.forEach(p => {
            const pos = new Int16Array(dec(p.pos)), idx = p.i32 ? new Uint32Array(dec(p.idx)) : new Uint16Array(dec(p.idx));
            const f = new Float32Array(pos.length);
            for (let i = 0; i < pos.length; i += 3) { f[i] = pos[i] / d.esc - d.comp / 2; f[i + 1] = pos[i + 1] / d.esc - d.larg / 2; f[i + 2] = pos[i + 2] / d.esc; }
            const geo = new T.BufferGeometry();
            geo.setAttribute("position", new T.BufferAttribute(f, 3));
            geo.setIndex(new T.BufferAttribute(idx, 1));
            geo.computeVertexNormals();
            const luz = p.papel === "luz", logo = p.papel === "logo";
            const mat = new T.MeshStandardMaterial({
                color: new T.Color(p.cor).convertSRGBToLinear(), roughness: p.papel === "mesa" ? .4 : .62, metalness: p.papel === "mesa" ? .45 : .12,
                emissive: new T.Color(luz ? 0x2BD46A : logo ? 0xFFFFFF : 0).convertSRGBToLinear(), emissiveIntensity: luz ? .9 : logo ? .8 : 0
            });
            const m = new T.Mesh(geo, mat);
            m.userData = { id: p.id, papel: p.papel, base: mat.color.clone() };
            g.add(m);
            pecas[p.id] = m;
        });
        return { g, pecas, d };
    }

    async function montarCena(T) {
        const ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
        ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        ren.outputEncoding = T.sRGBEncoding;
        const s = new T.Scene();
        s.fog = new T.Fog(0x0B0D10, 7000, 16000);
        const cam = new T.PerspectiveCamera(34, 1, 10, 40000);
        cam.up.set(0, 0, 1);
        s.add(new T.HemisphereLight(0xCFE2FF, 0x0B0D10, .75));
        const sol = new T.DirectionalLight(0xffffff, .9); sol.position.set(2000, -1500, 3000); s.add(sol);
        const contra = new T.DirectionalLight(0x6AB0FF, .45); contra.position.set(-2500, 2000, 1200); s.add(contra);
        const azul = 0x1E7BFF, amarelo = 0xF2C230, verde = 0x2BD46A;
        const lin = c => new T.Color(c).convertSRGBToLinear();
        const matP = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: .6, metalness: .15 }, o));

        // chão, grade, fita e tags
        const chao = new T.Mesh(new T.PlaneGeometry(40000, 40000), matP(0x0D1116, { roughness: 1, metalness: 0 }));
        s.add(chao);
        const pts = [];
        for (let v = -8000; v <= 8000; v += 500) { pts.push(v, -8000, 1, v, 8000, 1, -8000, v, 1, 8000, v, 1); }
        const grade = new T.LineSegments(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pts, 3)), new T.LineBasicMaterial({ color: 0x1B222C }));
        s.add(grade);
        const fita = new T.Mesh(new T.PlaneGeometry(14000, 50), new T.MeshBasicMaterial({ color: lin(azul) }));
        fita.position.z = 2; s.add(fita);
        const tags = new T.Group();
        for (let x = -6000; x <= 6000; x += 1800) {
            const t = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshBasicMaterial({ color: 0xE9EEF5 }));
            t.position.set(x + 900, 0, 3); tags.add(t);
            const mi = new T.Mesh(new T.PlaneGeometry(50, 50), new T.MeshBasicMaterial({ color: 0x14181E }));
            mi.position.set(x + 900, 0, 3.5); tags.add(mi);
        }
        s.add(tags);
        // fita magnética e o campo
        const fitaMag = new T.Mesh(new T.PlaneGeometry(14000, 50), new T.MeshBasicMaterial({ color: 0x3A3F47 }));
        fitaMag.position.z = 2.5; s.add(fitaMag);
        const campo = new T.Group();
        for (let x = -2400; x <= 2400; x += 160) {
            const a = new T.Mesh(new T.TorusGeometry(70, 3, 6, 28, Math.PI), new T.MeshBasicMaterial({ color: lin(azul), transparent: true, opacity: .5 }));
            a.rotation.x = Math.PI / 2; a.position.set(x, 0, 0); a.userData.x = x; campo.add(a);
        }
        s.add(campo);

        // o veículo
        const veiculo = new T.Group(); s.add(veiculo);
        const E = await lerModelo(T, BASE_PD + "atta-e.json");
        veiculo.add(E.g);
        const casca = ["110", "142", "150", "420", "430", "640", "650", "651", "661"].map(k => E.pecas[k]).filter(Boolean);
        const mesa = ["330", "331"].map(k => E.pecas[k]).filter(Boolean);
        const rodasDif = ["211", "230"].map(k => E.pecas[k]).filter(Boolean);
        const contorno = new T.Group();
        casca.concat(mesa).forEach(m => {
            const l = new T.LineSegments(new T.EdgesGeometry(m.geometry, 28), new T.LineBasicMaterial({ color: lin(0x6AB0FF), transparent: true, opacity: 0 }));
            m.userData.contorno = l; contorno.add(l);
        });
        E.g.add(contorno);
        // o que fica dentro (genérico)
        const dentro = new T.Group();
        const caixa = (w, d, h, c, x, y, z, o) => { const m = new T.Mesh(new T.BoxGeometry(w, d, h), matP(c, o)); m.position.set(x, y, z); dentro.add(m); return m; };
        caixa(300, 380, 120, 0x2B323C, -200, 0, 100);
        caixa(300, 40, 120, amarelo, -200, -210, 100, { emissive: lin(amarelo), emissiveIntensity: .25 });
        caixa(180, 220, 40, 0x10325F, 170, 0, 190, { emissive: lin(azul), emissiveIntensity: .25 });
        const sensor = caixa(40, 240, 14, 0x1D232B, 370, 0, 14, { emissive: lin(azul), emissiveIntensity: 0 });
        dentro.visible = false;
        veiculo.add(dentro);
        // feixe do sensor de linha
        const feixe = new T.Mesh(new T.ConeGeometry(130, 14, 4, 1, true), new T.MeshBasicMaterial({ color: lin(0x6AB0FF), transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false }));
        feixe.rotation.x = Math.PI / 2; feixe.rotation.y = Math.PI / 4; feixe.position.set(370, 0, 6); veiculo.add(feixe);

        // cabeça do laser / LiDAR
        const cabeca = new T.Group();
        const mastro = new T.Mesh(new T.CylinderGeometry(18, 18, 180, 12), matP(0x2B323C)); mastro.rotation.x = Math.PI / 2; mastro.position.z = 370; cabeca.add(mastro);
        const topoC = new T.Mesh(new T.CylinderGeometry(60, 60, 70, 24), matP(0x1D232B, { emissive: lin(azul), emissiveIntensity: .2 })); topoC.rotation.x = Math.PI / 2; topoC.position.z = 495; cabeca.add(topoC);
        const raioL = new T.Mesh(new T.BoxGeometry(4200, 6, 6), new T.MeshBasicMaterial({ color: 0xFF4D5E, transparent: true, opacity: .8 }));
        raioL.geometry.translate(2100, 0, 0); raioL.position.z = 495; cabeca.add(raioL);
        cabeca.position.set(-300, 0, 0);
        veiculo.add(cabeca);
        const refletores = new T.Group(), REF = [];
        [[3200, 1400], [1200, 3300], [-1400, 3100], [-3300, 1300], [-3000, -1400], [3400, -900]].forEach(([x, y]) => {
            const poste = new T.Mesh(new T.CylinderGeometry(45, 45, 1400, 16), matP(0x2B323C)); poste.rotation.x = Math.PI / 2; poste.position.set(x, y, 700); refletores.add(poste);
            const faixa = new T.Mesh(new T.CylinderGeometry(49, 49, 120, 16), new T.MeshBasicMaterial({ color: 0x8C99AA })); faixa.rotation.x = Math.PI / 2; faixa.position.set(x, y, 495); refletores.add(faixa);
            REF.push({ ang: Math.atan2(y, x - (-300)), faixa });
        });
        s.add(refletores);
        // nuvem do LiDAR: paredes, máquinas e uma pessoa
        const NUV = [];
        const parede = (x0, y0, x1, y1, n) => { for (let i = 0; i < n * 2; i++) { const k = Math.random(); NUV.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.random() * 1600]); } };
        parede(-5200, -3800, 5200, -3800, 700); parede(-5200, 3800, 5200, 3800, 700); parede(-5200, -3800, -5200, 3800, 520); parede(5200, -3800, 5200, 3800, 520);
        const bloco = (cx, cy, w, d, h, n) => { for (let i = 0; i < n; i++) { const f = Math.random() * 4 | 0, k = Math.random() - .5, z = Math.random() * h;
            NUV.push(f === 0 ? [cx + k * w, cy - d / 2, z] : f === 1 ? [cx + k * w, cy + d / 2, z] : f === 2 ? [cx - w / 2, cy + k * d, z] : [cx + w / 2, cy + k * d, z]); } };
        bloco(2400, 1800, 1600, 900, 1400, 600); bloco(-2500, -1600, 1200, 1200, 1100, 500); bloco(-1800, 2200, 2200, 700, 900, 480);
        for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2; NUV.push([1800 + Math.cos(a) * 180, -1500 + Math.sin(a) * 180, Math.random() * 1700]); }
        const nPos = new Float32Array(NUV.length * 3), nCor = new Float32Array(NUV.length * 3), nAng = new Float32Array(NUV.length);
        NUV.forEach((p, i) => { nPos.set(p, i * 3); nAng[i] = Math.atan2(p[1], p[0] + 300); });
        const nGeo = new T.BufferGeometry(); nGeo.setAttribute("position", new T.BufferAttribute(nPos, 3)); nGeo.setAttribute("color", new T.BufferAttribute(nCor, 3));
        const nuvem = new T.Points(nGeo, new T.PointsMaterial({ size: 30, vertexColors: true, sizeAttenuation: true }));
        s.add(nuvem);

        // tração: anel do giro e as rodas mecanum
        const anel = new T.Mesh(new T.RingGeometry(600, 625, 64), new T.MeshBasicMaterial({ color: lin(azul), transparent: true, opacity: .7 }));
        anel.position.z = 3; s.add(anel);
        const mecanum = new T.Group(), RODAS = [];
        [[300, 270, 1], [300, -270, -1], [-300, 270, -1], [-300, -270, 1]].forEach(([x, y, mao]) => {
            const r = new T.Group();
            const cubo = new T.Mesh(new T.CylinderGeometry(42, 42, 64, 20), matP(0x3A4C66, { metalness: .5 })); r.add(cubo);
            [-34, 34].forEach(dy => { const aro = new T.Mesh(new T.CylinderGeometry(66, 66, 6, 24), matP(0x8C99AA, { metalness: .6 })); aro.position.y = dy; r.add(aro); });
            for (let k = 0; k < 10; k++) {
                const a = k / 10 * Math.PI * 2;
                const rl = new T.Mesh(new T.CylinderGeometry(13, 13, 74, 10), matP(0x14181E, { roughness: .9 }));
                const piv = new T.Group(); piv.rotation.y = a; rl.position.x = 64; rl.rotation.z = mao * Math.PI / 4; piv.add(rl); r.add(piv);
            }
            const roda = new T.Group(); roda.add(r); roda.position.set(x, y, 75); mecanum.add(roda);
            RODAS.push({ r, mao, lado: y > 0 ? 1 : -1, frente: x > 0 ? 1 : -1 });
        });
        veiculo.add(mecanum);
        const seta = new T.Mesh(new T.ShapeGeometry((() => { const sh = new T.Shape(); sh.moveTo(0, -60); sh.lineTo(420, -60); sh.lineTo(420, -150); sh.lineTo(640, 0); sh.lineTo(420, 150); sh.lineTo(420, 60); sh.lineTo(0, 60); sh.closePath(); return sh; })()), new T.MeshBasicMaterial({ color: lin(azul), transparent: true, opacity: .55 }));
        seta.position.z = 4; s.add(seta);

        // módulos: carrinho (E), garra (G), rolos (R)
        const carrinho = new T.Group();
        const tampo = new T.Mesh(new T.BoxGeometry(1100, 760, 24), matP(0x8C99AA, { metalness: .4 })); tampo.position.z = 296; carrinho.add(tampo);
        [[-520, -350], [520, -350], [-520, 350], [520, 350]].forEach(([x, y]) => { const p = new T.Mesh(new T.BoxGeometry(34, 34, 240), matP(0x8C99AA, { metalness: .4 })); p.position.set(x, y, 170); carrinho.add(p);
            const rz = new T.Mesh(new T.CylinderGeometry(40, 40, 30, 16), matP(0x14181E)); rz.position.set(x, y, 40); carrinho.add(rz); });
        const carga = new T.Mesh(new T.BoxGeometry(800, 560, 300), matP(0xB88A52, { roughness: .9 })); carga.position.z = 460; carrinho.add(carga);
        s.add(carrinho);
        // Atta G: coluna atrás, braço que estica até a estante e um gripper de dois dedos
        const garra = new T.Group(), estante = new T.Group();
        const COL_X = -330, DECK_Z = 280, L_BRACO = 800;
        const coluna = new T.Mesh(new T.BoxGeometry(120, 160, 900), matP(0x2B323C)); coluna.position.set(COL_X, 0, DECK_Z + 450); garra.add(coluna);
        const trilhoC = new T.Mesh(new T.BoxGeometry(20, 60, 860), matP(0x8C99AA, { metalness: .5 })); trilhoC.position.set(COL_X + 70, 0, DECK_Z + 450); garra.add(trilhoC);
        const carro = new T.Mesh(new T.BoxGeometry(170, 230, 140), matP(azul, { emissive: lin(azul), emissiveIntensity: .12 })); garra.add(carro);
        const braco = new T.Mesh(new T.BoxGeometry(1, 90, 70), matP(0x3A4452, { metalness: .3 })); garra.add(braco);
        const cabecaG = new T.Mesh(new T.BoxGeometry(320, 420, 34), matP(0x2B323C)); garra.add(cabecaG);
        const dedoL = new T.Mesh(new T.BoxGeometry(280, 22, 190), matP(azul, { emissive: lin(azul), emissiveIntensity: .15 })), dedoR = dedoL.clone();
        garra.add(dedoL, dedoR);
        const klt = new T.Mesh(new T.BoxGeometry(400, 300, 170), matP(0x2F6FB0)); s.add(klt);
        veiculo.add(garra);
        // a estante, na frente do Atta: duas prateleiras, a caixa na de baixo
        const EST_X = 925, PRAT_Z = 500;
        [[EST_X - 240, -370], [EST_X + 240, -370], [EST_X - 240, 370], [EST_X + 240, 370]].forEach(([x, y]) => { const m = new T.Mesh(new T.BoxGeometry(40, 40, 1300), matP(0x8C99AA, { metalness: .4 })); m.position.set(x, y, 650); estante.add(m); });
        [PRAT_Z, 1000].forEach(z => { const m = new T.Mesh(new T.BoxGeometry(520, 780, 20), matP(0xC9D0DA, { metalness: .3 })); m.position.set(EST_X, 0, z); estante.add(m); });
        const outra = new T.Mesh(new T.BoxGeometry(400, 300, 170), matP(0x5A6676)); outra.position.set(EST_X, 160, 1095); estante.add(outra);
        const outra2 = outra.clone(); outra2.position.y = -200; outra2.material = matP(0x2F6FB0); estante.add(outra2);
        s.add(estante);
        // quadros-chave da garra: [tempo, braço esticado 0-1, altura do centro da caixa, dedos fechados 0-1, onde a caixa está]
        const KG = [[0, 0, 595, 0, "p"], [1.4, 1, 595, 0, "p"], [2.1, 1, 595, 1, "p"], [2.7, 1, 640, 1, "g"], [4.1, 0, 640, 1, "g"], [5.3, 0, DECK_Z + 85, 1, "g"],
                    [6.0, 0, DECK_Z + 85, 0, "g"], [7.6, 0, DECK_Z + 85, 0, "d"], [8.3, 0, DECK_Z + 85, 1, "d"], [9.5, 0, 640, 1, "g"], [10.9, 1, 640, 1, "g"],
                    [11.5, 1, 595, 1, "g"], [12.2, 1, 595, 0, "g"], [13.6, 0, 595, 0, "p"]];
        const suave = x => x * x * (3 - 2 * x);

        // Atta R: o Atta encosta na esteira, a caixa rola para ele, ele leva até a outra esteira e a caixa rola para fora
        const rolos = new T.Group(), ROLOS_A = [], ROLOS_E1 = [], ROLOS_E2 = [];
        const camaRolos = (cx, h, n, lista, larg) => { const g = new T.Group(); for (let k = 0; k < n; k++) { const rl = new T.Mesh(new T.CylinderGeometry(26, 26, larg || 560, 14), matP(0xC3CCD8, { metalness: .6, roughness: .35 })); rl.position.set(cx - (n - 1) * 48 + k * 96, 0, h); g.add(rl); lista.push(rl); } return g; };
        const camaAtta = camaRolos(0, 300, 9, ROLOS_A); veiculo.add(camaAtta);
        const R_ANDA = 600, LE = 960, E1_X = -470 - LE / 2, E2_X = R_ANDA + 470 + LE / 2;
        const esteira = (cx, lista) => { const g = new T.Group(); g.add(camaRolos(cx, 300, 10, lista, 600));
            const corpo = new T.Mesh(new T.BoxGeometry(LE, 640, 70), matP(0x1D232B)); corpo.position.set(cx, 0, 255); g.add(corpo);
            [-1, 1].forEach(l => { const borda = new T.Mesh(new T.BoxGeometry(LE, 24, 120), matP(0x3A4452)); borda.position.set(cx, l * 320, 300); g.add(borda); });
            [[-430, -280], [430, -280], [-430, 280], [430, 280]].forEach(([x, y]) => { const pe = new T.Mesh(new T.BoxGeometry(50, 50, 220), matP(0x2B323C)); pe.position.set(cx + x, y, 110); g.add(pe); });
            return g; };
        rolos.add(esteira(E1_X, ROLOS_E1), esteira(E2_X, ROLOS_E2));
        const caixaR = new T.Mesh(new T.BoxGeometry(500, 420, 260), matP(0xB88A52, { roughness: .9 })); rolos.add(caixaR);
        s.add(rolos);

        // Atta T (carrega quando chega perto do último passo)
        let Tm = null, carregandoT = false;
        async function garantirT() {
            if (Tm || carregandoT) return;
            carregandoT = true;
            try { Tm = await lerModelo(T, BASE_PD + "atta-t.json"); Tm.g.visible = false; s.add(Tm.g); } catch (e) { console.warn(e); }
        }

        // rótulos na tela
        let rotulos = [];
        const v3 = new T.Vector3();
        function poRotulos(lista) {
            rotEl.innerHTML = (lista || []).map(r => `<span class="pd-rot">${r[0]}</span>`).join("");
            rotulos = (lista || []).map((r, i) => ({ el: rotEl.children[i], p: r[1] }));
        }

        // estado
        let passo = 0, tPasso = 0;
        const camPos = new T.Vector3(...P[0].cam), camAlvo = new T.Vector3(...P[0].alvo), alvoPos = camPos.clone(), alvoAlvo = camAlvo.clone();
        let raio = 0, raioAlvo = 0;
        function irPasso(i, ja) {
            passo = i; tPasso = 0;
            const p = P[i];
            alvoAlvo.set(...p.alvo); alvoPos.set(...p.cam); if (innerWidth < 700) alvoPos.sub(alvoAlvo).multiplyScalar(1.2).add(alvoAlvo); raioAlvo = p.raio;
            if (ja || reduzido) { camPos.copy(alvoPos); camAlvo.copy(alvoAlvo); raio = raioAlvo; }
            poRotulos(p.rot);
            if (i >= P.length - 3) garantirT();
            veiculo.position.set(0, 0, 0); veiculo.rotation.set(0, 0, 0);
        }

        function aplicarRaioX(x) {
            casca.concat(mesa).forEach(m => {
                const o = 1 - .86 * x;
                m.material.transparent = x > .01; m.material.opacity = o; m.material.depthWrite = x < .5;
                if (m.userData.contorno) m.userData.contorno.material.opacity = .75 * x;
            });
            dentro.visible = x > .05;
        }

        function redimensionar() {
            const w = canvas.clientWidth, h = canvas.clientHeight;
            if (!w || !h) return;
            ren.setSize(w, h, false);
            cam.aspect = w / h;
            cam.fov = w < 700 ? 50 : 34;
            // o Atta fica à direita do texto no computador, e acima do texto no celular
            if (w >= 900) cam.setViewOffset(w, h, -w * .17, -h * .02, w, h);
            else cam.setViewOffset(w, h, 0, h * .14, w, h);
            cam.updateProjectionMatrix();
        }
        addEventListener("resize", redimensionar);
        redimensionar();

        let visivel = true, ultimo = performance.now(), relogio = 0;
        new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) { ultimo = performance.now(); requestAnimationFrame(quadro); } }).observe(sec);

        function quadro(agora) {
            if (!visivel) return;
            const dt = Math.min(.05, (agora - ultimo) / 1000) * (reduzido ? .5 : 1);
            ultimo = agora; relogio += dt; tPasso += dt;
            const id = P[passo].id;
            const k = 1 - Math.exp(-dt * 2.6);
            camPos.lerp(alvoPos, k); camAlvo.lerp(alvoAlvo, k);
            raio += (raioAlvo - raio) * k;
            // o "entrar" gira devagar em volta do Atta
            cam.position.copy(camPos);
            if (id === "entrar" && !reduzido) { const a = relogio * .15; const r0 = Math.hypot(camPos.x, camPos.y); const a0 = Math.atan2(camPos.y, camPos.x) + Math.sin(a) * .35; cam.position.set(Math.cos(a0) * r0, Math.sin(a0) * r0, camPos.z); }
            cam.lookAt(camAlvo);
            aplicarRaioX(raio);

            const guia = ["optico", "magnetico"].includes(id), mag = id === "magnetico";
            fita.visible = !mag && !["laser", "lidar"].includes(id);
            tags.visible = fita.visible;
            fitaMag.visible = mag;
            campo.visible = mag;
            sensor.material.emissiveIntensity = guia ? .9 + .3 * Math.sin(relogio * 6) : 0;
            feixe.visible = id === "optico";
            if (mag) campo.children.forEach(a => { a.material.opacity = .15 + .55 * Math.max(0, Math.cos((a.userData.x / 380) - relogio * 4)); });
            // laser e LiDAR
            const laser = id === "laser", lidar = id === "lidar";
            cabeca.visible = laser || lidar;
            raioL.visible = laser;
            refletores.visible = laser;
            nuvem.visible = lidar;
            const giro = relogio * (laser ? 1.6 : 3.2);
            topoC.rotation.y = giro; raioL.rotation.z = giro;
            if (laser) REF.forEach(r => { const d = Math.abs(((giro - r.ang) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); r.faixa.material.color.setHex(d < .08 ? 0xFFFFFF : 0x8C99AA); });
            if (lidar) {
                const c = nGeo.attributes.color.array;
                for (let i = 0; i < nAng.length; i++) {
                    const idade = ((giro - nAng[i]) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
                    const b = idade < 4.5 ? Math.exp(-idade * .55) : 0;
                    c[i * 3] = .12 * b + .02; c[i * 3 + 1] = .48 * b + .03; c[i * 3 + 2] = 1 * b + .05;
                }
                nGeo.attributes.color.needsUpdate = true;
            }
            // tração
            const dif = id === "diferencial", mec = id === "mecanum";
            rodasDif.forEach(m => { m.visible = !mec; m.material.emissive = dif ? lin(azul) : new T.Color(0); m.material.emissiveIntensity = dif ? .55 : 0; });
            mecanum.visible = mec;
            anel.visible = dif;
            seta.visible = mec;
            if (dif) veiculo.rotation.z = relogio * .55;
            if (mec) {
                const ciclo = Math.floor(tPasso / 5) % 3, ang = [Math.PI / 2, Math.PI / 4, 0][ciclo];
                const fase = (tPasso % 5) / 5 * Math.PI * 2, A = 520, vel = Math.cos(fase);
                veiculo.position.set(Math.cos(ang) * A * Math.sin(fase), Math.sin(ang) * A * Math.sin(fase), 0);
                seta.rotation.z = vel >= 0 ? ang : ang + Math.PI;
                seta.position.set(veiculo.position.x + Math.cos(seta.rotation.z) * 650 - Math.cos(seta.rotation.z) * 320, veiculo.position.y + Math.sin(seta.rotation.z) * 650 - Math.sin(seta.rotation.z) * 320, 4);
                const vx = Math.cos(ang) * vel, vy = Math.sin(ang) * vel;
                RODAS.forEach(w => { w.r.rotation.y += dt * 5 * (vx - w.mao * vy); });
            }
            // módulos
            const mE = id === "E", mG = id === "G", mR = id === "R", mT = id === "T";
            carrinho.visible = mE;
            const sobe = mE ? 60 * (.5 - .5 * Math.cos(Math.min(1, Math.max(0, (tPasso % 6 - 1) / 1.6)) * Math.PI) * (tPasso % 6 < 4.4 ? 1 : Math.max(0, 1 - (tPasso % 6 - 4.4) / 1.2))) : 0;
            mesa.forEach(m => { m.position.z = sobe; if (m.userData.contorno) m.userData.contorno.position.z = sobe; });
            carrinho.position.z = sobe;
            garra.visible = estante.visible = klt.visible = mG;
            if (mG) {
                const c = tPasso % KG[KG.length - 1][0];
                let i = 0; while (i < KG.length - 2 && c > KG[i + 1][0]) i++;
                const a = KG[i], b = KG[i + 1], f = suave(Math.min(1, Math.max(0, (c - a[0]) / (b[0] - a[0]))));
                const ext = a[1] + (b[1] - a[1]) * f, H = a[2] + (b[2] - a[2]) * f, fecha = a[3] + (b[3] - a[3]) * f;
                const pontaX = EST_X - L_BRACO * (1 - ext), topo = H + 85 + 40;
                carro.position.set(COL_X + 20, 0, topo);
                braco.scale.x = pontaX - COL_X; braco.position.set((pontaX + COL_X) / 2, 0, topo);
                cabecaG.position.set(pontaX, 0, topo - 8);
                const abre = 150 + 13 + 120 * (1 - fecha);
                dedoL.position.set(pontaX, -abre, H + 20); dedoR.position.set(pontaX, abre, H + 20);
                if (a[4] === "p") klt.position.set(EST_X, 0, 595);
                else if (a[4] === "d") klt.position.set(EST_X - L_BRACO, 0, DECK_Z + 85);
                else klt.position.set(pontaX, 0, H);
            }
            rolos.visible = camaAtta.visible = mR;
            if (mR) {
                const c = tPasso % 12;
                // 0-0.6 caixa entra; 0.6-3 rola da esteira 1 para o Atta; 3.4-5.8 o Atta anda; 6.2-8.6 rola para a esteira 2 e sai; 8.6-11.6 o Atta volta
                const vx = c < 3.4 ? 0 : c < 5.8 ? R_ANDA * suave((c - 3.4) / 2.4) : c < 8.6 ? R_ANDA : R_ANDA * (1 - suave(Math.min(1, (c - 8.6) / 2.6)));
                veiculo.position.x = vx;
                let bx;
                if (c < 3) bx = (E1_X - LE / 2 - 250) + (LE / 2 + 250 - E1_X) * Math.min(1, c / 3);
                else if (c < 6.2) bx = vx;
                else bx = R_ANDA + (E2_X + LE / 2 + 250 - R_ANDA) * Math.min(1, (c - 6.2) / 3.2);
                caixaR.position.set(bx, 0, 456);
                caixaR.visible = !(c > 9.4);
                const rolaE1 = c < 3, rolaA = (c > .5 && c < 3) || (c > 6.2 && c < 8), rolaE2 = c > 6.4 && c < 9.4;
                ROLOS_E1.forEach(r => { if (rolaE1) r.rotation.y += dt * 9; });
                ROLOS_A.forEach(r => { if (rolaA) r.rotation.y += dt * 9; });
                ROLOS_E2.forEach(r => { if (rolaE2) r.rotation.y += dt * 9; });
            }
            E.g.visible = !(mT && Tm);
            if (Tm) {
                Tm.g.visible = mT;
                if (mT) {
                    const c = tPasso % 7, chega = c < 2.2 ? 1 - c / 2.2 : c < 5.6 ? 0 : (c - 5.6) / 1.4;
                    ["810", "811", "812"].forEach(k => { if (Tm.pecas[k]) Tm.pecas[k].position.x = -700 * chega; });
                    const desce = c > 2.4 && c < 5.2 ? Math.min(1, (c - 2.4) / .6) * Math.min(1, (5.2 - c) / .4) : 0;
                    if (Tm.pecas["322"]) Tm.pecas["322"].position.z = -55 * desce;
                }
            }
            // rótulos
            const w = canvas.clientWidth, h = canvas.clientHeight;
            rotulos.forEach(r => {
                v3.set(...r.p).applyMatrix4(veiculo.matrixWorld).project(cam);
                const fora = v3.z > 1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1;
                r.el.style.opacity = fora ? 0 : 1;
                r.el.style.transform = `translate(${(v3.x * .5 + .5) * w}px, ${(-v3.y * .5 + .5) * h - 18}px) translate(-50%, -100%)`;
            });
            ren.render(s, cam);
            requestAnimationFrame(quadro);
        }
        requestAnimationFrame(quadro);
        return { irPasso };
    }
})();
