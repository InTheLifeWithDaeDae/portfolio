(() => {
  const activePill = document.querySelector('.channel-pill[aria-current="page"]');
  if (activePill) {
    const strip = activePill.parentElement;
    if (strip && strip.scrollWidth > strip.clientWidth + 2) {
      strip.scrollLeft = Math.max(0, activePill.offsetLeft - (strip.clientWidth - activePill.offsetWidth) / 2);
    }
  }

  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector("#site-nav");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  const dialog = document.querySelector("#player");
  const frame = document.querySelector("#player-frame");
  const title = document.querySelector("#player-title");
  const link = document.querySelector("#player-link");
  const closeBtn = document.querySelector(".player-close");

  function closePlayer() {
    if (!dialog) return;
    if (frame) frame.removeAttribute("src");
    if (dialog.open) dialog.close();
  }

  document.querySelectorAll("[data-video]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-video");
      const name = btn.getAttribute("data-title") || "Featured work";
      const url = btn.getAttribute("data-url") || "https://www.youtube.com/watch?v=" + id;
      if (title) title.textContent = name;
      if (link) link.href = url;
      if (frame) frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
      else window.open(url, "_blank", "noopener");
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closePlayer);
  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closePlayer();
    });
    dialog.addEventListener("close", () => {
      if (frame) frame.removeAttribute("src");
    });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll(".carousel").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const viewport = carousel.querySelector(".carousel-viewport");
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");
    const dotsWrap = carousel.querySelector(".carousel-dots");
    const count = carousel.querySelector(".carousel-count");
    if (!track) return;
    const slides = Array.from(track.querySelectorAll(".carousel-slide"));
    if (!slides.length) return;

    const behavior = () => (reduceMotion.matches ? "auto" : "smooth");
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const step = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 20;
      return slides[0].offsetWidth + gap;
    };
    const pageCount = () => {
      const max = maxScroll();
      if (max <= 4) return 1;
      return Math.max(1, Math.round(max / step()) + 1);
    };
    const activeIndex = () => {
      const max = maxScroll();
      if (max <= 4) return 0;
      const pages = pageCount();
      if (track.scrollLeft >= max - 4) return pages - 1;
      return Math.min(pages - 1, Math.max(0, Math.round(track.scrollLeft / step())));
    };

    function buildDots() {
      if (!dotsWrap) return;
      const pages = pageCount();
      dotsWrap.innerHTML = "";
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", "Go to slide " + (i + 1) + " of " + pages);
        dot.addEventListener("click", () => {
          const max = maxScroll();
          const left = i === pages - 1 ? max : Math.min(max, i * step());
          track.scrollTo({ left, behavior: behavior() });
        });
        dotsWrap.appendChild(dot);
      }
    }

    function update() {
      const max = maxScroll();
      const scrollable = max > 4;
      carousel.classList.toggle("is-static", !scrollable);
      if (prev) prev.disabled = !scrollable || track.scrollLeft <= 4;
      if (next) next.disabled = !scrollable || track.scrollLeft >= max - 4;
      if (viewport) viewport.classList.toggle("has-more", scrollable && track.scrollLeft < max - 4);
      const pages = pageCount();
      if (dotsWrap && dotsWrap.children.length !== pages) buildDots();
      const idx = activeIndex();
      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((dot, i) => {
          if (i === idx) dot.setAttribute("aria-current", "true");
          else dot.removeAttribute("aria-current");
        });
      }
      if (count) count.textContent = scrollable ? (idx + 1) + " / " + pages : "";
    }

    function go(dir) {
      track.scrollBy({ left: dir * step(), behavior: behavior() });
    }

    if (prev) prev.addEventListener("click", () => go(-1));
    if (next) next.addEventListener("click", () => go(1));

    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    }, { passive: true });

    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    });

    window.addEventListener("resize", () => {
      buildDots();
      update();
    });

    buildDots();
    update();
  });
})();

