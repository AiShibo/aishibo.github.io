(() => {
  const scene = document.getElementById('abbey-road');
  const link = document.getElementById('abbey-road-link');
  const band = scene.querySelector('.abbey-road__band');
  const dismiss = scene.querySelector('.abbey-road__dismiss');
  const walkers = band.querySelector('template');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const walkingSpeed = 1.6;
  let sprite;
  let crossing;
  let stillTimer;

  function stop() {
    sprite?.removeEventListener('load', play);
    if (crossing) {
      crossing.onfinish = null;
      crossing.cancel();
      crossing = null;
    }
    clearTimeout(stillTimer);
    if (document.activeElement === dismiss) {
      link.focus({ preventScroll: true });
    }
    if (!scene.hidden) scene.hidePopover?.();
    scene.hidden = true;
  }

  function play() {
    stop();
    scene.hidden = false;
    scene.showPopover?.();
    if (reducedMotion.matches) {
      stillTimer = setTimeout(stop, 4500);
      return;
    }

    // Begin each replay in the pose from the album cover.
    for (const stride of band.getAnimations({ subtree: true })) {
      stride.playbackRate = walkingSpeed;
      stride.currentTime = 0;
    }

    // A full stride in the photograph covers about one figure-height.
    const distance = scene.clientWidth + band.offsetWidth;
    const duration = 1000 * distance / band.offsetHeight;
    const frames = Math.max(1, Math.round(duration * 12 / 1000));
    crossing = band.animate(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100vw)' }],
      { duration, easing: `steps(${frames}, end)` }
    );
    crossing.playbackRate = walkingSpeed;
    crossing.onfinish = stop;
  }

  function requestPlay() {
    if (!sprite || (sprite.complete && !sprite.naturalWidth)) {
      band.replaceChildren(walkers.content.cloneNode(true));
      sprite = band.querySelector('img');
    }
    if (sprite.complete && sprite.naturalWidth) play();
    else sprite.addEventListener('load', play, { once: true });
  }

  link.addEventListener('click', (event) => {
    // The site's smooth-scroll handler would also follow this fragment.
    event.preventDefault();
    event.stopImmediatePropagation();
    requestPlay();
  }, true);
  dismiss.addEventListener('click', stop);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') stop();
  });
  reducedMotion.addEventListener('change', () => {
    if (!scene.hidden) play();
  });

  window.addEventListener('pagehide', stop);
})();
