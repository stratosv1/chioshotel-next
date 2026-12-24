#!/usr/bin/env node

const BASE_URL = String(process.env.AI_QA_BASE_URL || "https://chioshotel.gr").replace(/\/$/, "");
const TIMEOUT_MS = Number(process.env.AI_QA_TIMEOUT_MS || 30000);
// The public route allows 20 messages a minute per visitor.
const MIN_GAP_MS = 3_200;
// "10/10" means the next 10 October, so the expected year follows today's date.
const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens" }).format(new Date());
const YEAR = Number(TODAY.slice(0, 4)) + (TODAY.slice(5) > "10-10" ? 1 : 0);
const OCT_10 = `${YEAR}-10-10`;
const OCT_12 = `${YEAR}-10-12`;
const ALLOWED_ACTIONS = new Set([
  "set_stay_destination",
  "set_stay_dates",
  "set_room_count",
  "set_guest_count",
  "set_room_interest",
  "set_room_type",
  "set_preferences",
  "restart_search",
  "ask_clarification",
  "acknowledge_contact",
  "price_concern",
  "not_ready",
  "answer_property_question",
  "request_live_availability",
  "browse_rooms",
  "room_info",
  "no_change",
]);

const TEXT_DATE = {
  el: "10 Οκτωβρίου",
  en: "10 October",
  de: "10 Oktober",
  fr: "10 octobre",
  it: "10 ottobre",
  es: "10 octubre",
  tr: "10 Ekim",
};