/* ===== v12.2 · copy email toast, guided project brief ===== */
(() => {
  const EMAIL = 'davonhuntinfo@gmail.com';
  const toast = document.querySelector('.copy-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => { toast.hidden = true; }, 220);
    }, 1800);
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
    }
    return fallbackCopy(text);
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const original = btn.textContent;
    btn.addEventListener('click', async () => {
      const ok = await copyText(EMAIL);
      btn.textContent = ok ? 'Copied!' : EMAIL;
      btn.classList.add('is-copied');
      showToast(ok ? 'Copied! ' + EMAIL : 'Copy failed — email: ' + EMAIL);
      setTimeout(() => { btn.textContent = original; btn.classList.remove('is-copied'); }, 1800);
    });
  });

  const brief = document.querySelector('#project-brief');
  if (!brief) return;
  const state = { type: '', location: '', timeline: '' };
  const nameEl = brief.querySelector('#brief-name');
  const notesEl = brief.querySelector('#brief-notes');
  const preview = brief.querySelector('#brief-preview');
  const emailBtn = brief.querySelector('#brief-email');
  const copyBtn = brief.querySelector('#brief-copy');
  const status = brief.querySelector('#brief-status');

  brief.querySelectorAll('.brief-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.getAttribute('data-brief-group');
      const wasOn = chip.getAttribute('aria-pressed') === 'true';
      brief.querySelectorAll('.brief-chip[data-brief-group="' + group + '"]').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      chip.setAttribute('aria-pressed', wasOn ? 'false' : 'true');
      state[group] = wasOn ? '' : chip.textContent.trim();
      update();
    });
  });
  [nameEl, notesEl].forEach((el) => el && el.addEventListener('input', update));

  function briefText() {
    const name = (nameEl && nameEl.value.trim()) || '';
    const notes = (notesEl && notesEl.value.trim()) || '';
    return [
      'Project Brief for Davon Hunt',
      '',
      'Name / Brand: ' + (name || '—'),
      'Project Type: ' + (state.type || '—'),
      'Location: ' + (state.location || '—'),
      'Target Timeline: ' + (state.timeline || '—'),
      'Notes: ' + (notes || '—'),
      '',
      'Sent from the Davon Hunt portfolio site.'
    ].join('\n');
  }
  function subject() {
    const name = (nameEl && nameEl.value.trim()) || '';
    const parts = ['Project Brief'];
    if (state.type) parts.push(state.type);
    if (name) parts.push(name);
    return parts.join(' · ');
  }
  function update() {
    const text = briefText();
    if (preview) preview.textContent = text;
    if (emailBtn) emailBtn.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(text);
  }
  if (copyBtn) {
    const original = copyBtn.textContent;
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(briefText());
      copyBtn.textContent = ok ? 'Brief Copied!' : 'Copy failed';
      if (status) status.textContent = ok ? 'Brief Copied! Paste it into any email or message.' : 'Could not copy — select the preview text and copy it manually.';
      showToast(ok ? 'Brief Copied!' : 'Copy failed');
      setTimeout(() => { copyBtn.textContent = original; if (status) status.textContent = ''; }, 2200);
    });
  }
  update();
})();


