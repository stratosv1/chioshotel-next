#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function occurrences(text, value) {
  return text.split(value).length - 1;
}

function transpile(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const result = ts.transpileModule(source, {
    fileName: filePath,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  });
  const errors = (result.diagnostics || []).filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    throw new Error(errors.map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")).join("\n"));
  }
  return result.outputText;
}

function executeCommonJs(outputText, localRequire = require) {
  const module = { exports: {} };
  const fn = new Function("exports", "module", "require", outputText);
  fn(module.exports, module, localRequire);
  return module.exports;
}

const root = process.cwd();
const datePath = path.join(root, "lib/ai-assistant/room-finder-date.ts");
const fallbackPath = path.join(root, "lib/ai-assistant/room-finder-fallback.ts");
const salesPath = path.join(root, "components/ai/room-finder-sales-intelligence.ts");
const offerPlanPath = path.join(root, "components/ai/room-finder-offer-plan.ts");
const hookPath = path.join(root, "components/ai/use-room-finder.ts");
const productionPath = path.join(root, "components/ai/RoomFinderProduction.tsx");
const carouselPath = path.join(root, "components/ai/room-finder-carousel.tsx");
const intentPath = path.join(root, "lib/ai-assistant/room-finder-intent.ts");
const claudePath = path.join(root, "lib/ai-assistant/claude-json.ts");
const alternativesPath = path.join(root, "app/api/ai-room-finder/alternatives/route.ts");
const tonePath = path.join(root, "components/ai/room-finder-tone.ts");
const catalogPath = path.join(root, "lib/ai-assistant/room-card-catalog.ts");
const interpretRoutePath = path.join(root, "app/api/ai-assistant/interpret/route.ts");

const dateUtils = executeCommonJs(transpile(datePath));
const fallback = executeCommonJs(transpile(fallbackPath), id => {
  if (id === "./room-finder-date") return dateUtils;
  return require(id);
});
const sales = executeCommonJs(transpile(salesPath));
const offerPlan = executeCommonJs(transpile(offerPlanPath));
const fixedDates = executeCommonJs(transpile(path.join(root, "components/ai/room-finder-fixed-dates.ts")));

const checkin = fallback.fallbackRoomFinderCommand("10/10", {
  language: "el",
  currentStep: "checkin",
});
assert(checkin?.actions?.some(action => action.checkin?.endsWith("-10-10")), "deterministic fallback did not parse a simple European check-in date");

const oneTurn = fallback.fallbackRoomFinderCommand("10/10-12/10, 1 δωμάτιο, 2 άτομα, χωρίς σκάλες", {
  language: "el",
  currentStep: "checkin",
});
assert(oneTurn?.actions?.some(action => action.roomCount === 1), "fallback lost room count");
assert(oneTurn?.actions?.some(action => action.totalGuests === 2), "fallback lost total guest count");
assert(oneTurn?.actions?.some(action => action.preferences?.includes("no_stairs")), "fallback lost no-stairs preference");

const pastDate = fallback.fallbackRoomFinderCommand("10/08/2020", {
  language: "el",
  currentStep: "checkin",
});
assert(!pastDate?.actions?.some(action => action.checkin), "fallback accepted a past check-in date");

const preferenceRemoval = fallback.fallbackRoomFinderCommand("δεν με νοιάζει πια το οικονομικό", {
  language: "el",
  currentStep: "selecting",
  preferences: ["budget"],
});
assert(!preferenceRemoval?.actions?.some(action => action.type === "set_preferences"), "fallback incorrectly treated preference removal as a positive preference");

const roomFiveScore = sales.roomPreferenceScore(5, ["no_stairs", "ground_floor"]);
const roomOneScore = sales.roomPreferenceScore(1, ["no_stairs", "ground_floor"]);
assert(roomFiveScore > roomOneScore, "preference ranking does not prioritize a factual no-stairs ground-floor room");
assert(sales.roomPreferenceScore(6, ["garden"]) > 0, "room 6 garden access is missing from sales traits");
assert(sales.roomInterestPriority(8, 8) === 1, "explicit room interest does not prioritize the requested room");
assert(sales.roomInterestPriority(9, 8) === 0, "explicit room interest incorrectly prioritizes another room");

