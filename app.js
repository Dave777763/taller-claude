const $ = s => document.querySelector(s);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const hechas = new Set(leer("hechas", []));
let n = 0, indice = "", curso = "";

CURSO.forEach((m, i) => {
  indice += `<div class="grupo"><h4>${i + 1}. ${m.t}</h4>`;
  curso += `<div class="modulo"><p class="eyebrow">Módulo ${i + 1}</p><h2>${m.t}</h2><p>${m.d}</p></div>`;
  m.l.forEach(l => {
    n++;
    indice += `<a href="#l${n}" data-n="${n}"><span>${n}</span>${l.t}</a>`;
    curso += `<article id="l${n}">
      <div class="num">LECCIÓN ${n}</div><h3>${l.t}</h3><p class="meta">${l.o}</p>
      <div class="video" data-v="${l.v}">
        <img src="https://i.ytimg.com/vi/${l.v}/hqdefault.jpg" alt="" loading="lazy">
        <button aria-label="Reproducir video de ${l.c}"><b>▶</b></button>
      </div>
      <p class="credito">Video de ${l.c} · <a href="https://www.youtube.com/watch?v=${l.v}" target="_blank" rel="noopener">Ver en YouTube</a></p>
      <h5>Ideas clave</h5><ul>${l.k.map(x => `<li>${x}</li>`).join("")}</ul>
      <h5>Para copiar</h5><pre><code>${esc(l.p)}</code></pre>
      <div class="dos"><div><b>Ejercicio</b>${l.e}</div><div><b>Lo lograste si</b>${l.s}</div></div>
      <label class="listo"><input type="checkbox" data-n="${n}"> Lección completada</label>
    </article>`;
  });
  indice += "</div>";
});
indice += `<div class="grupo"><h4>Cierre</h4><a href="#proyecto"><span>★</span>Proyecto final</a></div>`;
$("#indice").innerHTML = indice;
$("#curso").innerHTML = curso;

function avance() {
  const p = Math.round(hechas.size / n * 100);
  $("#barra").style.width = p + "%";
  $("#pct").textContent = p + " %";
  document.querySelectorAll("#indice a[data-n]").forEach(a => {
    const ok = hechas.has(+a.dataset.n);
    a.classList.toggle("hecho", ok);
    a.firstElementChild.textContent = ok ? "✓" : a.dataset.n;
  });
  let sig = 1;
  while (hechas.has(sig) && sig < n) sig++;
  $("#seguir").href = "#l" + sig;
  $("#seguir").textContent = hechas.size ? "Continuar" : "Empezar";
}

document.querySelectorAll(".listo input").forEach(c => {
  c.checked = hechas.has(+c.dataset.n);
  c.onchange = () => {
    c.checked ? hechas.add(+c.dataset.n) : hechas.delete(+c.dataset.n);
    guardar("hechas", [...hechas]);
    avance();
  };
});

// El video se carga solo al pulsar. Abierto como archivo local, YouTube
// no permite insertarlo, así que se abre en una pestaña nueva.
document.querySelectorAll(".video").forEach(d => d.querySelector("button").onclick = () => {
  const id = d.dataset.v;
  if (location.protocol === "file:") return window.open("https://www.youtube.com/watch?v=" + id, "_blank", "noopener");
  d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="Video de la lección" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
});

document.querySelectorAll("pre").forEach(pre => {
  const b = document.createElement("button");
  b.textContent = "Copiar";
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? pre.firstChild.textContent); b.textContent = "Copiado ✓"; }
    catch { b.textContent = "Selecciona y copia"; }
    setTimeout(() => b.textContent = "Copiar", 1500);
  };
  pre.appendChild(b);
});

const sinTildes = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
$("#buscar").oninput = e => {
  const q = sinTildes(e.target.value);
  document.querySelectorAll("#indice .grupo").forEach(g => {
    let visibles = 0;
    g.querySelectorAll("a").forEach(a => {
      const art = document.querySelector(a.getAttribute("href"));
      a.hidden = !sinTildes(art.textContent).includes(q);
      if (!a.hidden) visibles++;
    });
    g.hidden = !visibles;
  });
};

$("#menu").onclick = () => $("#lateral").classList.toggle("abierto");
$("#indice").onclick = e => { if (e.target.closest("a")) $("#lateral").classList.remove("abierto"); };

const tema = t => { document.documentElement.dataset.tema = t; };
tema(leer("tema", matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro"));
$("#tema").onclick = () => {
  const t = document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro";
  tema(t); guardar("tema", t);
};

// Marca en el índice la lección que estás leyendo.
const observador = new IntersectionObserver(es => es.forEach(x => {
  if (x.isIntersecting) document.querySelectorAll("#indice a").forEach(a => a.classList.toggle("activo", a.hash === "#" + x.target.id));
}), { rootMargin: "-20% 0px -70% 0px" });
document.querySelectorAll("article").forEach(a => observador.observe(a));

avance();