/* v12.2 · vCard download fallback (staging host does not serve .vcf files) */
(() => {
  const VCF = 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:Hunt;Davon;;;\r\nFN:Davon Hunt\r\nORG:DaeDae Innovations\r\nTITLE:Automotive, Powersports & Motorsports Filmmaker\r\nEMAIL;TYPE=INTERNET:davonhuntinfo@gmail.com\r\nNOTE:Bi-Coastal Production Gateway (Atlanta, GA & Los Angeles, CA) | IMDb: https://www.imdb.com/name/nm13055824/ | Hub: https://www.inthelifewithdaedae.net\r\nEND:VCARD\r\n';
  document.querySelectorAll('a[href="davon-hunt.vcf"]').forEach((a) => {
    a.addEventListener('click', (event) => {
      event.preventDefault();
      const blob = new Blob([VCF], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'davon-hunt.vcf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    });
  });

  // v12.3 · optional muted hero loop. Only loads assets/hero-reel.mp4 / .webm if the file exists,
  // so the Virgin Orbit still stays as the hero until Dae Dae drops in a reel. Honors reduced motion.
  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo) {
    const motionToggle = document.querySelector(".hero-motion-toggle");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const exists = async (url) => {
      try {
        const res = await fetch(url, { method: "HEAD", cache: "no-cache" });
        const type = (res.headers.get("content-type") || "").toLowerCase();
        return res.ok && !type.includes("text/html");
      } catch (e) { return false; }
    };
    const setToggle = (playing) => {
      if (!motionToggle) return;
      motionToggle.setAttribute("aria-pressed", String(playing));
      motionToggle.setAttribute("aria-label", playing ? "Pause background reel" : "Play background reel");
      const label = motionToggle.querySelector(".hero-motion-label");
      if (label) label.textContent = playing ? "Pause reel" : "Play reel";
    };
    const hideVideo = () => {
      heroVideo.classList.remove("is-ready");
      heroVideo.pause();
      if (motionToggle) motionToggle.hidden = true;
    };
    const startLoop = async () => {
      if (reduceMotion.matches || saveData || heroVideo.dataset.checked) return;
      heroVideo.dataset.checked = "1";
      const candidates = [];
      if (heroVideo.canPlayType('video/webm; codecs="vp9"') || heroVideo.canPlayType("video/webm")) candidates.push(heroVideo.dataset.webm);
      candidates.push(heroVideo.dataset.mp4);
      let src = null;
      for (const c of candidates) { if (c && await exists(c)) { src = c; break; } }
      if (!src || reduceMotion.matches) return;
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      heroVideo.addEventListener("playing", () => {
        heroVideo.classList.add("is-ready");
        if (motionToggle) motionToggle.hidden = false;
        setToggle(true);
      }, { once: true });
      heroVideo.addEventListener("error", hideVideo);
      heroVideo.src = src;
      try { await heroVideo.play(); } catch (e) { hideVideo(); }
    };
    if (motionToggle) {
      motionToggle.addEventListener("click", () => {
        if (heroVideo.paused) { heroVideo.play().then(() => setToggle(true)).catch(() => setToggle(false)); }
        else { heroVideo.pause(); setToggle(false); }
      });
    }
    const onReduce = () => { if (reduceMotion.matches) hideVideo(); };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onReduce);
    if (document.readyState === "complete") startLoop();
    else window.addEventListener("load", startLoop, { once: true });
  }
})();

// v12.5 · self-hosted automotive videos: only one plays at a time.
(() => {
  const vids = Array.from(document.querySelectorAll(".local-video video"));
  vids.forEach((v) => v.addEventListener("play", () => vids.forEach((o) => { if (o !== v && !o.paused) o.pause(); })));
})();

// v12.12 · dropdown tabs open in-browser modal windows.
(() => {
  const modals = Array.from(document.querySelectorAll("dialog.site-modal"));
  if (!modals.length) return;

  const drops = Array.from(document.querySelectorAll(".explore-drop"));
  const closeDrops = (except) => {
    drops.forEach((d) => { if (d !== except) d.removeAttribute("open"); });
  };
  drops.forEach((d) => {
    d.addEventListener("toggle", () => { if (d.open) closeDrops(d); });
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".explore-drop")) closeDrops();
  });

  let lastFocus = null;
  const openModal = (id) => {
    const dialog = document.getElementById(id);
    if (!dialog || typeof dialog.showModal !== "function") return false;
    modals.forEach((m) => { if (m.open && m !== dialog) m.close(); });
    closeDrops();
    lastFocus = document.activeElement;
    if (!dialog.open) dialog.showModal();
    const body = dialog.querySelector(".site-modal-body");
    if (body) body.scrollTop = 0;
    const closeBtn = dialog.querySelector(".site-modal-close");
    if (closeBtn) closeBtn.focus();
    return true;
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-modal")));
  });

  modals.forEach((dialog) => {
    const closeBtn = dialog.querySelector(".site-modal-close");
    if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    });
  });

  const hashMap = {
    "#selected-work": "modal-work",
    "#commercial": "modal-work",
    "#artists-talent": "modal-work",
    "#partnerships": "modal-services",
    "#work-with-me": "modal-services",
    "#placement-formats": "modal-services",
    "#why-collaborate": "modal-services",
    "#about": "modal-bio",
    "#experience": "modal-bio",
    "#more-about-me": "modal-bio",
    "#for-the-culture": "modal-bio",
    "#talent": "modal-podcasts",
    "#press-features-title": "modal-press",
    "#contact": "modal-contact",
    "#contact-brand": "modal-contact",
    "#contact-production": "modal-contact",
    "#contact-music": "modal-contact",
    "#project-brief": "modal-contact",
    "#modal-brands": "modal-brands",
    "#modal-work": "modal-work",
    "#modal-services": "modal-services",
    "#modal-press": "modal-press",
    "#modal-podcasts": "modal-podcasts",
    "#modal-bio": "modal-bio",
    "#modal-contact": "modal-contact"
  };

  const openFromHash = () => {
    const id = hashMap[location.hash];
    if (id) openModal(id);
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (event) => {
      const id = hashMap[a.getAttribute("href")];
      if (!id) return;
      event.preventDefault();
      openModal(id);
      history.replaceState(null, "", a.getAttribute("href"));
    });
  });
})();

