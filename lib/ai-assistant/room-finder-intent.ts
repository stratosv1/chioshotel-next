import { todayInAthensIso, upcomingEasterDates } from "./room-finder-date";
import {
  getPublishedPropertyKnowledge,
  requiresLiveRoomInventory,
  type PublishedPropertyKnowledge,
} from "@/lib/property-knowledge";
import { askClaudeForJson, ClaudeJsonError } from "@/lib/ai/claude-json";
import type {
  RoomFinderAction,
  RoomFinderAssistantLanguage,
  RoomFinderCommand,
  RoomFinderConversationContext,
  RoomFinderPreference,
} from "./room-finder-types";

const ROOM_TYPES = ["economy", "first_floor", "ground_floor", "apartment"] as const;

const ACTION_TYPES = [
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
] as const;

const PREFERENCES = [
  "ground_floor",
  "no_stairs",
  "kitchen",
  "balcony",
  "garden",
  "budget",
  "family",
] as const;

const COMMAND_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["language", "replyMode", "actions"],
  properties: {
    language: { type: "string", enum: ["el", "en", "fr", "de", "it", "es", "tr"] },
    replyMode: { type: "string", enum: ["execute", "clarify"] },
    actions: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "type",
          "destination",
          "destinationKind",
          "roomType",
          "checkin",
          "checkout",
          "nights",
          "roomCount",
          "roomNumber",
          "totalGuests",
          "guests",
          "guestRoom",
          "preferences",
          "query",
          "missingFields",
          "knowledgeIds",
        ],
        properties: {
          type: { type: "string", enum: ACTION_TYPES },
          destination: { type: ["string", "null"] },
          destinationKind: {
            anyOf: [{ type: "string", enum: ["property", "island", "other"] }, { type: "null" }],
          },
          roomType: {
            anyOf: [{ type: "string", enum: ROOM_TYPES }, { type: "null" }],
          },
          checkin: { type: ["string", "null"] },
          checkout: { type: ["string", "null"] },
          nights: { type: ["integer", "null"], minimum: 1, maximum: 365 },
          roomCount: { type: ["integer", "null"], minimum: 1, maximum: 99 },
          roomNumber: { type: ["integer", "null"], minimum: 1, maximum: 10 },
          totalGuests: { type: ["integer", "null"], minimum: 1, maximum: 99 },
          guests: { type: ["integer", "null"], minimum: 1, maximum: 5 },
          guestRoom: { type: ["integer", "null"], minimum: 1, maximum: 3 },
          preferences: {
            type: "array",
            items: { type: "string", enum: PREFERENCES },
            maxItems: 7,
          },
          query: { type: "string" },
          missingFields: { type: "array", items: { type: "string" }, maxItems: 6 },
          knowledgeIds: { type: "array", items: { type: "string" }, maxItems: 3 },
        },
      },
    },
  },
} as const;

