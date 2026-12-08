#!/usr/bin/env node
/* LeafKit headless QA — jsdom harness.
 * Requires EXACTLY /home/hatch/workspace/publish/washkit/node_modules/jsdom
 * Asserts the hand-verified seed numbers for Tue 8 Dec 2026. */
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("/home/hatch/workspace/publish/washkit/node_modules/jsdom");

const DIR = __dirname;
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");

let pass = 0, fail = 0;
const failures = [];
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; failures.push(label); console.log("FAIL: " + label); }
}
function eq(a, b, label) { ok(a === b, label + " (got " + JSON.stringify(a) + ", want " + JSON.stringify(b) + ")"); }

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => {
  const msg = String((e && e.message) || e);
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push("jsdomError: " + msg);
});
vc.on("error", (m) => {
  const msg = String(m);
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push("console.error: " + msg);
});

function boot(seedStorage) {
  const dom = new JSDOM(html, {
    url: "https://abhiramunni.github.io/leafkit/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      if (seedStorage) {
        Object.keys(seedStorage).forEach(k => window.localStorage.setItem(k, seedStorage[k]));
      }
    }
  });
  return dom;
}

const dom = boot();
const { window } = dom;
const { document } = window;
const q = (s) => document.querySelector(s);
const qa = (s) => Array.from(document.querySelectorAll(s));

/* ---- intro ---- */
ok(q("#intro"), "intro overlay exists");
ok(!q("#intro").classList.contains("quick"), "first visit: full intro (no quick class)");
q("#introSkip").click();
ok(q("#intro").classList.contains("hide"), "intro skip hides intro");
ok(q("#coach").classList.contains("open"), "coach opens after intro dismiss on first visit");
eq(q("#coachStep").textContent, "1 of 3", "coach starts at step 1 of 3");
q("#coachNext").click();
eq(q("#coachStep").textContent, "2 of 3", "coach advances to step 2");
q("#coachNext").click();
eq(q("#coachStep").textContent, "3 of 3", "coach advances to step 3");
q("#coachNext").click();
ok(!q("#coach").classList.contains("open"), "coach closes on Done");
eq(window.localStorage.getItem("leafkit-coach"), "1", "coach completion persisted");

/* ---- seed state ---- */
eq(qa("#plantRail .plant-card").length, 6, "6 seeded plants on the shelf");
eq(qa("#sowRail .sow-card").length, 12, "12 December sow cards");
eq(qa("#symptomGrid .symptom").length, 8, "8 plant-doctor symptoms");
eq(qa("#rulesGrid .rule").length, 5, "5 winter rules");
eq(qa("#libGrid .lib-card").length, 12, "12 library plants");
eq(qa("#timeline .tl-item").length, 5, "5 seeded journal entries");
eq(qa("#statsGrid .stat").length, 4, "4 stat tiles");

/* ---- today queue: Aloe overdue (due Dec 7), Curry Leaf + Marigold due today ---- */
ok(q("#todayHeadline").textContent.indexOf("overdue") !== -1, "headline flags the overdue plant");
eq(qa("#dueList .due-row").length, 3, "due list shows 3 rows (overdue + due today + next)");
eq(q("#dueList .pill.overdue").textContent, "Overdue 1 day", "Aloe Vera overdue by 1 day");
eq(q("#streakNum").textContent, "5", "seeded watering streak is 5 days");
ok(q("#streakNote").textContent.indexOf("keep the 5-day streak going") !== -1, "streak note asks to water today");
eq(qa("#statsGrid .stat .v")[0].textContent, "6", "stat: 6 plants");
eq(qa("#statsGrid .stat .v")[1].textContent, "3", "stat: 3 need water today (2 due + 1 overdue)");
eq(qa("#statsGrid .stat .v")[2].textContent, "5", "stat: 5-day streak");
eq(qa("#statsGrid .stat .v")[3].textContent, "5", "stat: 5 waterings in last 7 days");

/* ---- water one plant: Curry Leaf ---- */
const curryBtn = q('[data-water="p2"]');
ok(!!curryBtn, "Curry Leaf water button exists");
curryBtn.click();
eq(q("#streakNum").textContent, "6", "streak becomes 6 after watering today");
eq(qa("#timeline .tl-item").length, 6, "journal gains a watering entry");
ok(qa("#timeline .tl-item")[0].textContent.indexOf("Curry Leaf") !== -1, "newest journal entry is Curry Leaf");
ok(q("#toast").classList.contains("show"), "toast shows after watering");
ok(q("#toast").textContent.indexOf("Curry Leaf watered") !== -1, "toast names the watered plant");

/* ---- water all due ---- */
q("#waterAllBtn").click();
eq(q("#todayHeadline").textContent, "Nothing thirsty today.", "after watering all due, nothing thirsty");
eq(q("#waterAllBtn").disabled, true, "water-all button disables when caught up");

/* ---- sow toggle ---- */
const radishBtn = q('[data-sow="Radish (Mooli)"]');
ok(!!radishBtn, "Radish sow button exists");
eq(radishBtn.textContent, "Add to my list", "Radish starts un-added");
radishBtn.click();
eq(q('[data-sow="Radish (Mooli)"]').textContent, "Added — tap to remove", "Radish toggles to added");
q('[data-sow="Radish (Mooli)"]').click();
eq(q('[data-sow="Radish (Mooli)"]').textContent, "Add to my list", "Radish toggles back off");

