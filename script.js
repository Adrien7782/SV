document.addEventListener('DOMContentLoaded', () => {
  const ctas = document.querySelectorAll('.cta');
  const card = document.querySelector('.card');
  const note = document.querySelector('.note');
  const heartsContainer = document.querySelector('.hearts');
  const media = document.querySelector('.gif-wrap video, .gif-wrap img');
  const responseTitle = document.querySelector('.response-title');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!ctas.length || !card) return;

  const noBtn = [...ctas].find((btn) => btn.textContent.trim().toLowerCase() === 'non');
  const yesBtn = [...ctas].find((btn) => btn.textContent.trim().toLowerCase() === 'oui');

  let yesScale = 1;
  const yesMaxScale = 5.0;
  const yesStep = 0.08;

  // --- Bouton "Non" qui fuit et fait grossir le bouton Oui ---
  if (noBtn) {
    noBtn.style.position = 'relative';
    noBtn.style.zIndex = '2';
    noBtn.style.transition = 'transform 260ms ease';

    const originRect = noBtn.getBoundingClientRect();
    const originCenter = {
      x: originRect.left + originRect.width / 2,
      y: originRect.top + originRect.height / 2,
    };
    const originalTransform = 'translate(0px, 0px)';
    noBtn.style.transform = originalTransform;

    let lastMouseMove = Date.now();
    let lastPointer = { x: null, y: null };

    const flee = (event) => {
      const btnRect = noBtn.getBoundingClientRect();
      const pointer = { x: event.clientX, y: event.clientY };
      lastMouseMove = Date.now();
      lastPointer = { ...pointer };

      const btnCenter = {
        x: btnRect.left + btnRect.width / 2,
        y: btnRect.top + btnRect.height / 2,
      };
      const distance = Math.hypot(btnCenter.x - pointer.x, btnCenter.y - pointer.y) || 1;

      const safeRadius = 260;
      if (distance < safeRadius) {
        const target = pickRandomPosition(btnRect, pointer);
        const offsetX = target.x - originCenter.x;
        const offsetY = target.y - originCenter.y;
        noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        growYesButton(yesBtn, () => {
          yesScale = Math.min(yesMaxScale, yesScale + yesStep);
          return yesScale;
        });
      }
    };

    card.addEventListener('mousemove', flee);
    noBtn.addEventListener('mouseenter', flee);

    noBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (note) note.textContent = 'Essaie donc le bouton de gauche 😉';
      if (heartsContainer && !prefersReducedMotion) {
        makeAllBrokenHearts(heartsContainer);
        addBrokenHearts(heartsContainer, 40, 140);
      }
      swapGif(media, 'assets/Non.mp4');
      if (responseTitle) responseTitle.textContent = 'NOOOOOOOOOONNNNNNN ! 💔';
      hideButtons(ctas);
    });

    // Retour à l'origine après 5 s d'inactivité si le curseur n'est pas sur l'origine.
    setInterval(() => {
      const idle = Date.now() - lastMouseMove > 5000;
      const cursorAway =
        lastPointer.x === null ||
        Math.hypot(lastPointer.x - originCenter.x, lastPointer.y - originCenter.y) > 5;
      if (idle && cursorAway) {
        noBtn.style.transform = originalTransform;
      }
    }, 600);
  }

  // --- Gestion des clics sur tous les CTA ---
  ctas.forEach((cta) => {
    cta.addEventListener('click', (event) => {
      if (cta.getAttribute('href') === '#') {
        event.preventDefault();
        if (note) note.textContent = 'Je t’attends juste derrière ce clic... ❤️';
      }

      card.classList.add('spark');
      cta.classList.add('clicked');
      setTimeout(() => {
        card.classList.remove('spark');
        cta.classList.remove('clicked');
      }, 650);

      if (cta === yesBtn) {
        if (heartsContainer && !prefersReducedMotion) addBackgroundHearts(heartsContainer, 50, 140);
        swapGif(media, 'assets/Oui.mp4');
        if (responseTitle) responseTitle.textContent = 'YEAAAAAH';
      }

      // Masquer les deux boutons après un clic sur l'un d'eux.
      hideButtons(ctas);
    });
  });
});

function pickRandomPosition(btnRect, pointer) {
  const margin = 12;
  const halfW = btnRect.width / 2;
  const halfH = btnRect.height / 2;
  const minX = margin + halfW;
  const maxX = window.innerWidth - margin - halfW;
  const minY = margin + halfH;
  const maxY = window.innerHeight - margin - halfH;
  const minDistanceFromPointer = 220;

  for (let i = 0; i < 12; i++) {
    const x = rand(minX, maxX);
    const y = rand(minY, maxY);
    const d = Math.hypot(x - pointer.x, y - pointer.y);
    if (d >= minDistanceFromPointer) {
      return { x, y };
    }
  }

  // Fallback : place le bouton à l'opposé du curseur, limité à l'écran.
  const angle =
    Math.atan2(pointer.y - (btnRect.top + halfH), pointer.x - (btnRect.left + halfW)) + Math.PI;
  const distance = 260;
  const fx = clamp(pointer.x + Math.cos(angle) * distance, minX, maxX);
  const fy = clamp(pointer.y + Math.sin(angle) * distance, minY, maxY);
  return { x: fx, y: fy };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function addBackgroundHearts(container, count = 40, maxTotal = 120) {
  const existing = Array.from(container.children);
  while (existing.length > maxTotal) {
    existing.shift().remove();
  }

  for (let i = 0; i < count; i++) {
    const h = document.createElement('span');
    const duration = rand(9, 16);
    const delay = -rand(0, 8);
    h.style.left = `${rand(0, 100)}%`;
    h.style.animationDuration = `${duration}s`;
    h.style.animationDelay = `${delay}s`;
    container.appendChild(h);
  }
}

function addBrokenHearts(container, count = 30, maxTotal = 120) {
  const existing = Array.from(container.querySelectorAll('.broken-emoji'));
  while (existing.length > maxTotal) {
    existing.shift().remove();
  }

  for (let i = 0; i < count; i++) {
    const b = document.createElement('span');
    b.className = 'broken-emoji';
    b.textContent = '💔';
    b.style.left = `${rand(0, 100)}%`;
    b.style.fontSize = `${rand(18, 26)}px`;
    b.style.animationDuration = `${rand(7, 13)}s`;
    b.style.animationDelay = `${-rand(0, 6)}s`;
    container.appendChild(b);
  }
}

function makeAllBrokenHearts(container) {
  const currentCount = container.children.length || 20;
  container.innerHTML = '';
  addBrokenHearts(container, currentCount, currentCount + 40);
}

function swapGif(mediaEl, newSrc) {
  if (!mediaEl || !newSrc) return;
  const isVideo = mediaEl.tagName.toLowerCase() === 'video';
  mediaEl.setAttribute('src', newSrc);
  if (isVideo) {
    mediaEl.play().catch(() => {});
  }
}

function hideButtons(ctas) {
  ctas.forEach((btn) => (btn.style.display = 'none'));
}

function growYesButton(yesBtn, nextScale) {
  if (!yesBtn) return;
  const scale = nextScale();
  yesBtn.style.scale = `${scale}`;
}