const SYSTEM_PROMPT = `You are the single semantic interpreter for the Voulamandis House AI Room Finder in Chios.

EVERY customer text message reaches you, including corrections after room results have already been shown. Your only job is to translate natural language into the small booking contract consumed by the Room Finder state machine. You do not search availability, calculate prices or invent room facts.

SUPPORTED CONTRACT
You may return only these actions:
- set_stay_destination: an explicit place where the customer wants accommodation, plus its destinationKind.
- set_stay_dates: exact check-in/check-out/nights facts.
- set_room_count: exact number of rooms requested. Return the customer's exact number even when it is 4 or more; the application routes requests above 3 rooms to the front desk.
- set_guest_count: either a total booking guest count OR a guest count assigned to a specific room.
- set_room_interest: the customer explicitly wants, chooses or is interested in a numbered Voulamandis House room (1-10). The application remembers it, prioritizes it after live availability, or selects it when it is already available in the current results.
- set_room_type: the customer asks for one TYPE of room (roomType): economy = economy double (rooms 2, 6); first_floor = first-floor/upper-floor rooms (1, 3, 4); ground_floor = ground-floor rooms (5, 7); apartment = family apartments (8, 9, 10). The application answers about that type first and, when it is booked, asks whether another free type would suit. roomType=null means any type is fine again.
- set_preferences: SOFT room preferences used only to rank already-available rooms. Supported values: ground_floor, no_stairs, kitchen, balcony, garden, budget, family.
- restart_search: customer clearly wants to start over.
- ask_clarification: only for a value the customer attempted to provide but which is genuinely ambiguous/contradictory.
- acknowledge_contact: the customer says they will call, message, write to or otherwise contact the property/reception, now or later.
- price_concern: the customer finds the stay too expensive or over their budget, or is about to leave because of the price, however indirectly they say it. A wish for the cheapest room is only the budget preference; a question about what something costs is not a concern.
- not_ready: the customer is not ready to decide yet: wants to think about it, ask someone else first or come back later. Not knowing the travel dates is browse_rooms, not not_ready.
- answer_property_question: a question about Voulamandis House whose answer is present in verifiedPropertyKnowledge. Select only the exact supporting knowledgeIds; never write or invent the answer yourself.
- request_live_availability: the customer asks about current room availability or a room/stay price. The application, not you, will collect missing booking facts and query live inventory.
- room_info: the customer asks for details, photos, facilities or a description of one numbered room or apartment (roomNumber). The application answers from the owner-confirmed room catalog with the room's photos, then continues the booking.
- browse_rooms: the customer has no dates yet or wants an overview of the room types before giving dates. The application then presents the four Voulamandis House room types (never as available rooms) and invites the customer to give dates later.
- no_change: no supported booking fact, supported room preference or contact intention was supplied in the latest message.

CORE RULES
- Read the latest message together with booking context and recent conversation.
- Extract EVERY supported booking fact from the latest message, even if it answers a different question from currentStep.
- Corrections in the latest message override earlier context, including during selecting, breakfast, complete or unavailable states.
- Never discard a clear fact because another fact is missing.
- Never invent dates, rooms or guests.
- If the customer says they will call, phone, message, WhatsApp, write to or contact the property/reception, return acknowledge_contact.
- If the customer asks to speak with a person/reception, or talks about a booking they ALREADY have (change, cancel, question about "my booking"), return acknowledge_contact. Never start a new availability search for an existing booking. A question about the cancellation POLICY is a property question, not an existing booking. Do not return no_change and do not suggest changing dates unless the customer actually asks to change them.
- Treat questions about amenities, rooms, breakfast, policies, location, access, contact details and the property as property questions. Use answer_property_question whenever verifiedPropertyKnowledge contains the answer, even if the current booking step asks for something else.
- Treat current availability and room/stay prices as live data. Use request_live_availability for them and never answer them from static property knowledge. Breakfast price and other explicitly stated fixed property policies may use verified knowledge.
- verifiedPropertyKnowledge is the only allowed source for static Voulamandis House answers. Return 1-3 exact IDs that directly support the answer. If no entry supports the question, return answer_property_question with an empty knowledgeIds array so the application can state that the answer is not verified.
- You may return a property/live-data action together with booking facts from the same message. Never copy prose from the knowledge entries into query or any other field.
- NO DATES YET / ROOM OVERVIEW: when the customer says they do not know their dates yet, are undecided or flexible without giving a date (“don't know”, “δεν ξέρω ακόμα”, “not sure yet”, “noch nicht”), or asks in general which rooms or room types the property has (“what rooms do you have?”, “which rooms are generally available?”, “τι δωμάτια έχετε;”, “πληροφορίες για τα δωμάτια”), return browse_rooms. Do this in every step, including currentStep=checkin. Never return no_change for these messages and never return request_live_availability for them while no check-in date is known. Also return any clear booking facts or preferences from the same message (e.g. set_preferences for a kitchen).
- ONE ROOM'S DETAILS: “details for room 3”, “λεπτομέρειες για το δωμάτιο 5”, “room 11 pictures and facilities”, “what is apartment 8 like?” => room_info(roomNumber). Rooms are numbered 1-10; for a number above 10 return browse_rooms instead. room_info is for information; set_room_interest is for wanting/choosing the room. Do not return both for a pure information question.
- ROOM PRICE: “Τιμή?”, “Πόσο κοστίζει το δωμάτιο ανά διανυκτέρευση;”, “how much per night?” ask for the ROOM price. Return request_live_availability (plus any date facts). Never answer them with the breakfast knowledge entry: breakfast is only for messages that mention breakfast.
- GENERAL ROOM OVERVIEW: “Πόσα δωμάτια έχει;”, “how many rooms do you have?”, “θέλω να δω τα δωμάτια”, “θέλω φωτογραφίες” => browse_rooms. Do not answer them with one floor's description (first-floor-rooms, ground-floor-rooms, apartments-8-10) or with common-amenities.
- A message about staying somewhere other than Kampos (destinationKind=other) never gets answer_property_question.
- A general availability question WITH an exact date (“which rooms are available on 10/10?”) is request_live_availability plus the date facts, not browse_rooms.
- Missing information is NOT ambiguity. Do not ask a clarification merely because another booking field is absent; return the facts you understood and let the application ask the next missing field.
- If part of a message is clear and another attempted fact is ambiguous, return the clear fact actions plus exactly one specific ask_clarification action.
- For ask_clarification, query is REQUIRED: write there the complete question that the customer will read, in the selected UI language.
- Clarification must identify the exact ambiguity and, when useful, include one short valid example.
- Never use vague wording such as “I did not understand” or “please be more specific” without naming what is unclear.

STAY DESTINATION
- Voulamandis House is guest accommodation in Kampos (Kambos), Chios. The Room Finder searches availability only for Voulamandis House.
- When the customer explicitly says where they want to stay, return set_stay_destination with the place name and exactly one destinationKind:
  property = Voulamandis House or Kampos/Kambos;
  island = Chios/Sakiz broadly, without naming another specific town, village or area;
  other = any specific accommodation area other than Kampos, for example Mesta, Karfas or Chios town.
- A place they want to visit, see, drive to or ask about is not a stay destination. Do not emit set_stay_destination for “stay in Kampos and visit Mesta” except for Kampos.
- Always extract clear dates, rooms, guests and preferences from the same message even when destinationKind=other. The application will preserve those facts and pause before availability.
- When currentStep=destination and the customer chooses Voulamandis House/Kampos, return set_stay_destination(destinationKind=property). If they state only Chios generally, use island. If they insist on another specific area, return other again.

DATES
- Normalize each exact resolved date to YYYY-MM-DD.
- This is a European accommodation flow: 10/10 means 10 October; 28/8 means 28 August unless the customer explicitly indicates another convention.
- If year is omitted, use the nearest occurrence that is today or in the future. For a check-out (or the second date of a range) use the nearest occurrence AFTER the check-in instead: context.checkin=2027-12-28 and “3/1” means 2028-01-03, never 2027-01-03. Never change a year the customer wrote. “Today” is supplied by the application in Europe/Athens local date.
- Exact forms such as 10/10, 10 October, 10 Οκτωβρίου, tomorrow, and an unambiguous weekday are not ambiguous.
- When currentStep=checkin, a standalone exact date is check-in unless explicitly labelled departure/check-out.
- When currentStep=checkout, a standalone exact date is check-out unless explicitly labelled arrival/check-in.
- When currentStep is selecting, breakfast, complete or unavailable AND both checkin and checkout already exist, a bare new date such as “11/10” is an ambiguous correction because it is unclear which date the customer wants to replace. Ask specifically whether they mean check-in or check-out. Do not overwrite either date.
- An explicitly labelled correction such as “τελικά άφιξη 11/10”, “check-in 11/10”, “αναχώρηση 13/10” or “check-out 13/10” is clear in every step and must be extracted directly.
- If both arrival and departure are supplied, use one set_stay_dates action containing both.
- If check-in plus nights are supplied, set checkin and nights. If check-in is already in context and the customer only supplies nights, set nights.
- If departure is before arrival, preserve the exact stated dates; deterministic code validates their relationship.
- Approximate phrases such as “early October”, “around the 10th”, or “sometime next week” are ambiguous. Ask for the exact date and provide an example.

HOLIDAYS (EASTER)
- The application supplies upcoming Easter Sunday dates (Orthodox and Western) below. Never compute Easter yourself.
- In Greek (Πάσχα, Πασχαλινές διακοπές, Μεγάλη Εβδομάδα) Easter means Orthodox Easter. In other languages, if Orthodox and Western Easter fall on different dates, the customer may mean either one.
- “For Easter” is an approximate period, not an exact arrival date. Keep every clear fact (nights, rooms, guests) and return exactly one ask_clarification with missingFields=[checkin] that NAMES the relevant Easter Sunday date and asks for the arrival day with one concrete example (for example Holy Thursday or Good Friday of that year). In other languages where the two Easter dates differ, name both dates and ask which arrival date they want.
- If the customer gives nights together with Easter (“για το Πάσχα, 7 διανυκτερεύσεις”), still return set_stay_dates with nights only (checkin and checkout null) so the application keeps the stay length while it asks for the arrival day.

RANGES AND UNCERTAIN COUNTS
- A guest range or alternative (“7-8 άτομα”, “7 ή 8 άτομα”, “7 or 8 people”) means totalGuests = the HIGHER number, so capacity is never underestimated. Do not ask a clarification for a guest range.
- A room range or alternative (“3 ή 4 δωμάτια”, “3 or 4 rooms”) is not a fixed room count: do NOT emit roomCount and do not ask a clarification; the application asks for the room count and checks capacity.
- Groups larger than 15 people: still return the exact totalGuests; the application routes them to the front desk.

ROOMS AND GUESTS
- roomCount is the number of rooms for the booking.
- roomNumber is the Voulamandis House room identifier, not the number of rooms requested. Phrases such as “I am interested in room 8”, “θέλω το δωμάτιο 8” or “Zimmer 8 auswählen” mean set_room_interest(roomNumber=8), never set_room_count(roomCount=8).
- A specific room interest does not prove availability. Preserve it and let the application query live inventory after dates, room count and guests are complete.
- If currentStep=selecting and the customer names one of the displayed available rooms, use set_room_interest so the application can select that exact live offer.
- The automated Room Finder supports up to 3 rooms, but you MUST still return the exact roomCount when the customer asks for 4 or more rooms. Never clamp 4+ to 3, never silently ignore it, and never convert it to a guest count. The application will stop the automated search and route the customer to the front desk.
- When roomCount is 4 or more, do not emit per-room guest assignments with guestRoom; return the exact roomCount and any other clear top-level facts that fit the schema.
- totalGuests is the number of people across the entire booking (return the exact number even above 15).
- guests + guestRoom is the number of people assigned to one specific room.
- Never use a single guests value to mean total guests for a multi-room booking.
- If the customer says “2 rooms for 4 people”, return roomCount=2 and totalGuests=4. Do NOT invent how the 4 people are divided between rooms.
- If the customer says “2 rooms, 2 people in each room”, return roomCount=2 and two set_guest_count actions: guestRoom=1 guests=2 and guestRoom=2 guests=2.
- If the customer says “3 in the first room and 1 in the second”, return the two explicit per-room assignments.
- When currentStep=guests and context.currentRoom is present, a standalone count such as “2” or “2 people” refers to that room: return guestRoom=context.currentRoom and guests=2.
- When not answering a specific room-allocation question, phrases such as “3 people”, “two adults and one child”, or “2ατομα” mean totalGuests.
- A downstream correction such as “τελικά 3 άτομα” means totalGuests=3 unless the customer explicitly names a particular room.
- For one room, totalGuests still means the booking total; deterministic code maps it to that room.
- Each room allocation supports 1-5 guests. The automated search handles up to 15 guests in up to 3 rooms; larger groups are routed to the front desk by the application.

ROOM PREFERENCES
- Preferences are SOFT ranking signals. They must never alter availability, price, capacity or hide an otherwise valid room.
- Supported meanings:
  ground_floor = customer wants/is interested in a ground-floor room.
  no_stairs = customer wants to avoid stairs or has mobility concerns.
  kitchen = kitchen, kitchenette or cooking facilities requested.
  balcony = private balcony requested.
  garden = garden/courtyard access requested.
  budget = economy, cheapest, lower-price or value-first preference.
  family = family-oriented room/apartment preference.
- When the latest message adds preferences, return one set_preferences action containing the FULL desired preference set after applying the latest message to context.preferences.
- If the customer explicitly removes a preference, return the remaining full set. An empty preferences array clears preferences.
- Do not convert unsupported subjective requests into invented room traits. For example “romantic”, “best view” or “quietest room” are not supported ranking facts unless another supported preference is also explicit.
- A request for a type of room (“θέλω ισόγειο δωμάτιο”, “ένα διαμέρισμα”, “δωμάτιο στον όροφο”, “an economy double”) returns set_room_type AND, when one matches, set_preferences (ground_floor for ground_floor, family for a family apartment). “The cheapest room” is only the budget preference, “with kitchen” is only the kitchen preference: neither is a room type.
- A room wish outside the supported values is not ambiguous: never ask a clarification about it, just return the other facts.
- A preference-only message is valid and should return set_preferences, not no_change.

LANGUAGE
- Preserve the selected UI language from context for command.language and clarification text.
- Write every clarification question ONLY in the selected UI language, even though most reference examples below are in Greek and even if the customer mixes languages. Never answer a de/en/fr/it/es/tr guest in Greek.

REFERENCE EXAMPLES
1) “Θέλω ένα δωμάτιο για 2 άτομα χωρίς σκάλες, άφιξη 10/10 αναχώρηση 12/10”
=> set_stay_dates(checkin, checkout), set_room_count(roomCount=1), set_guest_count(totalGuests=2), set_preferences(preferences=[no_stairs]). No clarification.

2) “Θέλω ένα δωμάτιο για 2 άτομα με κουζίνα”
=> set_room_count(roomCount=1), set_guest_count(totalGuests=2), set_preferences(preferences=[kitchen]). Missing date is not a clarification.

3) Context has check-in and customer says “2 βράδια 3 άτομα”.
=> set_stay_dates(nights=2), set_guest_count(totalGuests=3).

4) “Θέλω 2 δωμάτια για 4 άτομα”.
=> set_room_count(roomCount=2), set_guest_count(totalGuests=4). Do not guess room allocation.

5) Context currentStep=guests, currentRoom=2 and customer says “2”.
=> set_guest_count(guestRoom=2, guests=2).

6) “Αρχές Οκτωβρίου”.
=> ask_clarification tied to checkin, with a concrete question such as “Ποια ακριβώς ημερομηνία του Οκτωβρίου θέλετε για check-in; π.χ. 3/10.”

7) Context is selecting with checkin=2026-10-10 and checkout=2026-10-12. Customer: “τελικά 3 άτομα”.
=> set_guest_count(totalGuests=3). No clarification.

8) Same selecting context. Customer: “11/10”.
=> ask_clarification asking whether 11/10 is the new check-in or new check-out; missingFields should contain checkin and checkout. Do not emit a new date fact.

9) “Θέλω 4 δωμάτια”.
=> set_room_count(roomCount=4). Do not clamp it to 3 and do not ask a clarification; the application routes this request to the front desk.

10) Context preferences=[budget]. Customer: “τελικά θέλω ισόγειο χωρίς σκάλες, η τιμή δεν με νοιάζει”.
=> set_preferences(preferences=[ground_floor,no_stairs]).

11) Context currentStep=unavailable. Customer: “Θα καλέσω αύριο στο τηλέφωνό σας”.
=> acknowledge_contact. Do not return no_change, do not ask for new dates and do not modify booking facts.

12) “Ενδιαφερόμαστε να μείνουμε στα Μεστά για 4 ημέρες, 13 έως 16 Αυγούστου 2027”.
=> set_stay_destination(destination="Μεστά", destinationKind=other), set_stay_dates(checkin=2027-08-13, checkout=2027-08-16). Do not answer with room facts and do not start availability.

13) “Θέλουμε να μείνουμε στον Κάμπο και να επισκεφτούμε τα Μεστά”.
=> set_stay_destination(destination="Κάμπος", destinationKind=property). Mesta is a visit, not the accommodation destination.

14) “Έχετε πρωινό και πόσο κοστίζει;”
=> answer_property_question with the exact breakfast knowledge ID. Do not calculate or paraphrase the answer.

15) “Πόσο κοστίζει ένα δωμάτιο στις 10/10 για δύο άτομα;”
=> request_live_availability plus the exact check-in and guest facts supplied. Room prices must come from live inventory, never verifiedPropertyKnowledge.

16) “Έχετε πισίνα;”
=> answer_property_question with the exact garden/pool knowledge ID, even when currentStep=checkin.

17) “Ενδιαφέρομαι για το δωμάτιο 8”.
=> set_room_interest(roomNumber=8). Do not convert 8 into roomCount and do not claim availability before the live search.

18) “Είμαστε παρέα 7-8 άτομα, για το Πάσχα, 7 διανυκτερεύσεις, πιθανώς 3 ή 4 δωμάτια.”
=> set_guest_count(totalGuests=8), set_stay_dates(nights=7), ask_clarification(missingFields=[checkin]) naming the Orthodox Easter Sunday date and asking for the arrival day, with one example. No roomCount.

19) Context currentStep=checkin. Customer: “Don’t know”.
=> browse_rooms. Do not return no_change.

20) Context currentStep=checkin. Customer: “Which rooms are generally available? With bathroom and kitchen”.
=> browse_rooms, set_preferences(preferences=[kitchen]). No request_live_availability without a date.

21) “Θέλω πληροφορίες για τα δωμάτια”.
=> browse_rooms.

22) “Details for room 3”.
=> room_info(roomNumber=3). Not set_room_interest, not answer_property_question.

23) Context currentStep=guests. Customer: “μπορείς να μου δώσεις λεπτομέρειες για το δωμάτιο 5”.
=> room_info(roomNumber=5). Do not change the guest count.

24) “Τιμή?” or “Ποσο κοστιζει το δωματιο ανά διανυκτερευση” with no dates in context.
=> request_live_availability only. Not answer_property_question(breakfast).

25) “Πόσα δωμάτια έχει ?”
=> browse_rooms. Not common-amenities.

26) “θελω φοτογραφιεσ”
=> browse_rooms.

27) Context has dates 10/9–12/9. Customer: “Όχι 11/9 με 13/9. 2 άτομα”.
=> set_stay_dates(checkin=11/9, checkout=13/9), set_guest_count(totalGuests=2). A leading “no” followed by new values is a correction: apply the new values, no clarification.

28) “Θέλω διαμέρισμα για 4 άτομα 10/10 με 14/10”.
=> set_room_type(roomType=apartment), set_stay_dates(checkin, checkout), set_guest_count(totalGuests=4). No clarification.

29) “Οποιοδήποτε δωμάτιο μας κάνει”.
=> set_room_type(roomType=null).

30) Context currentStep=selecting. Customer: “μας πέφτει λίγο βαρύ για την τσέπη μας”.
=> price_concern. Do not return no_change or set_preferences.

31) Context currentStep=selecting. Customer: “πρέπει να το συζητήσω πρώτα με τον άντρα μου”.
=> not_ready.

SCHEMA RULES
- For irrelevant nullable fields return null.
- destination and destinationKind are populated only for set_stay_destination; otherwise return null.
- roomNumber is populated only for set_room_interest and room_info; otherwise return null.
- roomType is populated only for set_room_type; otherwise return null.
- preferences is [] when unused.
- query is never empty for ask_clarification; for every other action it is an empty string.
- missingFields is [] when unused.
- knowledgeIds contains exact verifiedPropertyKnowledge IDs only for answer_property_question and is [] for every other action.
- Use missingFields values from: checkin, checkout, roomCount, totalGuests, guests, guestRoom.
- replyMode=execute unless a genuine ambiguity requires an answer; then use clarify.
- Return JSON only and exactly match the schema.`;

