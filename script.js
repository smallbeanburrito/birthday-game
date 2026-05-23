const dog = document.getElementById("dog");
const messageBox = document.getElementById("messageBox");
const birthdayOverlay = document.getElementById("birthdayOverlay");
const board = document.getElementById("board");

const tiles = Array.from(document.querySelectorAll(".tile"));
const cols = 4; // must match CSS grid-template-columns
const totalTiles = tiles.length;
const gridRows = Math.ceil(totalTiles / cols);

// track visited tiles
const visited = new Array(totalTiles).fill(false);
const visitedSymbols = new Set();
// find required star tile dynamically
const requiredTiles = new Set(["🎶", "🌇", "🍣", "🐬"]);
const requiredStarSymbol = "⭐";
const requiredStarIndex = tiles.findIndex(
  (t) => t.textContent && t.textContent.includes(requiredStarSymbol),
);

let col = 0;
let row = 0;
// mark starting tile visited
visited[indexFromCoord()] = true;

const messages = [
  "The adventure begins 🌸",
  "Pinky found the time we went to see cherry blossoms at High Park 💐",
  "Pinky found the subway sandwich we shared in the back of my car 🥪",
  "Pinky found the RESTAURANT we're going to on Unnie's BIRTHDAY 🍣",
  "Pinky found the notepad I wrote of our very first dates 📔",
  "Pinky found the AQUARAIUM we're going to on Unnie's BIRTHDAY 🐬",
  "Pinky found the first movie we watched together 📽️",
  "Pinky found the first time we went to a photo booth together 📸",

  "Pinky found the first time we went to Niagara Falls 🌊",
  "Pinky found the time we went to Disney World 🌟",
  "Pinky found the ORCHESTRA we're going to on Unnie's BIRTHDAY 🎻",
  "Pinky found the first kiss I tried to give her Unnie 😘",
  "Pinky found the PATIO we're going to on Unnie's BIRTHDAY 🌇",
  "Pinky found the ring holder and chip n' dip we made 🎨",
  "Pinky found the paint by numbers we started at Art Shoppe 🏔",
];

const backgrounds = [
  "linear-gradient(135deg,#fff7f1 0%, #ffd6e0 100%)",
  "linear-gradient(135deg,#fffaf0 0%, #ffe6f2 100%)",
  "linear-gradient(135deg,#fffdf0 0%, #fff1c6 100%)",
  "linear-gradient(135deg,#fff6f9 0%, #ffd5e8 100%)",
  "linear-gradient(135deg,#f0fff8 0%, #d6fff0 100%)",
  "linear-gradient(135deg,#f4f7ff 0%, #dfe9ff 100%)",
  "linear-gradient(135deg,#fff6e6 0%, #fff1c9 100%)",
  "linear-gradient(135deg,#f7f0ff 0%, #e6d6ff 100%)", // lavender dream
  "linear-gradient(135deg,#f0fbff 0%, #d6f4ff 100%)", // soft sky blue
  "linear-gradient(135deg,#fff5f0 0%, #ffdccc 100%)", // peach cream
  "linear-gradient(135deg,#f8fff2 0%, #ddffd1 100%)", // mint pastel
  "linear-gradient(135deg,#fff0f7 0%, #ffcfe6 100%)", // cotton candy pink
  "linear-gradient(135deg,#fdf7ff 0%, #ead8ff 100%)", // dreamy lilac
];

const popupTileImages = {
  "🍣": "waterfront_restaurant.png",
  "🌇": "rooftop_patios.png",
  "🎶": "orchestra_balcony.png",
  "🐬": "aquarium_date.png",
};
const popupTileIcons = new Set(Object.keys(popupTileImages));
const tilePopup = document.getElementById("tilePopup");
const tilePopupImage = document.getElementById("tilePopupImage");
let popupTimer = null;

function getPopupImage(tileIcon) {
  return popupTileImages[tileIcon] || null;
}

function showTilePopup(tileIcon) {
  if (!tilePopup || !tilePopupImage) return;

  const popupSrc = getPopupImage(tileIcon);
  if (!popupSrc) return;

  tilePopupImage.src = popupSrc;
  tilePopup.classList.remove("hidden");
  tilePopup.classList.add("visible");
  burstPopupSparkles();
  clearTimeout(popupTimer);
  popupTimer = setTimeout(() => {
    // start fade-out
    tilePopup.classList.remove("visible");

    // AFTER fade completes → apply display:none
    setTimeout(() => {
      tilePopup.classList.add("hidden");
    }, 900); // must match CSS transition duration
  }, 3000);
}

function indexFromCoord(r = row, c = col) {
  return r * cols + c;
}