const DESTINATION_EXAMPLES = {
  el: "Ενδιαφερόμαστε να μείνουμε στα Μεστά από 13 έως 16 Αυγούστου 2027",
  en: "We would like to stay in Mesta from 13 to 16 August 2027",
  de: "Wir möchten vom 13. bis 16. August 2027 in Mesta übernachten",
  fr: "Nous souhaitons séjourner à Mesta du 13 au 16 août 2027",
  it: "Vorremmo soggiornare a Mesta dal 13 al 16 agosto 2027",
  es: "Queremos alojarnos en Mesta del 13 al 16 de agosto de 2027",
  tr: "13-16 Ağustos 2027 tarihleri arasında Mesta'da kalmak istiyoruz",
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const PART = process.env.AI_QA_PART || "all";
let nextRequestAt = 0;
let lastExchange = "";

async function interpret(message, context) {
  await new Promise((resolve) => setTimeout(resolve, Math.max(0, nextRequestAt - Date.now())));
  nextRequestAt = Date.now() + MIN_GAP_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const response = await fetch(`${BASE_URL}/api/ai-assistant/interpret`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context }),
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null);
    lastExchange = `"${message}" => ${JSON.stringify(payload?.command?.actions ?? payload)}`;
    assert(response.ok, `HTTP ${response.status}: ${payload?.error || "unknown error"}`);
    assert(!payload?.degraded, `"${message}" was answered by the fallback parser, not by the AI`);
    assert(payload?.command?.actions?.length, "missing interpreter actions");
    assert(
      payload.command.actions.every((action) => ALLOWED_ACTIONS.has(action?.type)),
      `unsupported action returned: ${payload.command.actions.map((action) => action?.type).join(", ")}`,
    );
    return { command: payload.command, durationMs: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

function fact(actions, key) {
  return [...actions].reverse().find((action) => action?.[key] != null)?.[key];
}

function roomGuest(actions, room) {
  return [...actions]
    .reverse()
    .find((action) => action?.type === "set_guest_count" && Number(action?.guestRoom) === room)?.guests;
}

function clarifications(actions) {
  return actions.filter((action) => action?.type === "ask_clarification");
}

function stayDestination(actions) {
  return actions.find((action) => action?.type === "set_stay_destination");
}

function assertNoClarification(actions, label) {
  assert(clarifications(actions).length === 0, `${label}: clear input unexpectedly requested clarification`);
}

async function exactDateJourney(language) {
  const arrival = await interpret("10/10", { language, currentStep: "checkin" });
  assert(fact(arrival.command.actions, "checkin") === OCT_10, `${language}: 10/10 was not resolved as check-in`);
  assertNoClarification(arrival.command.actions, `${language} numeric check-in`);

  const namedArrival = await interpret(TEXT_DATE[language], { language, currentStep: "checkin" });
  assert(fact(namedArrival.command.actions, "checkin") === OCT_10, `${language}: named-month date was not resolved as check-in`);
  assertNoClarification(namedArrival.command.actions, `${language} named check-in`);

  const departure = await interpret("12/10", {
    language,
    currentStep: "checkout",
    checkin: OCT_10,
  });
  assert(fact(departure.command.actions, "checkout") === OCT_12, `${language}: 12/10 was not resolved as check-out`);
  assertNoClarification(departure.command.actions, `${language} numeric check-out`);

  return { arrivalMs: arrival.durationMs, namedArrivalMs: namedArrival.durationMs, departureMs: departure.durationMs };
}

async function destinationGuardJourney(language) {
  const result = await interpret(DESTINATION_EXAMPLES[language], {
    language,
    currentStep: "checkin",
  });
  const actions = result.command.actions;
  const destination = stayDestination(actions);
  assert(destination?.destinationKind === "other", `${language}: Mesta was not identified as another stay destination`);
  assert(fact(actions, "checkin") === "2027-08-13", `${language}: destination message lost check-in`);
  assert(fact(actions, "checkout") === "2027-08-16", `${language}: destination message lost check-out`);
  assertNoClarification(actions, `${language} explicit outside destination`);
  return { durationMs: result.durationMs };
}

async function greekPreferenceRemovalRegression() {
  const result = await interpret("Θέλω ένα δωμάτιο ,2ατομα , με κουζίνα", {
    language: "el",
    currentStep: "checkin",
  });
  const actions = result.command.actions;
  assert(Number(fact(actions, "roomCount")) === 1, "Greek input did not extract roomCount=1");
  assert(Number(fact(actions, "totalGuests")) === 2, "Greek input did not extract totalGuests=2 from 2ατομα");
  assertNoClarification(actions, "Greek input with removed preference");
  return { durationMs: result.durationMs };
}

async function greekFullSentenceRegression() {
  const result = await interpret("Θέλω ένα δωμάτιο για 2ατομα στον όροφο, άφιξη 10/10 αναχώρηση 12/10", {
    language: "el",
    currentStep: "checkin",
  });
  const actions = result.command.actions;
  assert(fact(actions, "checkin") === OCT_10, "Full Greek input did not extract check-in");
  assert(fact(actions, "checkout") === OCT_12, "Full Greek input did not extract check-out");
  assert(Number(fact(actions, "roomCount")) === 1, "Full Greek input did not extract roomCount=1");
  assert(Number(fact(actions, "totalGuests")) === 2, "Full Greek input did not extract totalGuests=2");
  assertNoClarification(actions, "Full Greek input");
  return { durationMs: result.durationMs };
}

async function greekShortFollowupRegression() {
  const result = await interpret("2 βράδια 3 άτομα", {
    language: "el",
    currentStep: "checkout",
    checkin: OCT_10,
  });
  const actions = result.command.actions;
  assert(Number(fact(actions, "nights")) === 2, "Greek follow-up did not extract nights=2");
  assert(Number(fact(actions, "totalGuests")) === 3, "Greek follow-up did not extract totalGuests=3");
  assertNoClarification(actions, "Greek nights/guests follow-up");
  return { durationMs: result.durationMs };
}

async function multiRoomTotalRegression() {
  const result = await interpret("Θέλω 2 δωμάτια για 4 άτομα", {
    language: "el",
    currentStep: "rooms",
  });
  const actions = result.command.actions;
  assert(Number(fact(actions, "roomCount")) === 2, "Multi-room total did not extract roomCount=2");
  assert(Number(fact(actions, "totalGuests")) === 4, "Multi-room total did not extract totalGuests=4");
  assert(roomGuest(actions, 1) == null && roomGuest(actions, 2) == null, "Multi-room total invented a room allocation");
  assertNoClarification(actions, "Multi-room total");
  return { durationMs: result.durationMs };
}

async function explicitRoomAllocationRegression() {
  const result = await interpret("2 άτομα στο κάθε δωμάτιο", {
    language: "el",
    currentStep: "guests",
    roomCount: 2,
    totalGuests: 4,
    guestGroups: [],
    currentRoom: 1,
  });
  const actions = result.command.actions;
  assert(Number(roomGuest(actions, 1)) === 2, "Explicit allocation did not set room 1 to 2 guests");
  assert(Number(roomGuest(actions, 2)) === 2, "Explicit allocation did not set room 2 to 2 guests");
  assertNoClarification(actions, "Explicit two-room allocation");
  return { durationMs: result.durationMs };
}

async function specificRoomFollowupRegression() {
  const result = await interpret("2", {
    language: "el",
    currentStep: "guests",
    roomCount: 2,
    totalGuests: 4,
    guestGroups: [2],
    currentRoom: 2,
  });
  const actions = result.command.actions;
  assert(Number(roomGuest(actions, 2)) === 2, "Standalone guest count was not tied to currentRoom=2");
  assertNoClarification(actions, "Specific-room guest follow-up");
  return { durationMs: result.durationMs };
}

async function downstreamCorrectionRegression() {
  const result = await interpret("τελικά 3 άτομα", {
    language: "el",
    currentStep: "selecting",
    checkin: OCT_10,
    checkout: OCT_12,
    roomCount: 1,
    totalGuests: 2,
    guestGroups: [2],
  });
  const actions = result.command.actions;
  assert(Number(fact(actions, "totalGuests")) === 3, "Downstream correction did not extract totalGuests=3");
  assertNoClarification(actions, "Downstream guest correction");
  return { durationMs: result.durationMs };
}

async function downstreamBareDateClarificationRegression() {
  const result = await interpret("11/10", {
    language: "el",
    currentStep: "selecting",
    checkin: OCT_10,
    checkout: OCT_12,
    roomCount: 1,
    totalGuests: 2,
    guestGroups: [2],
  });
  const actions = result.command.actions;
  const asks = clarifications(actions);
  assert(asks.length === 1, "Bare downstream date did not request exactly one clarification");
  assert(fact(actions, "checkin") == null && fact(actions, "checkout") == null, "Bare downstream date overwrote an existing date before clarification");
  assert(asks[0]?.missingFields?.includes("checkin") && asks[0]?.missingFields?.includes("checkout"), "Bare downstream date clarification is not tied to both possible date fields");
  return { durationMs: result.durationMs, query: String(asks[0]?.query || "") };
}

async function greekSpecificClarificationRegression() {
  const result = await interpret("Αρχές Οκτωβρίου", {
    language: "el",
    currentStep: "checkin",
  });
  const asks = clarifications(result.command.actions);
  assert(asks.length === 1, "Ambiguous Greek date did not produce exactly one clarification");
  const query = String(asks[0]?.query || "");
  assert(asks[0]?.missingFields?.includes("checkin"), "Ambiguous Greek date clarification is not tied to checkin");
  assert(/οκτωβρ|check-?in|ημερομην/i.test(query), `Clarification is not specific about the ambiguous date: ${query}`);
  assert(/\d{1,2}[/.\-]\d{1,2}|π\.χ\./i.test(query), `Clarification does not provide a useful example: ${query}`);
  assert(!/δεν.*καταλαβ|πιο συγκεκριμεν/i.test(query.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase()), `Clarification is generic instead of specific: ${query}`);
  return { durationMs: result.durationMs, query };
}

async function groundedPropertyKnowledgeRegression() {
  const pool = await interpret("Έχετε πισίνα;", {
    language: "el",
    currentStep: "checkin",
  });
  const answer = pool.command.actions.find((action) => action.type === "answer_property_question");
  assert(answer?.grounded === true, "Pool question did not return a grounded property answer");
  assert(answer?.knowledgeIds?.includes("garden-pool-bbq"), "Pool answer does not cite the verified garden/pool record");
  assert(typeof answer?.answer === "string" && /πισίνα/i.test(answer.answer), "Pool answer was not hydrated from the Greek knowledge record");

  const price = await interpret("Πόσο κοστίζει ένα δωμάτιο στις 10/10 για 2 άτομα;", {
    language: "el",
    currentStep: "checkin",
  });
  assert(
    price.command.actions.some((action) => action.type === "request_live_availability"),
    "Dynamic room price question was not routed to live availability",
  );
  assert(
    !price.command.actions.some((action) => action.type === "answer_property_question"),
    "Dynamic room price question was answered from static property knowledge",
  );
  return { poolMs: pool.durationMs, priceMs: price.durationMs };
}

async function specificRoomInterestRegression() {
  const result = await interpret("Ενδιαφέρομαι για το δωμάτιο 8", {
    language: "el",
    currentStep: "checkin",
  });
  const interest = result.command.actions.find((action) => action.type === "set_room_interest");
  assert(interest?.roomNumber === 8, "Specific Room 8 interest was not returned as an executable room action");
  assert(
    !result.command.actions.some((action) => action.type === "set_room_count" && action.roomCount === 8),
    "Room 8 interest was incorrectly converted into a request for eight rooms",
  );
  return { durationMs: result.durationMs };
}

async function roomTypeRegression() {
  const cases = [
    ["el", "Θέλω ένα ισόγειο δωμάτιο", "ground_floor"],
    ["en", "Do you have an apartment for 4 people from 10/10 to 14/10?", "apartment"],
    ["it", "Vorrei una camera al primo piano", "first_floor"],
    ["el", "θέλω το πιο φθηνό δωμάτιο με κουζίνα", undefined],
  ];
  let durationMs = 0;
  for (const [language, message, roomType] of cases) {
    const result = await interpret(message, { language, currentStep: "checkin" });
    durationMs += result.durationMs;
    const action = result.command.actions.find((item) => item.type === "set_room_type");
    assert(action?.roomType === roomType, `${language} "${message}" did not return room type ${roomType}`);
    assertNoClarification(result.command.actions, `${language} room type`);
  }
  return { durationMs };
}

// The reason a guest does not go ahead, in their own words.
async function hesitationRegression() {
  const booking = {
    currentStep: "selecting", checkin: "2027-09-10", checkout: "2027-09-14",
    roomCount: 1, totalGuests: 2, groups: [2],
  };
  const cases = [
    ["el", "μας πέφτει λίγο βαρύ για την τσέπη μας", "price_concern"],
    ["en", "Hmm, that's more than we wanted to spend", "price_concern"],
    ["de", "Das übersteigt leider unsere Möglichkeiten", "price_concern"],
    ["el", "πρέπει πρώτα να μιλήσω με τη γυναίκα μου", "not_ready"],
    ["fr", "Je dois d'abord en parler à mon mari", "not_ready"],
    ["it", "Qual è la camera più economica?", undefined],
  ];
  let durationMs = 0;
  for (const [language, message, expected] of cases) {
    const result = await interpret(message, { language, ...booking });
    durationMs += result.durationMs;
    const types = result.command.actions.map((action) => action.type);
    const found = types.find((type) => type === "price_concern" || type === "not_ready");
    assert(found === expected, `${language} "${message}" returned ${types.join(", ")} instead of ${expected}`);
  }
  return { durationMs };
}

// Real guest messages that used to repeat the check-in question (ref 1).
async function noDatesRoomOverviewRegression() {
  const cases = [
    ["en", "Don’t know"],
    ["en", "Which rooms are generally available? With bathroom and kitchen"],
    ["el", "Θέλω πληροφορίες για τα δωμάτια"],
    ["el", "τι ξέρεις για τα δωμάτια ?"],
    ["el", "Δεν ξέρω ακόμα ημερομηνίες"],
    ["de", "Ich weiß noch nicht, wann wir kommen"],
  ];
  let durationMs = 0;
  for (const [language, message] of cases) {
    const result = await interpret(message, { language, currentStep: "checkin" });
    durationMs += result.durationMs;
    const types = result.command.actions.map((action) => action.type);
    assert(types.includes("browse_rooms"), `${language} "${message}" did not return browse_rooms: ${types.join(", ")}`);
    assert(!types.includes("request_live_availability"), `${language} "${message}" asked for live availability without dates`);
  }
  const withDate = await interpret("Which rooms are available on 10/10?", { language: "en", currentStep: "checkin" });
  assert(
    !withDate.command.actions.some((action) => action.type === "browse_rooms"),
    "a dated availability question was routed to the room overview",
  );
  return { durationMs: durationMs + withDate.durationMs };
}

// Ref 2: free-text questions about one room reach room_info, not a booking change.
async function roomInfoRegression() {
  const cases = [
    ["en", "Can you tell me what room 3 is like?", "checkin", 3],
    ["el", "Πες μου για το διαμέρισμα 9, έχει κουζίνα;", "guests", 9],
  ];
  let durationMs = 0;
  for (const [language, message, currentStep, roomNumber] of cases) {
    const result = await interpret(message, { language, currentStep, currentRoom: currentStep === "guests" ? 1 : undefined });
    durationMs += result.durationMs;
    const info = result.command.actions.find((action) => action.type === "room_info");
    assert(info?.roomNumber === roomNumber, `${language} "${message}" did not return room_info(${roomNumber})`);
    assert(
      !result.command.actions.some((action) => action.type === "set_guest_count" || action.type === "set_room_count"),
      `${language} "${message}" changed a booking count`,
    );
  }
  return { durationMs };
}

// Refs 9/10: price without dates is a live-price request, never breakfast;
// "how many rooms" / "photos" show the room types.
async function priceAndOverviewRegression() {
  let durationMs = 0;
  for (const message of ["Τιμή?", "Ποσο κοστιζει το δωματιο ανά διανυκτερευση"]) {
    const result = await interpret(message, { language: "el", currentStep: "checkin" });
    durationMs += result.durationMs;
    const types = result.command.actions.map((action) => action.type);
    assert(types.includes("request_live_availability"), `"${message}" was not a live price request: ${types.join(", ")}`);
    assert(
      !result.command.actions.some((action) => (action.knowledgeIds || []).includes("breakfast")),
      `"${message}" was answered with the breakfast price`,
    );
  }
  for (const message of ["Πόσα δωμάτια έχει ?", "θελω φοτογραφιεσ"]) {
    const result = await interpret(message, { language: "el", currentStep: "checkin" });
    durationMs += result.durationMs;
    assert(result.command.actions.some((action) => action.type === "browse_rooms"), `"${message}" did not show the room types`);
  }
  return { durationMs };
}

// Every check runs even after a failure, so one run shows the whole picture.
let failures = 0;

async function check(run, describe) {
  try {
    console.log(`✓ ${describe(await run())}`);
  } catch (error) {
    failures += 1;
    console.error(`✗ ${error instanceof Error ? error.message : String(error)}\n    ${lastExchange}`);
  }
}

async function main() {
  const languages = ["el", "en", "de", "fr", "it", "es", "tr"];
  console.log(`Room Finder AI contract QA target: ${BASE_URL}`);

  // Two parts, so that one run stays inside the public limit of 60 messages an hour.
  if (PART !== "booking") {
    await check(roomTypeRegression, (r) => `requested room types (${r.durationMs}ms)`);
    await check(hesitationRegression, (r) => `price or time as the reason (${r.durationMs}ms)`);
  }
  if (PART === "wishes") {
    if (failures) throw new Error(`${failures} check(s) failed`);
    return;
  }

  for (const language of languages) {
    await check(() => exactDateJourney(language), (r) => `${language} AI date understanding (${r.arrivalMs}ms / ${r.namedArrivalMs}ms / ${r.departureMs}ms)`);
    await check(() => destinationGuardJourney(language), (r) => `${language} stay-destination guard (${r.durationMs}ms)`);
  }

  await check(greekPreferenceRemovalRegression, (r) => `removed preferences do not enter booking contract (${r.durationMs}ms)`);
  await check(greekFullSentenceRegression, (r) => `el full one-turn booking sentence (${r.durationMs}ms)`);
  await check(greekShortFollowupRegression, (r) => `el nights + total-guests follow-up (${r.durationMs}ms)`);
  await check(multiRoomTotalRegression, (r) => `multi-room total guests stay distinct from allocation (${r.durationMs}ms)`);
  await check(explicitRoomAllocationRegression, (r) => `explicit guest allocation per room (${r.durationMs}ms)`);
  await check(specificRoomFollowupRegression, (r) => `current-room guest follow-up (${r.durationMs}ms)`);
  await check(downstreamCorrectionRegression, (r) => `downstream booking correction (${r.durationMs}ms)`);
  await check(downstreamBareDateClarificationRegression, (r) => `downstream bare-date clarification (${r.durationMs}ms): ${r.query}`);
  await check(greekSpecificClarificationRegression, (r) => `el specific ambiguity clarification (${r.durationMs}ms): ${r.query}`);
  await check(groundedPropertyKnowledgeRegression, (r) => `grounded property answer and live-price routing (${r.poolMs}ms / ${r.priceMs}ms)`);
  await check(specificRoomInterestRegression, (r) => `specific Room 8 interest routes to executable selection (${r.durationMs}ms)`);
  await check(roomInfoRegression, (r) => `one-room questions answer from the room catalog (${r.durationMs}ms)`);
  await check(priceAndOverviewRegression, (r) => `price without dates and room overview questions (${r.durationMs}ms)`);
  await check(noDatesRoomOverviewRegression, (r) => `no-dates / room-overview messages show the room types (${r.durationMs}ms)`);

  if (failures) throw new Error(`${failures} check(s) failed`);
}

main().catch((error) => {
  console.error(`✗ Room Finder AI contract QA: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
