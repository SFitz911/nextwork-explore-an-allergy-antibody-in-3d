// Four-step story plus two 3Dmol viewers built through the 3Dmol API (no embedded data-attribute viewers).
const STAGES = [
  "1 of 4: the mast cell's surface is studded with FcεRI, the high-affinity receptor for IgE.",
  "2 of 4: after a first exposure, the body makes IgE against the allergen, and it parks its tail in those receptors. The cell is now primed.",
  "3 of 4: next time, one allergen molecule latches onto two neighbouring IgEs at once. That bridging tells the cell to empty its granules: histamine and friends, then symptoms.",
  "4 of 4 (an idea, not proof): a designed antibody wedges IgE out of the receptor, so there's nothing left to bridge. This hasn't been shown to be safe or to work in people.",
];
const story = document.getElementById("story");
const caption = document.getElementById("caption");
const pips = [...document.querySelectorAll(".pips li")];
let stage = 0, ticker = null;

function go(n) {
  stage = Math.max(0, Math.min(STAGES.length - 1, n));
  story.dataset.stage = stage;
  caption.textContent = STAGES[stage];
  pips.forEach((p, i) => p.classList.toggle("on", i <= stage));
}

function play() {
  clearInterval(ticker);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return go(STAGES.length - 1);
  go(0);
  ticker = setInterval(() => (stage < STAGES.length - 1 ? go(stage + 1) : clearInterval(ticker)), 1600);
}

document.getElementById("play").onclick = play;
document.getElementById("back").onclick = () => { clearInterval(ticker); go(stage - 1); };
document.getElementById("next").onclick = () => { clearInterval(ticker); go(stage + 1); };
go(0);

// Chain colours per structure; anything not listed stays grey.
const COLOURS = {
  "2Y7Q": { A: "#c8323c", B: "#2f5fb3", D: "#2f5fb3" },
  "5G64": { A: "#2f5fb3", B: "#2f5fb3", H: "#2f8f5b", I: "#2f8f5b", L: "#2f8f5b", M: "#2f8f5b" },
};
window.molViewers = {};

for (const box of document.querySelectorAll(".mol")) {
  const id = box.dataset.pdb;
  const viewer = $3Dmol.createViewer(box, { backgroundColor: "white" });
  $3Dmol.download(`pdb:${id}`, viewer, {}, () => {
    viewer.setStyle({}, { cartoon: { color: "#b9b9b9" } });
    for (const [chain, color] of Object.entries(COLOURS[id])) viewer.setStyle({ chain }, { cartoon: { color } });
    viewer.zoomTo();
    viewer.render();
    window.molViewers[id] = viewer;
    box.dataset.ready = "yes";
  });
}