const answer = sales.answerRoomQuestion("Ποιο είναι χωρίς σκάλες;", "el", [
  { roomNumber: 1, name: "Δωμάτιο 1" },
  { roomNumber: 5, name: "Δωμάτιο 5" },
]);
assert(answer && answer.includes("Δωμάτιο 5") && !answer.includes("Δωμάτιο 1,"), "room-feature Q&A did not answer from deterministic room traits");

const gardenAnswer = sales.answerRoomQuestion("Ποιο έχει κήπο;", "el", [
  { roomNumber: 6, name: "Δωμάτιο 6" },
  { roomNumber: 6, name: "Δωμάτιο 6" },
  { roomNumber: 7, name: "Δωμάτιο 7" },
  { roomNumber: 0, name: "Split stay" },
]);
assert(gardenAnswer?.includes("Δωμάτιο 6") && gardenAnswer?.includes("Δωμάτιο 7"), "garden Q&A omitted a factual available room");
assert(occurrences(gardenAnswer || "", "Δωμάτιο 6") === 1, "room Q&A duplicated the same physical room");
assert(!gardenAnswer?.includes("Split stay"), "room Q&A treated a composite split-stay offer as a physical room");
assert(sales.answerRoomQuestion("Έχει κουζίνα;", "el", [{ roomNumber: 0, name: "Split stay" }]) === null, "room Q&A invented traits for a split-stay composite");

const exactPrice = sales.answerRoomPriceQuestion("Πόσο κοστίζει το δωμάτιο ανά διανυκτέρευση;", "el", [
  { roomNumber: 2, name: "Economy Δίκλινο 2", directTotal: 180, nights: 2 },
], false);
assert(exactPrice?.includes("180,00") && exactPrice?.includes("90,00") && exactPrice?.includes("ανά βραδιά"), "room-price Q&A did not calculate the exact total and nightly price");

const referencedStayPrice = sales.answerRoomPriceQuestion("Τιμή δωματίου για την αναφερόμενη διαμονή", "el", [
  { roomNumber: 2, name: "Economy Δίκλινο 2", directTotal: 180, nights: 2 },
  { roomNumber: 6, name: "Economy Δίκλινο 6", directTotal: 200, nights: 2 },
], false);
assert(referencedStayPrice?.includes("ξεκινούν από") && referencedStayPrice?.includes("180,00"), "referenced-stay price question did not use the cheapest live offer");

const pendingPrice = sales.answerRoomPriceQuestion("What is the room price per night?", "en", []);
assert(pendingPrice?.includes("no single fixed nightly rate"), "price question without live offers did not explain that stay details are required");
assert(sales.answerRoomPriceQuestion("Πόσο κοστίζει το πρωινό ανά διανυκτέρευση;", "el", []) === null, "breakfast price was incorrectly classified as a room-price question");

const alternativeA = { roomId: "267788", unitId: "1", alternativeCheckin: "2026-10-09" };
const alternativeB = { roomId: "267788", unitId: "1", alternativeCheckin: "2026-10-11" };
assert(offerPlan.roomOfferKey(alternativeA) !== offerPlan.roomOfferKey(alternativeB), "nearby-date offers for the same physical room collapse to one identity");
const sameStartShorter = { roomId: "265595", unitId: "1", alternativeCheckin: "2027-08-10", alternativeCheckout: "2027-08-20", alternativeShiftDays: 0, alternativeNightsLess: 1 };
const sameStartShifted = { ...sameStartShorter, alternativeCheckout: "2027-08-21", alternativeShiftDays: 1, alternativeNightsLess: 0 };
assert(offerPlan.roomOfferKey(sameStartShorter) !== offerPlan.roomOfferKey(sameStartShifted), "nearby periods with the same check-in collapse to one identity");
const otherRoomNearby = { ...sameStartShifted, unitId: "2" };
const exactOffer = { roomId: "265595", unitId: "3" };
const roomCards = offerPlan.groupOffersByRoom([sameStartShifted, otherRoomNearby, sameStartShorter, exactOffer]);
assert(roomCards.length === 3, "nearby periods of one room do not share a single card");
assert(roomCards[0].length === 2 && roomCards[0][0] === sameStartShorter, "the shorter stay on the guest's own dates is not the first period of its card");