(() => {
  const header = document.querySelector(".v13-nav");
  const nav = document.querySelector("#site-nav");
  const toggle = document.querySelector(".nav-toggle");
  if (!header || !nav || !toggle) return;

  const mobile = window.matchMedia("(max-width: 1120px)");
  const groups = Array.from(nav.querySelectorAll(".nav-dd"));
  let closeTimer = null;

  function setGroup(group, open) {
    const button = group.querySelector(".nav-dd-toggle");
    const menu = group.querySelector(".nav-submenu");
    button.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    group.classList.toggle("is-open", open);
  }
  function closeAll(except = null) {
    groups.forEach((g) => { if (g !== except) setGroup(g, false); });
  }
  function openGroup(group) {
    clearTimeout(closeTimer);
    closeAll(group);
    setGroup(group, true);
  }
  function closeMobile() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  groups.forEach((group) => {
    const button = group.querySelector(".nav-dd-toggle");
    const menu = group.querySelector(".nav-submenu");
    const items = Array.from(menu.querySelectorAll("a"));
    let openedByFocus = false;
    let openedByHover = false;
    let pointerDown = false;

    button.addEventListener("pointerdown", () => { pointerDown = true; });
    button.addEventListener("pointercancel", () => { pointerDown = false; });

    button.addEventListener("focus", () => {
      if (!pointerDown && button.matches(":focus-visible")) {
        const wasOpen = !menu.hidden;
        openGroup(group);
        openedByFocus = !wasOpen;
      }
    });

    button.addEventListener("click", (event) => {
      clearTimeout(closeTimer);
      pointerDown = false;
      // A mouse hover may already have opened the menu. The first click keeps it open.
      if (openedByHover && event.detail > 0) {
        openedByHover = false;
        openGroup(group);
        return;
      }
      if (openedByFocus && event.detail === 0 && !menu.hidden) {
        openedByFocus = false;
        return;
      }
      openedByFocus = false;
      if (menu.hidden) openGroup(group);
      else setGroup(group, false);
    });

    group.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || mobile.matches) return;
      clearTimeout(closeTimer);
      const wasOpen = !menu.hidden;
      openGroup(group);
      openedByHover = !wasOpen;
    });
    group.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") clearTimeout(closeTimer);
    });
    group.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse" || mobile.matches) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        openedByHover = false;
        if (!group.contains(document.activeElement) || !document.activeElement.matches(":focus-visible")) {
          setGroup(group, false);
        }
      }, 160);
    });

    group.addEventListener("focusout", (event) => {
      if (!group.contains(event.relatedTarget)) {
        openedByFocus = false;
        setGroup(group, false);
        pointerDown = false;
      }
    });

    group.addEventListener("keydown", (event) => {
      const index = items.indexOf(document.activeElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openGroup(group);
        openedByFocus = false;
        openedByHover = false;
        let next;
        if (event.key === "ArrowDown") next = index < 0 ? 0 : (index + 1) % items.length;
        else next = index <= 0 ? items.length - 1 : index - 1;
        items[next].focus();
      } else if (index >= 0 && (event.key === "Home" || event.key === "End")) {
        event.preventDefault();
        items[event.key === "Home" ? 0 : items.length - 1].focus();
      } else if (event.key === "Escape" && !menu.hidden) {
        event.preventDefault();
        event.stopPropagation();
        button.focus({ preventScroll: true, focusVisible: false });
        openedByFocus = false;
        openedByHover = false;
        setGroup(group, false);
      }
    });
  });

  nav.querySelectorAll("a.nav-top-link").forEach((a) => {
    a.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && !mobile.matches) {
        clearTimeout(closeTimer);
        closeAll();
      }
    });
  });

  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      clearTimeout(closeTimer);
      closeAll();
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!header.contains(event.target)) {
      closeAll();
      if (nav.classList.contains("open")) closeMobile();
    }
  });

  toggle.addEventListener("click", () => {
    clearTimeout(closeTimer);
    closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const opened = groups.find((g) => g.classList.contains("is-open"));
    if (opened) {
      opened.querySelector(".nav-dd-toggle").focus({ preventScroll: true });
      closeAll();
    } else if (nav.classList.contains("open")) {
      closeMobile();
      toggle.focus();
    }
  });

  mobile.addEventListener("change", () => {
    clearTimeout(closeTimer);
    closeAll();
    closeMobile();
  });
})();
/* Keep Wix attribution in its own space at the end of the footer. */
(() => {
  const placeWixAttribution = () => {
    const badge = document.getElementById("wixheadless-banner-container");
    const footer = document.querySelector("footer.footer");
    if (badge && footer && badge.parentElement !== footer) {
      footer.appendChild(badge);
    }
  };
  const startWixAttribution = () => {
    if (!document.body) return;
    placeWixAttribution();
    new MutationObserver(placeWixAttribution).observe(document.body, {
      childList: true,
      subtree: true
    });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startWixAttribution);
  } else {
    startWixAttribution();
  }
})();