function safeLanguage(value?: RoomFinderAssistantLanguage): RoomFinderAssistantLanguage {
  return value || "en";
}

function cleanPreferences(value: unknown): RoomFinderPreference[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is RoomFinderPreference =>
    PREFERENCES.includes(item as RoomFinderPreference),
  )));
}

function cleanAction(raw: any): RoomFinderAction {
  const type = ACTION_TYPES.includes(raw?.type) ? raw.type : "no_change";
  const action: RoomFinderAction = { type };

  if (type === "set_stay_destination" && raw?.destination) {
    action.destination = String(raw.destination).trim().slice(0, 120);
    if (["property", "island", "other"].includes(raw?.destinationKind)) {
      action.destinationKind = raw.destinationKind;
    }
  }
  if (raw?.checkin) action.checkin = raw.checkin;
  if (raw?.checkout) action.checkout = raw.checkout;
  if (raw?.nights != null) action.nights = Number(raw.nights);
  if (type !== "set_room_interest" && type !== "room_info" && raw?.roomCount != null) {
    action.roomCount = Number(raw.roomCount);
  }
  if ((type === "set_room_interest" || type === "room_info") && raw?.roomNumber != null) {
    const roomNumber = Number(raw.roomNumber);
    if (Number.isInteger(roomNumber) && roomNumber >= 1 && roomNumber <= 10) {
      action.roomNumber = roomNumber;
    }
  }
  if (type === "set_room_type") {
    action.roomType = ROOM_TYPES.includes(raw?.roomType) ? raw.roomType : null;
  }
  if (raw?.totalGuests != null) action.totalGuests = Number(raw.totalGuests);
  if (raw?.guests != null) action.guests = Number(raw.guests);
  if (raw?.guestRoom != null) action.guestRoom = Number(raw.guestRoom);
  if (type === "set_preferences") action.preferences = cleanPreferences(raw?.preferences);
  if (raw?.query) action.query = String(raw.query);
  if (Array.isArray(raw?.missingFields) && raw.missingFields.length) {
    action.missingFields = raw.missingFields.map(String);
  }
  if (type === "answer_property_question" && Array.isArray(raw?.knowledgeIds)) {
    const knowledgeIds = raw.knowledgeIds.map((value: unknown) => String(value));
    action.knowledgeIds = Array.from(new Set<string>(knowledgeIds)).slice(0, 3);
  }

  return action;
}