for (const text of ["Οι ημερομηνίες μου είναι σταθερές", "δεν μπορώ να αλλάξω ημερομηνίες", "Δεν γίνεται να αλλάξουμε", "My dates are fixed", "we can't change the dates", "Meine Reisedaten stehen fest", "Mes dates sont fixes", "nous ne pouvons pas changer", "Le mie date sono fisse", "non possiamo cambiare", "Mis fechas son fijas", "no podemos cambiar", "Tarihlerim kesin"]) {
  assert(fixedDates.saysDatesAreFixed(text), `fixed-dates answer was not recognised: ${text}`);
}
for (const text of ["θέλω το διαμέρισμα 9", "δεν μπορώ να αλλάξω δωμάτιο", "I can't change rooms", "10-20 Αυγούστου", "αλλαγή ημερομηνιών"]) {
  assert(!fixedDates.saysDatesAreFixed(text), `message was wrongly read as fixed dates: ${text}`);
}
for (const text of ["έχει πάρκινγκ;", "θέλω το διαμέρισμα 9", "ναι, αλλά 10-20 Αυγούστου"]) {
  assert(fixedDates.typedStayAnswer("dates", text) === null, `message was wrongly read as an answer: ${text}`);
}
const missing = { roomNumber: 8, dates: ["2027-08-18", "2027-08-19"], nights: 11 };
for (const language of ["el", "en", "de", "fr", "it", "es", "tr"]) {
  const text = fixedDates.nearbyStayQuestion(language, missing, "Room 8", "dates");
  assert(text.includes("18/08, 19/08") && text.includes("9") && text.includes("11"), `nearby-stay message lost its facts in ${language}`);
  assert(!text.includes("€"), `nearby-stay question promises a price in ${language}`);
  for (const [question, asked] of [["dates", fixedDates.DATES_QUESTION[language]], ["room_change", fixedDates.roomChangeQuestion(language, "dates")], ["nearby", text]]) {
    assert(/[?;]/.test(asked) && !asked.includes("undefined"), `${question} step does not ask the guest in ${language}`);
    const labels = fixedDates.STAY_ANSWERS[question][language];
    assert(fixedDates.typedStayAnswer(question, labels.yes) === true, `typed yes is not understood: ${labels.yes}`);
    assert(fixedDates.typedStayAnswer(question, labels.no) === false, `typed no is not understood: ${labels.no}`);
  }
}

const hookSource = fs.readFileSync(hookPath, "utf8");
// After the options (owner, 2026-12-24): one question at a time, no price promise in the chat.
const followUp = executeCommonJs(transpile(path.join(root, "components/ai/room-finder-follow-up.ts")));
for (const text of ["είναι ακριβό", "too expensive for us", "das ist zu teuer", "c’est trop cher", "è troppo caro", "es muy caro", "çok pahalı"]) {
  assert(followUp.saysTooExpensive(text), `price concern was not recognised: ${text}`);
}
for (const text of ["ποια είναι η ακριβής τιμή;", "δεν είναι ακριβό", "is breakfast expensive?", "το πιο φθηνό δωμάτιο"]) {
  assert(!followUp.saysTooExpensive(text), `wrongly read as a price concern: ${text}`);
}
for (const text of ["θα το σκεφτώ", "I'm not ready yet", "ich muss es mir überlegen", "je vais réfléchir", "devo pensarci", "lo pensaré", "henüz karar vermedim"]) {
  assert(followUp.saysUndecided(text), `an undecided guest was not recognised: ${text}`);
}
assert(!followUp.saysUndecided("θέλω να το δω"), "asking to see the room was read as undecided");
for (const language of ["el", "en", "de", "fr", "it", "es", "tr"]) {
  for (const copy of [followUp.PROCEED_QUESTION, followUp.CHOOSE_QUESTION, followUp.HOLD_QUESTION]) {
    assert(/[?;]/.test(copy[language]), `a follow-up step is not a question in ${language}`);
  }
  assert(!/[%€\d]/.test(followUp.LEAD_MODE_MESSAGE.price[language]), `the price answer names an amount in ${language}`);
}