/* ---- plant doctor ---- */
q('[data-symptom="yellow"]').click();
ok(!q("#diagnosis").hidden, "diagnosis panel appears");
ok(q("#diagnosis").textContent.toLowerCase().indexOf("overwatering") !== -1, "yellow-leaves diagnosis names overwatering");
ok(q("#diagnosis").textContent.indexOf("What to do") !== -1, "diagnosis has a fix section");
q('[data-symptom="nogrowth"]').click();
ok(q("#diagnosis").textContent.indexOf("Probably normal") !== -1, "no-growth diagnosis says it is usually normal");

/* ---- library search + add ---- */
const search = q("#libSearch");
search.value = "mint";
search.dispatchEvent(new window.Event("input", { bubbles: true }));
eq(qa("#libGrid .lib-card").length, 1, "search 'mint' narrows library to 1 card");
ok(qa("#libGrid .lib-card")[0].textContent.indexOf("Mint") !== -1, "the 1 card is Mint");
search.value = "zzz-no-match";
search.dispatchEvent(new window.Event("input", { bubbles: true }));
eq(qa("#libGrid .lib-card").length, 0, "no-match search shows 0 cards");
ok(!!q("#libGrid .empty"), "no-match search shows empty state");
search.value = "";
search.dispatchEvent(new window.Event("input", { bubbles: true }));
eq(qa("#libGrid .lib-card").length, 12, "clearing search restores 12 cards");
q('[data-lib="Jade Plant"]').click();
eq(qa("#plantRail .plant-card").length, 7, "adding Jade from library grows shelf to 7");
ok(q('[data-lib="Jade Plant"]').disabled, "Jade add button disables once on shelf");

/* ---- add plant form ---- */
q("#npName").value = "Mint";
q("#npKind").value = "Herb";
q("#npLight").value = "Partial shade";
q("#npWater").value = "3";
q("#addPlantForm").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
eq(qa("#plantRail .plant-card").length, 8, "adding Mint via form grows shelf to 8");
ok(qa("#plantRail .plant-card")[7].textContent.indexOf("Mint") !== -1, "newest card is Mint");

/* ---- journal form ---- */
q("#jNote").value = "Test note: marigold buds looking strong.";
q("#journalForm").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
eq(qa("#timeline .tl-item").length, 8, "timeline shows latest 8 entries (cap)");
ok(qa("#timeline .tl-item")[0].textContent.indexOf("marigold buds") !== -1, "newest journal entry is the test note");

/* ---- drawer ---- */
q('[data-open="p1"]').click();
ok(q("#drawer").classList.contains("open"), "plant drawer opens");
ok(q("#drawerSheet").textContent.indexOf("Tulsi") !== -1, "drawer shows Tulsi");
ok(q("#drawerSheet").textContent.indexOf("Full sun") !== -1, "drawer shows light needs");
ok(q("#drawerSheet").textContent.indexOf("9 Dec") !== -1, "drawer shows next due 9 Dec (last Dec 6 + 3 days)");
q("#drawer .close-x").click();
ok(!q("#drawer").classList.contains("open"), "drawer closes");

/* ---- remove samples keeps user plants ---- */
q("#removeSamplesBtn").click();
eq(qa("#plantRail .plant-card").length, 2, "remove samples keeps user-added Mint + Jade (2 plants)");
eq(qa("#timeline .tl-item").length, 5, "remove samples keeps user journal entries (5 left: 3 waterings + Mint add + test note)");

/* ---- erase-all two-tap ---- */
q("#eraseBtn").click();
eq(q("#eraseBtn").textContent, "Tap again to erase everything", "erase arms on first tap");
q("#eraseBtn").click();
eq(qa("#plantRail .plant-card").length, 0, "erase-all empties the shelf");
ok(!!q("#plantRail .empty"), "empty state shows after erase-all");
eq(qa("#timeline .tl-item").length, 0, "erase-all empties the journal");

/* ---- persistence + second-visit intro ---- */
const stored = window.localStorage.getItem("leafkit-v1");
ok(!!stored, "state persisted to localStorage");
const parsed = JSON.parse(stored);
eq(parsed.plants.length, 0, "persisted state has 0 plants after erase");
const dom2 = boot({ "leafkit-seen": "1" });
ok(dom2.window.document.getElementById("intro").classList.contains("quick"), "return visit: intro is quick version");
dom2.window.close();

/* ---- static checks ---- */
ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(html), "no pictographic emoji in file");
ok(html.indexOf("leafkit-hero.webp") !== -1, "hero photo referenced");
ok(html.indexOf("leafkit-flatlay.webp") !== -1, "flat-lay photo referenced");
ok(html.indexOf("epass") === -1, "no stray unrelated content");

/* ---- errors ---- */
eq(errors.length, 0, "zero uncaught JS errors (got: " + errors.slice(0, 3).join(" | ") + ")");

console.log("\nLeafKit QA: " + pass + " passed, " + fail + " failed");
if (fail > 0) { console.log("Failures:\n- " + failures.join("\n- ")); process.exit(1); }