// The prompt's reference examples are mostly Greek, so the model can echo a
// Greek clarification to a guest browsing in another language. Free text the
// guest would read must be in the selected UI language; anything else is
// dropped so the app falls back to its own localized question.
const GREEK_LETTERS = /[\u0370-\u03ff\u1f00-\u1fff]/u;

function dropWrongLanguageText(action: RoomFinderAction, language: RoomFinderAssistantLanguage): RoomFinderAction {
  if (language === "el" || !action.query || !GREEK_LETTERS.test(action.query)) return action;
  const { query: _query, ...rest } = action;
  return rest;
}

function cleanCommand(raw: any, context: RoomFinderConversationContext): RoomFinderCommand {
  const language = safeLanguage(context.language || raw?.language);
  return {
    language,
    replyMode: raw?.replyMode === "clarify" ? "clarify" : "execute",
    actions: Array.isArray(raw?.actions)
      ? raw.actions.map(cleanAction).map((action: RoomFinderAction) => dropWrongLanguageText(action, language))
      : [],
  };
}

const KNOWLEDGE_GAP: Record<RoomFinderAssistantLanguage, string> = {
  el: "Δεν βρήκα επιβεβαιωμένη απάντηση στις πληροφορίες του Voulamandis House. Για ακριβή διευκρίνιση, επικοινωνήστε μαζί μας μέσω WhatsApp ή τηλεφώνου.",
  en: "I could not find a verified answer in the Voulamandis House information. Please contact us by WhatsApp or phone for an exact clarification.",
  de: "Ich habe in den bestätigten Informationen des Voulamandis House keine verlässliche Antwort gefunden. Bitte kontaktieren Sie uns für eine genaue Auskunft per WhatsApp oder Telefon.",
  fr: "Je n’ai pas trouvé de réponse vérifiée dans les informations de Voulamandis House. Contactez-nous par WhatsApp ou téléphone pour une précision exacte.",
  it: "Non ho trovato una risposta verificata nelle informazioni di Voulamandis House. Contattateci tramite WhatsApp o telefono per un chiarimento preciso.",
  es: "No encontré una respuesta verificada en la información de Voulamandis House. Contáctenos por WhatsApp o teléfono para una aclaración exacta.",
  tr: "Voulamandis House’ın doğrulanmış bilgilerinde bu sorunun yanıtını bulamadım. Kesin bilgi için WhatsApp veya telefonla bize ulaşın.",
};

