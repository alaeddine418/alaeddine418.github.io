// script principal du portfolio
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;

  // ---- thème clair / sombre (on garde le choix en mémoire)
  const themeBtn = document.querySelector("#theme-toggle");
  try {
    const saved = localStorage.getItem("theme");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) {}
  const majIconeTheme = () => {
    if (!themeBtn) return;
    const clair = root.getAttribute("data-theme") === "light";
    themeBtn.innerHTML = clair
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  };
  majIconeTheme();
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    majIconeTheme();
  });

  // ---- navbar qui change au scroll + bouton retour en haut
  const nav = document.querySelector(".nav");
  const toTop = document.querySelector(".to-top");
  const onScroll = () => {
    nav?.classList.toggle("scrolled", window.scrollY > 20);
    toTop?.classList.toggle("show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll);
  onScroll();
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0 }));

  // ---- menu mobile
  const burger = document.querySelector(".burger");
  const links = document.querySelector(".nav-links");
  burger?.addEventListener("click", () => links.classList.toggle("open"));
  links?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));

  // ---- lien actif dans le menu selon la section visible
  const sections = document.querySelectorAll("section[id]");
  if (sections.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          document.querySelectorAll(".nav-links a").forEach(a =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
  }

  // ---- apparition des éléments au scroll
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        en.target.querySelectorAll(".bar span").forEach(b => (b.style.width = b.dataset.w));
        revealObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  // ---- effet machine à écrire dans le hero
  const typed = document.querySelector(".typed");
  if (typed) {
    const mots = JSON.parse(typed.dataset.words);
    let i = 0, j = 0, efface = false;
    const tick = () => {
      const mot = mots[i];
      typed.textContent = mot.slice(0, j);
      if (!efface && j < mot.length) j++;
      else if (!efface) { efface = true; return setTimeout(tick, 1600); }
      else if (j > 0) j--;
      else { efface = false; i = (i + 1) % mots.length; }
      setTimeout(tick, efface ? 40 : 85);
    };
    tick();
  }

  // ---- compteurs animés
  document.querySelectorAll("[data-count]").forEach(el => {
    const obs = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      const fin = +el.dataset.count;
      let n = 0;
      const step = () => { n++; el.textContent = n + (el.dataset.suffix || ""); if (n < fin) setTimeout(step, 900 / fin); };
      step();
      obs.disconnect();
    });
    obs.observe(el);
  });

  // ---- filtre des projets
  document.querySelectorAll(".filter").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.filter;
      document.querySelectorAll(".project-card").forEach(card => {
        card.classList.toggle("hide", cat !== "all" && !card.dataset.cat.split(" ").includes(cat));
      });
    });
  });

  // ---- lightbox pour agrandir les images
  const lb = document.querySelector(".lightbox");
  if (lb) {
    const lbImg = lb.querySelector("img");
    document.querySelectorAll("[data-zoom]").forEach(el => {
      el.addEventListener("click", () => {
        lbImg.src = el.querySelector("img").src;
        lb.classList.add("open");
      });
    });
    lb.addEventListener("click", () => lb.classList.remove("open"));
    document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });
  }

  // ---- formulaire de contact : ouvre la messagerie avec le message déjà rempli
  const form = document.querySelector("#contact-form");
  form?.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const sujet = encodeURIComponent(d.get("sujet") || "Contact depuis votre portfolio");
    const corps = encodeURIComponent(`${d.get("message")}\n\n— ${d.get("nom")} (${d.get("email")})`);
    window.location.href = `mailto:${form.dataset.to}?subject=${sujet}&body=${corps}`;
    form.querySelector(".form-msg").textContent = "Votre messagerie va s'ouvrir avec le message prêt à envoyer.";
  });

  // année du footer
  document.querySelectorAll(".year").forEach(y => (y.textContent = new Date().getFullYear()));
});
