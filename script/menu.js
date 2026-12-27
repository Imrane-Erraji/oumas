(() => {
  const SECONDS_PER_CARD = 5; // auto-scroll speed: bigger is slower
  const menu = document.querySelector(".menu");
  const view = menu.querySelector(".menu__window");
  const track = menu.querySelector(".menu__track");
  const cards = [...track.children];
  if (!window.gsap) return; // the row can still be swiped

  for (let set = 1; set < 4; set++) {
    cards.forEach((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.querySelector("a").tabIndex = -1;
      track.appendChild(copy);
    });
  }
  menu.classList.add("is-ready");

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = cards.length * 2 * SECONDS_PER_CARD; // one half of the track
  const loop = gsap.to(track, {
    xPercent: -50,
    duration,
    ease: "none",
    repeat: -1,
    paused: true,
  });
  loop.totalTime(duration * 100); // room to go backwards

  let hovering = false,
    dragX = null,
    nudge = null,
    goal = 0;
  const resume = () => {
    if (!still && !hovering && dragX === null && !nudge?.isActive())
      loop.play();
  };
  const move = (direction) => {
    loop.pause();
    goal =
      (nudge?.isActive() ? goal : loop.totalTime()) +
      direction * SECONDS_PER_CARD;
    nudge?.kill();
    nudge = gsap.to(loop, {
      totalTime: goal,
      duration: still ? 0 : 0.6,
      ease: "power3.out",
      onComplete: () => setTimeout(resume),
    });
  };

  const arrows = menu.appendChild(
    Object.assign(document.createElement("div"), { className: "menu__arrows" }),
  );
  [
    ["←", "Previous cookie", -1],
    ["→", "Next cookie", 1],
  ].forEach(([text, label, direction]) => {
    const button = arrows.appendChild(
      Object.assign(document.createElement("button"), {
        type: "button",
        textContent: text,
        ariaLabel: label,
      }),
    );
    button.addEventListener("click", () => move(direction));
  });

  view.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hovering = true;
      loop.pause();
    }
  });
  view.addEventListener("pointerleave", () => {
    hovering = false;
    resume();
  });
  view.addEventListener("focusin", () => loop.pause());
  view.addEventListener("focusout", resume);

  // swipe or drag sideways
  view.addEventListener("pointerdown", (e) => {
    dragX = e.clientX;
    nudge?.kill();
    loop.pause();
  });
  view.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    const cardWidth = track.scrollWidth / track.children.length;
    loop.totalTime(
      loop.totalTime() - ((e.clientX - dragX) / cardWidth) * SECONDS_PER_CARD,
    );
    dragX = e.clientX;
  });
  const drop = () => {
    if (dragX !== null) {
      dragX = null;
      resume();
    }
  };
  ["pointerup", "pointercancel"].forEach((name) =>
    addEventListener(name, drop),
  );

  resume();
})();