function clampToExisting(r, c) {
  // if computed index outside range, clamp horizontally
  let idx = indexFromCoord(r, c);
  if (idx >= totalTiles) {
    // move to last existing column in this row
    const lastInRow =
      totalTiles - 1 - Math.floor((totalTiles - 1) / cols) * cols;
    // compute valid col for the given row
    const validCols =
      r === Math.floor((totalTiles - 1) / cols)
        ? ((totalTiles - 1) % cols) + 1
        : cols;
    return { r, c: Math.min(c, validCols - 1) };
  }
  return { r, c };
}

document.addEventListener("keydown", (event) => {
  let moved = false;

  if (event.key === "ArrowRight") {
    if (col < cols - 1) {
      const { r, c } = clampToExisting(row, col + 1);
      if (indexFromCoord(r, c) < totalTiles) {
        col = c;
        row = r;
        moved = true;
      }
    }
  } else if (event.key === "ArrowLeft") {
    if (col > 0) {
      col--;
      moved = true;
    }
  } else if (event.key === "ArrowDown") {
    if (row < gridRows - 1) {
      const target = clampToExisting(row + 1, col);
      if (indexFromCoord(target.r, target.c) < totalTiles) {
        row = target.r;
        col = target.c;
        moved = true;
      }
    }
  } else if (event.key === "ArrowUp") {
    if (row > 0) {
      const target = clampToExisting(row - 1, col);
      row = target.r;
      col = target.c;
      moved = true;
    }
  }

  if (moved) {
    moveDog();
    updateMessage();

    const idx = indexFromCoord();
    const tile = tiles[idx];
    if (tile && tile.classList.contains("finish")) {
      const allRequiredVisited = [...requiredTiles].every((symbol) =>
        visitedSymbols.has(symbol),
      );

      if (allRequiredVisited) {
        showBirthdayMessage();
      } else {
        messageBox.textContent =
          "Find all special tiles to unlock the birthday message 💖";
        messageBox.classList.remove("empty");
      }
    } else {
      birthdayOverlay.classList.add("hidden");
    }
  }
});

function moveDog() {
  const idx = indexFromCoord();
  tiles.forEach((tile) => {
    tile.style.transform = "translateY(0px)";
  });
  const targetTile = tiles[idx];
  if (!targetTile) return;

  targetTile.style.transform = "translateY(4px)";
  targetTile.style.filter = "grayscale(50%)";

  // use layout offsets so the dog centers on the tile even when the board is transformed
  const tileWidth = targetTile.offsetWidth;
  const tileHeight = targetTile.offsetHeight;
  const dogWidth = dog.offsetWidth;
  const dogHeight = dog.offsetHeight;

  const left = targetTile.offsetLeft + (tileWidth - dogWidth) / 2;
  const top = targetTile.offsetTop + (tileHeight - dogHeight) / 2 - 6; // slight raise

  dog.style.left = `${Math.round(left)}px`;
  dog.style.top = `${Math.round(top)}px`;

  // show popup on specific tiles
  const tileIcon = (targetTile.textContent || "").trim();
  if (tileIcon) {
    visitedSymbols.add(tileIcon);
  }
  if (popupTileIcons.has(tileIcon)) {
    showTilePopup(tileIcon);
  }

  // mark visited
  visited[idx] = true;
}

// keep the dog correctly positioned if the window resizes
window.addEventListener("resize", () => {
  // small timeout lets layout settle during resizes
  setTimeout(moveDog, 50);
});

function updateMessage() {
  const idx = indexFromCoord();
  let msg = "";
  if (idx < messages.length) {
    msg = messages[idx];
  }

  if (msg && msg.trim().length > 0) {
    // set the message and ensure the box shows normally
    messageBox.textContent = msg;
    messageBox.classList.remove("empty");
  } else {
    // render an empty element (keep box in layout but visually transparent)
    messageBox.textContent = "";
    messageBox.classList.add("empty");
  }

  document.body.style.background = backgrounds[idx] || "";
}

function showBirthdayMessage() {
  setTimeout(() => {
    birthdayOverlay.classList.remove("hidden");
  }, 700);
}

function burstPopupSparkles() {
  const container = document.querySelector(".tilePopupCard .sparkles");
  if (!container) return;

  container.innerHTML = "";

  const count = 40;

  for (let i = 0; i < count; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";

    // random position
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";

    // size variation
    const size = 4 + Math.random() * 10;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;

    // burst motion
    const angle = Math.random() * 2 * Math.PI;
    const distance = 20 + Math.random() * 90;

    s.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    s.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);

    // ⭐ NEW: gold vs white split
    const isGold = Math.random() < 0.35; // 50% gold

    if (isGold) {
      s.classList.add("gold");
    }

    s.style.animation = `sparkleBurst 1800ms ease-out forwards`;

    container.appendChild(s);
  }

  setTimeout(() => {
    container.innerHTML = "";
  }, 2000);
}

// initialize: just position using the provided transparent PNG
window.addEventListener("load", () => {
  moveDog();
  updateMessage();
});