assert(hookSource.includes("/api/ai-room-finder/alternatives"), "production hook does not call nearby-date availability fallback");
assert(hookSource.includes("languageRef.current !== language"), "language-change state preservation guard is missing");
assert(hookSource.includes("INVENTORY_UNAVAILABLE[language]"), "technical inventory failure is not separated from no-availability copy");
assert(hookSource.includes("answerRoomQuestion"), "room-feature Q&A is not wired into production hook");
assert(hookSource.includes('action.type === "answer_property_question"'), "production hook does not render explicit grounded property answers");
assert(!hookSource.includes("propertyKnowledgeAnswer"), "production hook still guesses when to invoke property knowledge after no_change");
assert(hookSource.includes("answerRoomPriceQuestion"), "production hook does not answer price questions from live offer context");
assert(hookSource.includes("setPreferredRoomNumber(roomInterestNumber)"), "typed room interest is not preserved for live ranking");
assert(hookSource.includes("commitOfferSelection(matchingOffer)"), "typed room interest cannot select an already available live offer");
assert(hookSource.includes("preferredRoomNumber: preferredRoomNumber || undefined"), "room interest is missing from the next AI conversation context");
assert(hookSource.includes("38_000"), "browser timeout does not allow the bounded server-side AI retry window to complete");

const interpretRouteSource = fs.readFileSync(interpretRoutePath, "utf8");
assert(interpretRouteSource.indexOf("fallbackRoomFinderCommand(message, context)") > interpretRouteSource.indexOf("ai_room_finder_interpret_failed"), "deterministic fallback is used before the AI interpreter has failed");
assert(interpretRouteSource.includes("export const maxDuration = 40"), "interpreter route duration is too short for the bounded AI retry window");
assert(interpretRouteSource.includes("ai_room_finder_interpret_failed"), "interpreter route is missing structured timeout diagnostics");

const productionSource = fs.readFileSync(productionPath, "utf8");
assert(productionSource.includes('if (finder.typing || finder.step === "searching") return;'), "language changes are not guarded while an active Room Finder turn is running");
assert(productionSource.includes('disabled={finder.typing || finder.step === "searching"}'), "language selector is not disabled during active Room Finder turns");

const carouselSource = fs.readFileSync(carouselPath, "utf8");
assert(carouselSource.includes("Recommended for you"), "recommended-room sales badge is missing");
assert(carouselSource.includes("Nearby available dates"), "nearby-date card label is missing");

const intentSource = fs.readFileSync(intentPath, "utf8");
const claudeSource = fs.readFileSync(claudePath, "utf8");
assert(intentSource.includes('"set_preferences"'), "AI interpreter preference action is missing");
assert(intentSource.includes('"set_room_interest"'), "AI interpreter specific-room interest action is missing");
assert(intentSource.includes("INTERPRETER_ATTEMPT_TIMEOUT_MS = 20_000"), "AI attempt timeout is too short for multi-fact enquiries");
assert(/effort: "(low|medium)"/.test(claudeSource), "interpreter does not limit reasoning effort for a JSON-mapping task");
assert(intentSource.includes("isAbortError(error)) break"), "a timed-out interpreter request is retried and doubles the guest's wait");
assert(intentSource.includes("Preferences are SOFT ranking signals"), "AI prompt does not protect availability from preference filtering");

const alternativesSource = fs.readFileSync(alternativesPath, "utf8");
assert(alternativesSource.includes("nights > 30"), "nearby-date fallback stay limit is inconsistent with the 30-night Booking Core max_stay_nights contract");
assert(alternativesSource.includes("nightsLess: 1"), "nearby-date fallback does not offer a stay that is one night shorter");
assert(!alternativesSource.includes("Promise.all(candidates"), "nearby-date fallback still fans out all candidate windows in parallel");
assert(alternativesSource.includes("ALTERNATIVES_DATA_UNAVAILABLE"), "nearby-date fallback can still collapse unverified inventory into false no-availability");

const toneSource = fs.readFileSync(tonePath, "utf8");
assert(!toneSource.includes("no nearby automatic alternative"), "no-availability copy still claims nearby dates were checked in all cases");
assert(!toneSource.includes("ούτε κοντινή αυτόματη εναλλακτική"), "Greek no-availability copy still claims nearby dates were checked in all cases");

const catalogSource = fs.readFileSync(catalogPath, "utf8");
assert(catalogSource.includes('roomNumber: 6') && catalogSource.includes('Garden access'), "canonical room catalog no longer supports the room 6 garden trait QA assumption");

console.log("Room Finder sales upgrade QA passed: grounded knowledge, factual no-availability, preserved state, guarded language changes, soft recommendations, room Q&A and nearby-date search are wired safely.");
