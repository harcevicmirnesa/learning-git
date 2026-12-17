/* Each section builds a GSAP timeline from the SVG's before-state.
   Replay throws that timeline away and builds a fresh one. */

(function () {
  const captionFallback = "The written guide above still stands. The picture needs the GSAP library, which did not load.";

  if (!window.gsap) {
    document.querySelectorAll(".stage-caption").forEach((node) => {
      node.textContent = captionFallback;
    });
    return;
  }

  const animations = {
    repository: animateRepository,
    clone: animateClone,
    branch: animateBranch,
    commit: animateCommit,
    "push-pull": animatePushPull,
    diff: animateDiff,
    merge: animateMerge,
    rebase: animateRebase,
    conflict: animateConflict,
    "pull-request": animatePullRequest,
    issue: animateIssue,
  };

  document.querySelectorAll(".concept").forEach((section) => {
    const build = animations[section.dataset.anim];
    if (build) mount(section, build);
  });

  setupSpy();

  function prefersReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function mount(section, build) {
    const caption = section.querySelector(".stage-caption");
    const bar = section.querySelector(".progress > span");
    const button = section.querySelector("[data-replay]");
    const frame = section.querySelector(".stage-frame");
    let tl = null;

    const play = () => {
      try {
        if (tl) tl.kill();
        tl = build(section, caption);
        tl.eventCallback("onUpdate", () => {
          bar.style.transform = `scaleX(${tl.progress()})`;
        });
        if (prefersReduced()) {
          tl.progress(1);
          if (caption.dataset.final) caption.textContent = caption.dataset.final;
          bar.style.transform = "scaleX(1)";
          return;
        }
        bar.style.transform = "scaleX(0)";
        tl.play(0);
      } catch (error) {
        caption.textContent = "This picture hit a snag. Reload the page to try it again.";
        console.error(error);
      }
    };

    try {
      tl = build(section, caption);
      tl.pause(0);
    } catch (error) {
      console.error(error);
    }

    button.addEventListener("click", play);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(frame);
  }

  function svgOf(section) {
    return section.querySelector(".stage-frame svg");
  }

  function prepare(svg) {
    svg.querySelectorAll("[data-x]").forEach((node) => {
      gsap.set(node, {
        x: Number(node.dataset.x),
        y: Number(node.dataset.y),
        scale: 1,
        transformOrigin: "0px 0px",
      });
    });
    svg.querySelectorAll(".later").forEach((node) => {
      gsap.set(node, { opacity: 0 });
    });
    svg.querySelectorAll(".draw").forEach((path) => {
      const len = path.getTotalLength() || 1;
      gsap.set(path, {
        strokeDasharray: len,
        strokeDashoffset: len,
        opacity: 1,
      });
    });
  }

  function say(tl, caption, text, at) {
    tl.call(() => {
      caption.textContent = text;
    }, null, at);
  }

  function revealLine(tl, path, at, duration) {
    tl.to(path, { strokeDashoffset: 0, duration: duration || 0.5, ease: "power1.inOut" }, at);
  }

  function pop(tl, el, at) {
    gsap.set(el, { opacity: 0, scale: 0.55, transformOrigin: "0px 0px" });
    tl.to(el, { opacity: 1, scale: 1, duration: 0.42, ease: "back.out(1.5)" }, at);
  }

  function appear(tl, el, at, duration) {
    gsap.set(el, { opacity: 0 });
    tl.to(el, { opacity: 1, duration: duration || 0.4 }, at);
  }

  function shift(tl, el, at, duration) {
    tl.to(
      el,
      {
        x: Number(el.dataset.x2),
        y: Number(el.dataset.y2),
        duration: duration || 0.65,
        ease: "power2.inOut",
      },
      at
    );
  }

  function animateRepository(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    prepare(svg);
    const files = svg.querySelectorAll(".file");
    const plate = svg.querySelector(".git-plate");
    gsap.set(files, { y: 12 });
    gsap.set(plate, { y: -10 });

    say(tl, caption, "A repository starts as the project folder on your machine.", 0.1);
    tl.to(files, { opacity: 1, y: 0, duration: 0.4, stagger: 0.14 }, 0.35);
    say(tl, caption, "Git adds a hidden .git directory. That history is what makes the folder a repository.", 1.7);
    tl.to(plate, { opacity: 1, y: 0, duration: 0.4 }, 1.85);
    say(tl, caption, "A host such as GitHub keeps another copy. That copy is a remote, often named origin.", 3.15);
    revealLine(tl, svg.querySelector(".link"), 3.25, 0.45);
    tl.to(svg.querySelector(".head"), { opacity: 1, duration: 0.2 }, 3.6);
    tl.to(svg.querySelector(".remote"), { opacity: 1, duration: 0.45 }, 3.65);
    say(tl, caption, caption.dataset.final, 4.4);
    return tl;
  }

  function animateClone(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    prepare(svg);
    const packet = svg.querySelector(".packet");
    const files = svg.querySelectorAll(".local-file");
    gsap.set(files, { y: 8 });

    say(tl, caption, "The project already lives on a host. origin is the name Git will use for that source.", 0.1);
    appear(tl, svg.querySelector(".arrow-label"), 0.8);
    revealLine(tl, svg.querySelector(".arrow"), 0.85, 0.4);
    tl.to(svg.querySelector(".head"), { opacity: 1, duration: 0.2 }, 1.15);
    say(tl, caption, "Clone copies the commits onto your machine, not only the latest files.", 1.5);
    appear(tl, packet, 1.6, 0.15);
    shift(tl, packet, 1.75, 0.8);
    tl.to(packet, { opacity: 0, duration: 0.2 }, 2.5);
    tl.to(files, { opacity: 1, y: 0, duration: 0.35, stagger: 0.12 }, 2.5);
    say(tl, caption, "The new folder has its own .git. origin remembers where the copy came from.", 3.3);
    tl.to(svg.querySelector(".local-git"), { opacity: 1, duration: 0.4 }, 3.4);
    say(tl, caption, caption.dataset.final, 4.3);
    return tl;
  }

  function animateBranch(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    prepare(svg);
    const label = svg.querySelector(".label.feature");

    say(tl, caption, "main is a pointer to the latest commit on the shared line.", 0.15);
    say(tl, caption, "Creating feature adds a second pointer. Your files stay as they are.", 1.35);
    appear(tl, label, 1.45, 0.3);
    revealLine(tl, svg.querySelector(".stem"), 1.9, 0.35);
    pop(tl, svg.querySelector(".c4"), 2.3);
    tl.to(label, { x: Number(label.dataset.x1), y: Number(label.dataset.y1), duration: 0.4 }, 2.3);
    revealLine(tl, svg.querySelector(".arm"), 2.75, 0.4);
    pop(tl, svg.querySelector(".c5"), 3.15);
    shift(tl, label, 3.15, 0.45);
    say(tl, caption, caption.dataset.final, 3.7);
    return tl;
  }

  function animateCommit(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    prepare(svg);
    gsap.set(svg.querySelector(".old-line"), { opacity: 1 });

    say(tl, caption, "You edit styles.css in the working tree. History has not changed yet.", 0.15);
    appear(tl, svg.querySelector(".hl-edit"), 0.7, 0.25);
    tl.to(svg.querySelector(".old-line"), { opacity: 0, duration: 0.25 }, 1.15);
    appear(tl, svg.querySelector(".new-line"), 1.15, 0.25);
    say(tl, caption, "Staging marks the edit that belongs in the next snapshot.", 1.8);
    appear(tl, svg.querySelector(".staged"), 1.95, 0.3);
    say(tl, caption, "A commit stores that snapshot and a message about why it changed.", 2.8);
    revealLine(tl, svg.querySelector(".connector"), 2.9, 0.35);
    pop(tl, svg.querySelector(".c3"), 3.2);
    appear(tl, svg.querySelector(".message"), 3.35, 0.35);
    say(tl, caption, caption.dataset.final, 4.15);
    return tl;
  }

  function animatePushPull(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    prepare(svg);
    const pushTraveler = svg.querySelector(".traveler-push");
    const pullTraveler = svg.querySelector(".traveler-pull");

    say(tl, caption, "Your machine has a commit the hosted repo has not seen yet.", 0.15);
    say(tl, caption, "Push sends that commit and moves the remote branch pointer.", 1.2);
    appear(tl, svg.querySelector(".dir-push"), 1.25, 0.2);
    revealLine(tl, svg.querySelector(".arrow-push"), 1.3, 0.3);
    tl.to(svg.querySelector(".head-push"), { opacity: 1, duration: 0.15 }, 1.5);
    appear(tl, pushTraveler, 1.45, 0.12);
    shift(tl, pushTraveler, 1.55, 0.75);
    tl.to(svg.querySelector(".remote-c3"), { opacity: 1, duration: 0.2 }, 2.25);
    tl.to(pushTraveler, { opacity: 0, duration: 0.15 }, 2.25);
    appear(tl, svg.querySelector(".stays"), 2.3, 0.3);
    say(tl, caption, "The uncommitted edit stays home. Push only sends commits.", 2.45);
    say(tl, caption, "A teammate's commit lands on the host. Pull brings it down.", 3.7);
    pop(tl, svg.querySelector(".remote-c4"), 3.8);
    appear(tl, svg.querySelector(".dir-pull"), 4.15, 0.2);
    revealLine(tl, svg.querySelector(".arrow-pull"), 4.2, 0.3);
    tl.to(svg.querySelector(".head-pull"), { opacity: 1, duration: 0.15 }, 4.4);
    appear(tl, pullTraveler, 4.35, 0.12);
    shift(tl, pullTraveler, 4.45, 0.75);
    tl.to(svg.querySelector(".local-c4"), { opacity: 1, duration: 0.2 }, 5.15);
    tl.to(pullTraveler, { opacity: 0, duration: 0.15 }, 5.15);
    say(tl, caption, caption.dataset.final, 5.5);
    return tl;
  }

  function animateDiff(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    prepare(svg);
    svg.querySelectorAll(".gone").forEach((node) => gsap.set(node, { opacity: 1 }));
    svg.querySelectorAll(".editable").forEach((node) => gsap.set(node, { fill: "#1b1714" }));

    say(tl, caption, "Both branches start from the same greeting.", 0.15);
    say(tl, caption, "feature changes the signature and the string it returns.", 1.3);
    svg.querySelectorAll(".gone").forEach((node) => {
      tl.to(node, { opacity: 0, duration: 0.25 }, 1.45);
    });
    svg.querySelectorAll(".added").forEach((node) => {
      tl.to(node, { opacity: 1, duration: 0.25 }, 1.55);
    });
    svg.querySelectorAll(".hl-del").forEach((node) => {
      tl.to(node, { opacity: 1, duration: 0.3 }, 1.7);
    });
    svg.querySelectorAll(".hl-add").forEach((node) => {
      tl.to(node, { opacity: 1, duration: 0.3 }, 1.7);
    });
    svg.querySelectorAll(".editable").forEach((node) => {
      tl.to(node, { fill: "#8f2d2d", duration: 0.3 }, 1.7);
    });
    svg.querySelectorAll(".strike").forEach((path) => revealLine(tl, path, 1.9, 0.35));
    appear(tl, svg.querySelector(".minus"), 2.1, 0.25);
    appear(tl, svg.querySelector(".plus"), 2.1, 0.25);
    say(tl, caption, "Git computes this view when you ask. The commit itself stores snapshots.", 2.7);
    appear(tl, svg.querySelector(".key"), 2.85, 0.35);
    say(tl, caption, caption.dataset.final, 3.6);
    return tl;
  }

  function animateMerge(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    prepare(svg);
    const label = svg.querySelector(".label.main");

    say(tl, caption, "Both lines have new commits, so main cannot slide forward.", 0.2);
    say(tl, caption, "Merge writes a commit with two parents and moves the main pointer there.", 1.5);
    revealLine(tl, svg.querySelector(".to-merge"), 1.65, 0.45);
    revealLine(tl, svg.querySelector(".from-feature"), 1.75, 0.45);
    pop(tl, svg.querySelector(".merge-node"), 2.2);
    shift(tl, label, 2.25, 0.5);
    say(tl, caption, caption.dataset.final, 3.15);
    return tl;
  }

  function animateRebase(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
    prepare(svg);
    svg.querySelectorAll(".old-name").forEach((node) => gsap.set(node, { opacity: 1 }));
    gsap.set(svg.querySelector(".feature-line"), { opacity: 1 });
    const c4 = svg.querySelector(".c4");
    const c5 = svg.querySelector(".c5");
    const label = svg.querySelector(".label.feature");

    say(tl, caption, "main has moved on. feature still starts from an older commit.", 0.2);
    say(tl, caption, "Rebase replays your commits on top of today's main. They become new commits.", 1.55);
    tl.set(svg.querySelectorAll(".ghost"), { opacity: 0.45 }, 1.7);
    tl.to(svg.querySelector(".feature-line"), { opacity: 0.28, duration: 0.35 }, 1.7);
    revealLine(tl, svg.querySelector(".replay-line"), 1.7, 0.7);
    tl.to(c4, { x: Number(c4.dataset.x2), y: Number(c4.dataset.y2), duration: 0.7 }, 1.85);
    tl.to(c4.querySelector(".old-name"), { opacity: 0, duration: 0.2 }, 2.4);
    tl.to(c4.querySelector(".new-name"), { opacity: 1, duration: 0.2 }, 2.4);
    tl.to(c5, { x: Number(c5.dataset.x2), y: Number(c5.dataset.y2), duration: 0.7 }, 2.65);
    shift(tl, label, 2.65, 0.7);
    tl.to(c5.querySelector(".old-name"), { opacity: 0, duration: 0.2 }, 3.2);
    tl.to(c5.querySelector(".new-name"), { opacity: 1, duration: 0.2 }, 3.2);
    say(tl, caption, caption.dataset.final, 3.7);
    return tl;
  }

  function animateConflict(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true });
    prepare(svg);
    const file = svg.querySelector(".file-shake");
    const chips = svg.querySelectorAll(".chip");
    gsap.set(file, { x: 0 });
    gsap.set(svg.querySelector(".clean"), { opacity: 1 });
    chips.forEach((chip) => {
      gsap.set(chip, { x: Number(chip.dataset.x), y: Number(chip.dataset.y) });
    });

    say(tl, caption, "main set the button to blue. feature set the same line to gold.", 0.15);
    chips.forEach((chip) => {
      tl.to(chip, { opacity: 1, x: Number(chip.dataset.x2), duration: 0.45, ease: "power2.out" }, 0.9);
    });
    tl.to(file, { x: 5, duration: 0.06, yoyo: true, repeat: 5, ease: "none" }, 1.55);
    tl.set(file, { x: 0 }, 2.0);
    say(tl, caption, "Git stops and writes both versions into the file. It will not guess.", 2.05);
    tl.to(svg.querySelector(".clean"), { opacity: 0, duration: 0.25 }, 2.15);
    appear(tl, svg.querySelector(".markers"), 2.2, 0.35);
    say(tl, caption, "You edit the file to the result you want and delete the markers.", 3.5);
    tl.to(svg.querySelector(".markers"), { opacity: 0, duration: 0.3 }, 4.15);
    appear(tl, svg.querySelector(".resolved"), 4.2, 0.35);
    say(tl, caption, caption.dataset.final, 4.85);
    return tl;
  }

  function animatePullRequest(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    prepare(svg);
    const card = svg.querySelector(".pr-card");
    const button = svg.querySelector(".merge-btn");
    gsap.set(card, { y: Number(card.dataset.y) + 28 });
    gsap.set(svg.querySelector(".merge-word"), { opacity: 1 });
    gsap.set(button.querySelector("rect"), { fill: "#1b1714" });
    svg.querySelectorAll(".status").forEach((dot) => {
      gsap.set(dot, { fill: "#e6d3a4", stroke: "#8a5e10" });
    });

    say(tl, caption, "The branch already exists. A pull request asks someone to review it and merge it.", 0.15);
    tl.to(card, { opacity: 1, y: Number(card.dataset.y), duration: 0.55 }, 0.85);
    say(tl, caption, "Review comments and checks happen on the host, around the diff.", 1.8);
    appear(tl, svg.querySelector(".comment"), 1.95, 0.35);
    svg.querySelectorAll(".status").forEach((dot, index) => {
      tl.to(dot, { fill: "#1e6b45", stroke: "#1e6b45", duration: 0.25 }, 2.6 + index * 0.28);
    });
    say(tl, caption, "Merging is the host acting on the branch. The project chooses how the history lands.", 3.4);
    tl.to(button.querySelector("rect"), { fill: "#1e6b45", duration: 0.25 }, 3.55);
    tl.to(svg.querySelector(".merge-word"), { opacity: 0, duration: 0.2 }, 3.55);
    appear(tl, svg.querySelector(".merged-word"), 3.6, 0.2);
    revealLine(tl, svg.querySelector(".join"), 3.9, 0.4);
    pop(tl, svg.querySelector(".merge-node"), 4.2);
    shift(tl, svg.querySelector(".label.main"), 4.25, 0.45);
    say(tl, caption, caption.dataset.final, 4.9);
    return tl;
  }

  function animateIssue(section, caption) {
    const svg = svgOf(section);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    prepare(svg);
    gsap.set(svg.querySelector(".pill.open"), { opacity: 1 });

    say(tl, caption, "An issue is a ticket on the host: a bug, a feature, or a task.", 0.2);
    say(tl, caption, "The code change still happens on a branch. The ticket is where the work is named.", 1.45);
    appear(tl, svg.querySelector(".fixes"), 2.15, 0.4);
    say(tl, caption, "Fixes #128 in the pull request tells GitHub to close the issue when it merges.", 2.8);
    tl.to(svg.querySelector(".pill.open"), { opacity: 0, duration: 0.25 }, 3.7);
    appear(tl, svg.querySelector(".pill.closed"), 3.75, 0.3);
    say(tl, caption, caption.dataset.final, 4.35);
    return tl;
  }

  function setupSpy() {
    const toc = document.querySelector(".toc");
    const links = Array.from(toc.querySelectorAll("a"));
    const map = new Map(links.map((link) => [link.getAttribute("href").slice(1), link]));
    const fades = { start: 20, end: 40 }; /* match --fade-start / --fade-end in .toc.is-scrollable */

    // The header row only fades its edge while the links overflow it.
    const markScrollable = () => {
      toc.classList.toggle("is-scrollable", toc.scrollWidth > toc.clientWidth + 1);
    };
    markScrollable();
    new ResizeObserver(markScrollable).observe(toc);
    if (document.fonts) document.fonts.ready.then(markScrollable);

    // Scroll the row itself rather than calling scrollIntoView, which could
    // also nudge the page sideways where the 100vw bands meet a scrollbar.
    const reveal = (link) => {
      const tocRect = toc.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const scrollable = toc.classList.contains("is-scrollable");
      const start = scrollable ? fades.start : 4;
      const end = scrollable ? fades.end : 4;
      const hidden = linkRect.left < tocRect.left + start || linkRect.right > tocRect.right - end;
      if (!hidden) return;
      const centered = toc.scrollLeft + (linkRect.left - tocRect.left) - (toc.clientWidth - linkRect.width) / 2;
      toc.scrollTo({ left: centered, behavior: prefersReduced() ? "auto" : "smooth" });
    };

    // The observed area is a single line across the window, 30% of the way
    // down: whichever section crosses it is current. A ratio threshold can't
    // work here: Chrome only reports a section as intersecting once the ratio
    // passes the smallest threshold, and a section much taller than the
    // window never fills enough of a strip to get there.
    const spy = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (!hit) return;
        const current = map.get(hit.target.id);
        if (!current) return;
        links.forEach((link) => link.removeAttribute("aria-current"));
        current.setAttribute("aria-current", "true");
        reveal(current);
      },
      { rootMargin: "-30% 0px -70% 0px" }
    );

    document.querySelectorAll(".concept").forEach((section) => spy.observe(section));
  }
})();
