(() => {
  // x/y = centre position (% of hero), w = width. desktop w is ~vw, mobile w is vw.
  // depth: 0 (far) to 1 (near). It drives stacking, float distance and parallax.
  const COOKIES = [
    {
      img: "/cookies/Cookie1.png",
      desktop: [18, 29, 18],
      mobile: [18, 32, 33],
      rot: -14,
      depth: 0.9,
    },
    {
      img: "/cookies/Cookie2.png",
      desktop: [82, 23, 13],
      mobile: [83, 19, 27],
      rot: 18,
      depth: 0.6,
    },
    {
      img: "/cookies/Cookie3.png",
      desktop: [86, 74, 20],
      mobile: [80, 80, 40],
      rot: 11,
      depth: 1,
    },
    {
      img: "/cookies/Cookie4.png",
      desktop: [21, 79, 14],
      mobile: [18, 77, 31],
      rot: 22,
      depth: 0.7,
    },
    {
      img: "/cookies/Cookie5.png",
      desktop: [59, 17, 9],
      mobile: [52, 17, 19],
      rot: -9,
      depth: 0.3,
    },
    {
      img: "/cookies/Cookie1.png",
      desktop: [44, 87, 8],
      mobile: [49, 91, 19],
      rot: -24,
      depth: 0.4,
    },
    {
      img: "/cookies/Cookie2.png",
      desktop: [6, 58, 6],
      mobile: [93, 66, 14],
      rot: -32,
      depth: 0.15,
    },
  ];
  const MOTION = {
    speed: 1, // higher = faster floating
    floatY: 18,
    floatX: 9,
    tilt: 4, // px, px, degrees
    parallax: 34, // max px for the nearest cookie
    hoverScale: 1.1,
  };

  const hero = document.querySelector(".hero");
  const layer = hero.querySelector(".hero__cookies");

  const div = (className, parent) =>
    parent.appendChild(
      Object.assign(document.createElement("div"), { className }),
    );

  // .cookie (position) > enter > parallax > float > hover
  // Each animation owns one wrapper, so transforms never overwrite each other.
  const items = COOKIES.map((cfg) => {
    const root = div("cookie", layer);
    const [x, y, w] = cfg.desktop,
      [mx, my, mw] = cfg.mobile;
    Object.entries({ x, y, w, mx, my, mw }).forEach(([k, v]) =>
      root.style.setProperty(`--${k}`, v),
    );
    root.style.zIndex = cfg.depth > 0.65 ? 7 : 2; // near cookies pass in front of the type
    const enter = div("cookie__enter", root);
    const parallax = div("cookie__parallax", enter);
    const float = div("cookie__float", parallax);
    const hover = div("cookie__hover", float);
    const shadow = div("cookie__shadow", hover);
    const img = hover.appendChild(new Image(720, 700));
    img.alt = "";
    img.decoding = "async";
    img.src = cfg.img;
    hover.style.transform = `rotate(${cfg.rot}deg)`;
    return { cfg, root, enter, parallax, float, hover, shadow };
  });

  if (!window.gsap) return; // CDN blocked: the static composition still shows

  gsap.matchMedia().add(
    {
      all: "all",
      mobile: "(max-width: 700px)",
      mouse: "(hover: hover) and (pointer: fine)",
      reduce: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { mobile, mouse, reduce } = context.conditions;
      const cleanups = [];
      const rand = gsap.utils.random;
      items.forEach(({ hover, cfg }) => gsap.set(hover, { rotation: cfg.rot }));

      const startFloat = ({ float, cfg }) => {
        const amount = (0.55 + cfg.depth * 0.45) * (mobile ? 0.6 : 1);
        const axes = { y: MOTION.floatY, rotation: MOTION.tilt };
        if (!mobile) axes.x = MOTION.floatX;
        Object.entries(axes).forEach(([prop, range]) => {
          const reach = range * amount * rand([-1, 1]);
          const duration = rand(2.8, 5.2) / MOTION.speed;
          const tween = gsap.fromTo(
            float,
            { [prop]: -reach },
            {
              [prop]: reach,
              duration,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              paused: true,
            },
          );
          tween.totalTime(duration / 2).play(); // midpoint = 0, so there is no jump
          gsap.fromTo(tween, { timeScale: 0 }, { timeScale: 1, duration: 1.5 }); // ease into motion
        });
      };

      if (!reduce) {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(
            ".hero__title",
            { yPercent: 35, scale: 0.88, autoAlpha: 0, duration: 1.3 },
            0.1,
          )
          .from(
            [".hero__tagline", ".hero__note"],
            { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.12 },
            0.45,
          );

        items.forEach((item, i) => {
          const [x, y] = mobile ? item.cfg.mobile : item.cfg.desktop;
          // Enter from the direction of the cookie's own side of the screen
          gsap.from(item.enter, {
            x: (x - 50) * (mobile ? 4 : 12),
            y: (y - 50) * (mobile ? 5 : 9),
            rotation: rand(-70, 70),
            scale: 0.4,
            autoAlpha: 0,
            duration: 1.6,
            delay: 0.25 + i * 0.11,
            ease: "expo.out",
            onComplete: () => context.add(() => startFloat(item)),
          });
        });
      }

      if (mouse) {
        items.forEach(({ cfg, root, float, hover, shadow }) => {
          const baseZ = root.style.zIndex;
          const duration = reduce ? 0 : 0.5;
          const tl = gsap
            .timeline({
              paused: true,
              defaults: { duration, ease: "power3.out" },
              onReverseComplete: () => {
                root.style.zIndex = baseZ;
              },
            })
            .to(
              hover,
              {
                scale: reduce ? 1 : MOTION.hoverScale,
                rotation: reduce ? cfg.rot : cfg.rot * 0.3,
              },
              0,
            )
            .to(shadow, { opacity: 0.85, scale: 1.12 }, 0);
          const over = () => {
            root.style.zIndex = 20;
            tl.play();
          };
          const out = () => tl.reverse();
          float.addEventListener("pointerenter", over);
          float.addEventListener("pointerleave", out);
          cleanups.push(() => {
            float.removeEventListener("pointerenter", over);
            float.removeEventListener("pointerleave", out);
            root.style.zIndex = baseZ;
          });
        });
      }

      if (mouse && !mobile && !reduce) {
        const movers = items.map(({ parallax, cfg }) => ({
          strength: MOTION.parallax * (0.2 + cfg.depth * 0.8),
          x: gsap.quickTo(parallax, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(parallax, "y", { duration: 0.9, ease: "power3" }),
        }));
        const shift = (nx, ny) =>
          movers.forEach((m) => {
            m.x(nx * m.strength);
            m.y(ny * m.strength);
          });
        const move = (e) => {
          const r = hero.getBoundingClientRect(); // read only; nothing is tied to scroll
          shift(
            ((e.clientX - r.left) / r.width - 0.5) * 2,
            ((e.clientY - r.top) / r.height - 0.5) * 2,
          );
        };
        const reset = () => shift(0, 0);
        hero.addEventListener("pointermove", move, { passive: true });
        hero.addEventListener("pointerleave", reset);
        cleanups.push(() => {
          hero.removeEventListener("pointermove", move);
          hero.removeEventListener("pointerleave", reset);
        });
      }

      return () => cleanups.forEach((fn) => fn());
    },
  );
})();

// Touch screens only: cookies lean toward your finger, and a tapped cookie pops.
(() => {
  if (!window.gsap) return;
  const hero = document.querySelector(".hero");
  const PULL = 28; // max px a cookie moves toward the finger
  const POP = 1.22; // size of a tapped cookie

  gsap
    .matchMedia()
    .add(
      "(pointer: coarse) and (prefers-reduced-motion: no-preference)",
      () => {
        const cookies = [...hero.querySelectorAll(".cookie")].map((root) => {
          const target = root.querySelector(".cookie__parallax");
          return {
            root,
            strength: PULL * Math.min(1, root.offsetWidth / 140), // bigger = closer = moves more
            x: gsap.quickTo(target, "x", { duration: 0.6, ease: "power3" }),
            y: gsap.quickTo(target, "y", { duration: 0.6, ease: "power3" }),
          };
        });
        const shift = (nx, ny) =>
          cookies.forEach((c) => {
            c.x(nx * c.strength);
            c.y(ny * c.strength);
          });
        const follow = (e) => {
          const r = hero.getBoundingClientRect(),
            t = e.touches[0];
          shift(
            ((t.clientX - r.left) / r.width - 0.5) * 2,
            ((t.clientY - r.top) / r.height - 0.5) * 2,
          );
        };
        const release = () => shift(0, 0);
        const tap = (e) => {
          const root = e.target.closest(".cookie");
          if (!root) return;
          gsap.fromTo(
            root.querySelector(".cookie__hover"),
            { scale: 1 },
            {
              scale: POP,
              duration: 0.22,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
              overwrite: "auto",
            },
          );
          gsap.to(root.querySelector("img"), {
            keyframes: { rotation: [0, -12, 9, 0] },
            duration: 0.6,
            overwrite: true,
          });
        };

        // passive listeners never block normal scrolling
        const events = {
          touchstart: follow,
          touchmove: follow,
          touchend: release,
          touchcancel: release,
          click: tap,
        };
        Object.entries(events).forEach(([name, fn]) =>
          hero.addEventListener(name, fn, { passive: true }),
        );
        return () =>
          Object.entries(events).forEach(([name, fn]) =>
            hero.removeEventListener(name, fn),
          );
      },
    );
})();
