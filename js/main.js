(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#menu-mobile");
  const form = document.querySelector("#form-orcamento");
  const status = document.querySelector("#form-status");
  const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
  const sections = [...navLinks]
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);
  const whatsappNumber = "5531982137379";
  const desktopQuery = window.matchMedia("(min-width: 1140px)");

  function setMenu(open) {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileNav.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (header) header.classList.toggle("is-open", open);
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    desktopQuery.addEventListener("change", function (event) {
      if (event.matches) setMenu(false);
    });
  }

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function updateActiveNav() {
    if (!sections.length) return;
    const offset = window.scrollY + 120;
    let current = null;
    if (window.scrollY > 80) {
      sections.forEach(function (section) {
        if (section.offsetTop <= offset) current = section;
      });
    }
    navLinks.forEach(function (link) {
      const active = current && link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("is-active", Boolean(active));
    });
  }

  function headerOffset() {
    return (header ? header.offsetHeight : 76) + 16;
  }

  function scrollToHash(hash, smooth) {
    const id = String(hash || "").replace(/^#/, "");
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    if (!smooth) root.style.scrollBehavior = "auto";
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
    if (!smooth) root.style.scrollBehavior = previous;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      history.pushState(null, "", hash);
      scrollToHash(hash, true);
    });
  });

  window.addEventListener("hashchange", function () {
    scrollToHash(location.hash, true);
  });

  let allowHashRestore = Boolean(location.hash);

  function stopHashRestore() {
    allowHashRestore = false;
  }

  function restoreHash() {
    if (!allowHashRestore || !location.hash) return;
    scrollToHash(location.hash, false);
  }

  window.addEventListener("load", restoreHash);
  window.setTimeout(restoreHash, 80);
  window.setTimeout(restoreHash, 320);
  window.setTimeout(stopHashRestore, 4000);
  window.addEventListener("wheel", stopHashRestore, { passive: true, once: true });
  window.addEventListener("touchstart", stopHashRestore, { passive: true, once: true });
  document.querySelectorAll("img").forEach(function (img) {
    if (!img.complete) {
      img.addEventListener("load", restoreHash);
    }
  });

  updateHeader();
  updateActiveNav();
  window.addEventListener(
    "scroll",
    function () {
      updateHeader();
      updateActiveNav();
    },
    { passive: true }
  );

  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function setError(field, message) {
    const error = document.querySelector("#erro-" + field.id);
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (!error) return;
    error.hidden = !message;
    error.textContent = message || "";
  }

  function validate(formEl) {
    const fields = {
      nome: formEl.nome.value.trim(),
      telefone: formEl.telefone.value.trim(),
      tipo: formEl.tipo.value.trim(),
      necessidade: formEl.necessidade.value.trim(),
      horario: formEl.horario.value.trim(),
      bairro: formEl.bairro.value.trim(),
    };

    let valid = true;

    if (fields.nome.length < 2) {
      setError(formEl.nome, "Informe o nome completo ou o nome da empresa.");
      valid = false;
    } else {
      setError(formEl.nome, "");
    }

    const phoneDigits = digits(fields.telefone);
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setError(formEl.telefone, "Informe um telefone ou WhatsApp com DDD.");
      valid = false;
    } else {
      setError(formEl.telefone, "");
    }

    if (!fields.tipo) {
      setError(formEl.tipo, "Selecione o tipo de móvel ou estofado.");
      valid = false;
    } else {
      setError(formEl.tipo, "");
    }

    if (fields.necessidade.length < 4) {
      setError(formEl.necessidade, "Descreva o que precisa ser higienizado.");
      valid = false;
    } else {
      setError(formEl.necessidade, "");
    }

    if (fields.horario && fields.horario.length < 2) {
      setError(formEl.horario, "Se informar o horário, use pelo menos 2 caracteres.");
      valid = false;
    } else {
      setError(formEl.horario, "");
    }

    if (fields.bairro.length < 2) {
      setError(formEl.bairro, "Informe o bairro ou a região em Belo Horizonte.");
      valid = false;
    } else {
      setError(formEl.bairro, "");
    }

    return valid ? fields : null;
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const fields = validate(form);

      if (!fields) {
        status.textContent = "Revise os campos destacados antes de enviar.";
        const firstInvalid = form.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const message = [
        "Olá, gostaria de enviar os dados do meu espaço para orçamento.",
        "Nome: " + fields.nome,
        "Telefone/WhatsApp: " + fields.telefone,
        "Tipo de móvel ou estofado: " + fields.tipo,
        "Necessidade: " + fields.necessidade,
        "Melhor horário: " + (fields.horario || "Não informado"),
        "Bairro ou região: " + fields.bairro,
      ].join("\n");

      const url = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message);
      status.textContent = "Abrindo o WhatsApp com os dados preenchidos.";
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
})();