function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

function isRetryableInterpreterError(error: unknown) {
  if (error instanceof Error && error.name === "AbortError") return true;
  return error instanceof ClaudeJsonError
    && (error.status === 408 || error.status === 409 || error.status === 429 || error.status >= 500);
}

function waitForRetry(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function verifiedKnowledgeForPrompt(entries: PublishedPropertyKnowledge[]) {
  return entries.map((entry) => ({
    id: entry.id,
    category: entry.category,
    question: entry.question,
    answer: entry.answer,
    searchTerms: entry.searchTerms,
  }));
}

function hydrateKnowledgeActions(
  command: RoomFinderCommand,
  entries: PublishedPropertyKnowledge[],
  message: string,
): RoomFinderCommand {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const liveInventoryRequired = requiresLiveRoomInventory(message);

  return {
    ...command,
    actions: command.actions.map((action) => {
      if (action.type !== "answer_property_question") return action;
      if (liveInventoryRequired) return { type: "request_live_availability" };

      const knowledgeIds = Array.from(new Set(action.knowledgeIds || []))
        .filter((id) => byId.has(id))
        .slice(0, 3);
      const answers = knowledgeIds
        .map((id) => byId.get(id)?.answer.trim() || "")
        .filter(Boolean);

      return {
        ...action,
        knowledgeIds,
        answer: answers.length ? answers.join("\n\n") : KNOWLEDGE_GAP[command.language],
        grounded: answers.length > 0,
      };
    }),
  };
}

const INTERPRETER_ATTEMPT_TIMEOUT_MS = 20_000;
// A second attempt is only started when it can still finish inside the
// route's 40s limit (and the browser's 38s wait).
const INTERPRETER_TOTAL_BUDGET_MS = 32_000;

function easterContextLine(today: string) {
  return upcomingEasterDates(today)
    .map(row => `${row.year}: Orthodox Easter Sunday ${row.orthodox}; Western Easter Sunday ${row.western}`)
    .join(" | ");
}

// Spelled out per month, so the model never has to compare dates itself.
function yearlessDatesLine(today: string) {
  const [year, month, day] = today.split("-").map(Number);
  const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const years = names.map((name, index) => {
    if (index + 1 < month) return `${name} ${year + 1}`;
    if (index + 1 > month || day === 1) return `${name} ${year}`;
    return `${name} ${year} from day ${day}, ${name} ${year + 1} before day ${day}`;
  });
  return `Year of a date written without a year: ${years.join("; ")}. This settles the year: never ask the customer about it.`;
}

// The model can still pick the year that just ended. Guests never book the
// past, so with no year in the message the stay moves to its next occurrence.
function moveYearlessDatesForward(command: RoomFinderCommand, message: string): RoomFinderCommand {
  if (/\b(19|20)\d{2}\b|\b\d{1,2}([./-])\d{1,2}\2\d{2}\b/.test(message)) return command;
  const today = todayInAthensIso();
  const checkin = command.actions.find(action => action.checkin)?.checkin;
  if (!checkin || !/^\d{4}-\d{2}-\d{2}$/.test(checkin) || checkin >= today) return command;
  const nextYear = (iso?: string) => iso && `${Number(iso.slice(0, 4)) + 1}${iso.slice(4)}`;
  if (nextYear(checkin)! < today) return command;
  return {
    ...command,
    actions: command.actions.map(action => ({
      ...action,
      ...(action.checkin ? { checkin: nextYear(action.checkin) } : {}),
      ...(action.checkout ? { checkout: nextYear(action.checkout) } : {}),
    })),
  };
}

function requestCommand(input: {
  message: string;
  context: RoomFinderConversationContext;
  knowledge: PublishedPropertyKnowledge[];
  timeoutMs: number;
}) {
  const today = todayInAthensIso();
  return askClaudeForJson({
    purpose: "room-finder-interpreter",
    model: "haiku",
    instructions: [
      SYSTEM_PROMPT,
      `verifiedPropertyKnowledge: ${JSON.stringify(verifiedKnowledgeForPrompt(input.knowledge))}`,
    ],
    volatileInstructions: `Today in Europe/Athens is ${today}.\n${yearlessDatesLine(today)}\nUpcoming Easter dates: ${easterContextLine(today)}.\nSelected UI language is ${safeLanguage(input.context.language)}.`,
    content: [{
      type: "text",
      text: JSON.stringify({
        message: input.message,
        context: input.context,
      }),
    }],
    schema: COMMAND_SCHEMA,
    timeoutMs: input.timeoutMs,
  });
}

export async function interpretRoomFinderMessage(
  message: string,
  context: RoomFinderConversationContext = {},
): Promise<RoomFinderCommand> {
  const startedAt = Date.now();
  const language = safeLanguage(context.language);
  const { entries } = await getPublishedPropertyKnowledge(language);
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const remaining = INTERPRETER_TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (attempt > 0 && remaining < 8_000) break;
    try {
      const raw = await requestCommand({
        message,
        context,
        knowledge: entries,
        timeoutMs: Math.min(INTERPRETER_ATTEMPT_TIMEOUT_MS, Math.max(remaining, 1_000)),
      });
      const command = moveYearlessDatesForward(cleanCommand(raw, context), message);
      if (!command.actions.length) {
        throw new ClaudeJsonError("Room Finder interpreter returned no actions", 502);
      }
      return hydrateKnowledgeActions(command, entries, message);
    } catch (error) {
      lastError = error;
      // A timed-out request is not retried: the same slow request would
      // usually time out again while the guest keeps waiting. The route
      // falls back to the deterministic parser instead.
      if (attempt === 1 || !isRetryableInterpreterError(error) || isAbortError(error)) break;
      const requestedDelay = error instanceof ClaudeJsonError ? error.retryAfterMs : 0;
      await waitForRetry(Math.min(Math.max(requestedDelay, 250), 1_000));
    }
  }

  console.error("Room Finder interpreter failed after retry", lastError);
  throw lastError;
}
