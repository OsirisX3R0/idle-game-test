const buildingsEl = document.querySelector("#buildings");
const eggEl = document.querySelector("#egg");
let eggs = +localStorage.getItem("eggs") || 0;
let eggsPerSecond = +localStorage.getItem("eps") || 0;
const countEl = document.querySelector("#eggs");
countEl.innerHTML = `${eggs} eggs`;
const epsEl = document.querySelector("#epc");
epsEl.innerHTML = `${eggsPerSecond}/s`;
const eggsPerClick = +localStorage.getItem("epc") || 1;
const buildingMultiplier = 1.15;

/**
 * Represents a building
 * @typedef Building
 * @property {Number} baseCost Base cost
 * @property {Number} baseEps Base eggs per generated per second
 * @property {Boolean} unlocked Whether or not the building has been unlocked
 */

/**
 * Updates buildings
 * @param {String} key
 * @param {Building} update
 */
const updateBuildings = (key, update) => {
  const currentBuilding = buildings.get(key);
  const updatedBuilding = { ...currentBuilding, ...update };
  buildings.set(key, updatedBuilding);
  localStorage.setItem(
    "buildings",
    JSON.stringify(Object.fromEntries(buildings))
  );
};

/** @type {Map<string, Building>} */
let buildings = localStorage.getItem("buildings")
  ? new Map(Object.entries(JSON.parse(localStorage.getItem("buildings"))))
  : null;
if (!buildings) {
  buildings = new Map(
    Object.entries({
      Chicken: { baseCost: 10, baseEps: 0.1, unlocked: true },
      Farmer: { baseCost: 100, baseEps: 1, unlocked: false },
      "Hen House": { baseCost: 1500, baseEps: 8, unlocked: false },
    })
  );

  localStorage.setItem(
    "buildings",
    JSON.stringify(Object.fromEntries(buildings))
  );
}

const updateBuildingsOwned = (key, update) => {
  buildingsOwned.set(key, update);
  localStorage.setItem(
    "buildingsOwned",
    JSON.stringify(Object.fromEntries(buildingsOwned))
  );
};

/** @type {Map<string, number>} */
let buildingsOwned = localStorage.getItem("buildingsOwned")
  ? new Map(Object.entries(JSON.parse(localStorage.getItem("buildingsOwned"))))
  : null;

if (!buildingsOwned) {
  buildingsOwned = new Map(
    Object.entries(
      JSON.parse(localStorage.getItem("buildingsOwned")) || {
        Chicken: 0,
        Farmer: 0,
        "Hen House": 0,
      }
    )
  );

  localStorage.setItem(
    "buildingsOwned",
    JSON.stringify(Object.fromEntries(buildingsOwned))
  );
}

/**
 * Calculates the cost of the next building (`n`) from the amount owned (`o`), using the multiplier (`m`) and base cost (`b`)
 *
 * `n = b x m^o`
 * @param {Number} base Base cost of building
 * @param {Number} owned Number of buildings owned
 */
const calculateCost = (base, owned) =>
  Math.round(base * buildingMultiplier ** owned);

/**
 * Update the amount of eggs
 * @param {Number} amt
 */
const updateEggs = (amt) => {
  eggs = amt;
  localStorage.setItem("eggs", amt);
  countEl.innerHTML = `${Math.round(amt)} eggs`;
  renderBuildings();
};
/**
 * Add to the amount of eggs
 * @param {Number} amt
 */
const addEggs = (amt) => updateEggs(eggs + amt);
/**
 * Subtract from the amount of eggs
 * @param {Number} amt
 */
const subtractEggs = (amt) => updateEggs(eggs - amt);

/**
 * Update the amount of eggs generated per second
 * @param {Number} amt
 */
const updateEps = (amt) => {
  eggsPerSecond = +amt.toFixed(1);
  localStorage.setItem("eps", eggsPerSecond);
  epsEl.innerHTML = `${eggsPerSecond}/s`;
};
/**
 * Add to the amount of eggs generated per second
 * @param {Number} amt
 */
const addEps = (amt) => updateEps(eggsPerSecond + amt);
/**
 * Subtract from the amount of eggs generated per second
 * @param {Number} amt
 */
const subtractEps = (amt) => updateEps(eggsPerSecond - amt);

/** Render the building selections */
const renderBuildings = () => {
  buildingsEl.replaceChildren();
  for (const [buildingName, building] of buildings.entries()) {
    const owned = buildingsOwned.get(buildingName) || 0;
    const bldg = { ...building };
    bldg.unlocked = building.unlocked || eggs > building.baseCost;
    updateBuildings(buildingName, bldg);
    const bldgEl = document.createElement("button");
    bldgEl.classList.add("building");
    const nameEl = document.createElement("div");
    nameEl.classList.add("name");
    nameEl.innerHTML = `${owned} ${buildingName}${owned === 1 ? "" : "s"}`;
    const costEl = document.createElement("div");
    costEl.classList.add("cost");
    const costOfNext = calculateCost(building.baseCost, owned);
    costEl.innerHTML = `${!bldg.unlocked ? "unlocks @ " : ""}${costOfNext}`;
    bldgEl.disabled = costOfNext > eggs || !bldg.unlocked;

    bldgEl.addEventListener("click", () => {
      if (costOfNext <= eggs) {
        updateBuildingsOwned(buildingName, owned + 1);
        addEps(building.baseEps);
        subtractEggs(costOfNext);
        renderBuildings();
      }
    });

    bldgEl.appendChild(nameEl);
    bldgEl.appendChild(costEl);
    buildingsEl.appendChild(bldgEl);
  }
};

const convertSeconds = (seconds) => {
  const time = { seconds };
  if (time.seconds >= 3600) {
    time.hours = Math.floor(time.seconds / 3600);
    time.seconds = time.seconds % 3600;
  }

  if (time.seconds >= 60) {
    time.minutes = Math.floor(time.seconds / 60);
    time.seconds = time.seconds % 60;
  }

  return Object.entries(time)
    .map(([seg, val]) => (val > 0 ? `${val} ${seg}` : ""))
    .filter(Boolean)
    .join(",");
};

const calculateOffline = () => {
  const backTime = Date.now();
  const leftTime = localStorage.getItem("leftTime")
    ? +localStorage.getItem("leftTime")
    : null;

  if (!sessionStorage.getItem("active") && leftTime) {
    const secondsGone = Math.round((backTime - leftTime) / 1000);

    const accruedOffline = eggsPerSecond * secondsGone;
    eggsPerSecond += accruedOffline;
    renderBuildings();
    alert(
      `Welcome back! While you were gone, you got ${accruedOffline} over ${convertSeconds(
        secondsGone
      )} seconds`
    );
  }
};

// renderBuildings();
// calculateOffline();

eggEl.addEventListener("click", () => addEggs(eggsPerClick));

// setInterval(() => addEggs(eggsPerSecond), 1000);

// document.addEventListener("visibilitychange", () => {
//   if (document.visibilityState === "hidden") {
//     localStorage.setItem("leftTime", new Date());
//     alert(new Date());
//   } else {
//     localStorage.removeItem("leftTime");
//   }
// });

window.addEventListener("load", () => {
  renderBuildings();
  calculateOffline();
  sessionStorage.setItem("active", "true");
});

window.addEventListener("beforeunload", () =>
  localStorage.setItem("leftTime", Date.now())
);

// Backup for actual page unload
// window.addEventListener("pagehide", () => {
//   localStorage.setItem("leftTime", new Date());
//   alert(new Date());
// });
