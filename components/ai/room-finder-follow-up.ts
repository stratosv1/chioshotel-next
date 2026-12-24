import type { RoomFinderLanguage } from "./room-finder-copy";

/**
 * After the options are shown (owner, 2026-12-24), one question at a time:
 * 1. "Shall we go ahead with the request?" yes: which room; no: what is the reason?
 * 2. not decided yet: ask reception to hold the room for a day or two (e-mail form);
 * 3. the price: no negotiation in the chat, the form opens and reception calls;
 * 4. anything else: the guest writes it.
 * The hold is a request. The chat never promises a hold, a price or a discount.
 */

export type FollowUpStage = "proceed" | "choose" | "reason" | "other" | "hold" | "done";
export type FollowUpAnswer = "yes" | "no" | "undecided" | "price" | "other";
/** Why a contact form was opened after the options. */
export type LeadMode = "price" | "hold" | "reason";

type Copy = Record<RoomFinderLanguage, string>;

export const PROCEED_QUESTION: Copy = {
  el: "Να προχωρήσουμε στην υποβολή του αιτήματός σας;",
  en: "Shall we go ahead with your request?",
  de: "Sollen wir mit Ihrer Anfrage fortfahren?",
  fr: "Souhaitez-vous que nous poursuivions avec votre demande ?",
  it: "Procediamo con la vostra richiesta?",
  es: "¿Seguimos adelante con su solicitud?",
  tr: "Talebinizle devam edelim mi?",
};

export const CHOOSE_QUESTION: Copy = {
  el: "Τέλεια! Ποιο δωμάτιο να βάλουμε στο αίτημα;",
  en: "Great! Which room shall we put in the request?",
  de: "Wunderbar! Welches Zimmer sollen wir in die Anfrage aufnehmen?",
  fr: "Parfait ! Quelle chambre souhaitez-vous demander ?",
  it: "Perfetto! Quale camera inseriamo nella richiesta?",
  es: "¡Perfecto! ¿Qué habitación ponemos en la solicitud?",
  tr: "Harika! Talebe hangi odayı ekleyelim?",
};

export const REASON_QUESTION: Copy = {
  el: "Κανένα πρόβλημα! Υπάρχει κάτι που θα θέλατε να διευκρινίσουμε; Πείτε μου τι σας προβληματίζει, για να βοηθήσω.",
  en: "No problem! Is there anything you would like us to clarify? Tell me what is holding you back, so I can help.",
  de: "Kein Problem! Gibt es etwas, das wir klären können? Sagen Sie mir, was Sie noch zögern lässt, damit ich helfen kann.",
  fr: "Aucun problème ! Y a-t-il un point que vous aimeriez éclaircir ? Dites-moi ce qui vous fait hésiter, pour que je puisse vous aider.",
  it: "Nessun problema! C’è qualcosa che vorreste chiarire? Ditemi che cosa vi fa esitare, così posso aiutarvi.",
  es: "¡Sin problema! ¿Hay algo que les gustaría aclarar? Díganme qué les hace dudar, para poder ayudarles.",
  tr: "Sorun değil! Açıklığa kavuşturmamızı istediğiniz bir şey var mı? Sizi düşündüren şeyi yazın, yardımcı olayım.",
};

export const OTHER_QUESTION: Copy = {
  el: "Σας ακούω. Τι θα θέλατε να μάθετε ή τι δεν σας ταιριάζει;",
  en: "I’m listening. What would you like to know, or what doesn’t suit you?",
  de: "Gern. Was möchten Sie wissen oder was passt noch nicht?",
  fr: "Je vous écoute. Que souhaitez-vous savoir, ou qu’est-ce qui ne vous convient pas ?",
  it: "Vi ascolto. Che cosa vorreste sapere, o che cosa non va bene per voi?",
  es: "Les escucho. ¿Qué les gustaría saber o qué no les encaja?",
  tr: "Sizi dinliyorum. Ne öğrenmek istersiniz ya da size uymayan nedir?",
};

export const HOLD_QUESTION: Copy = {
  el: "Φυσικά, πάρτε τον χρόνο σας. Θέλετε να ζητήσουμε από τη reception να σας κρατήσει το δωμάτιο για μία-δύο μέρες, μέχρι να αποφασίσετε;",
  en: "Of course, take your time. Would you like us to ask reception to hold the room for you for a day or two while you decide?",
  de: "Natürlich, lassen Sie sich Zeit. Sollen wir die Rezeption bitten, das Zimmer ein bis zwei Tage für Sie freizuhalten, bis Sie sich entschieden haben?",
  fr: "Bien sûr, prenez votre temps. Souhaitez-vous que nous demandions à la réception de vous garder la chambre un jour ou deux, le temps de vous décider ?",
  it: "Certo, prendetevi il tempo che serve. Volete che chiediamo alla reception di tenervi la camera per uno o due giorni, finché decidete?",
  es: "Por supuesto, tómense su tiempo. ¿Quieren que pidamos a recepción que les guarde la habitación uno o dos días mientras lo deciden?",
  tr: "Elbette, acele etmeyin. Siz karar verene kadar odayı bir iki gün sizin için tutmasını resepsiyondan isteyelim mi?",
};

export const FOLLOW_UP_CLOSED: Copy = {
  el: "Κανένα πρόβλημα! Οι επιλογές σας είναι παραπάνω και είμαι εδώ για ό,τι χρειαστείτε.",
  en: "No problem! Your options are above, and I’m here if you need anything.",
  de: "Kein Problem! Ihre Optionen stehen oben, und ich bin da, wenn Sie etwas brauchen.",
  fr: "Aucun problème ! Vos options sont ci-dessus et je reste à votre disposition.",
  it: "Nessun problema! Le vostre opzioni sono qui sopra e io sono qui per qualsiasi cosa.",
  es: "¡Sin problema! Sus opciones están arriba y aquí estoy para lo que necesiten.",
  tr: "Sorun değil! Seçenekleriniz yukarıda, bir şeye ihtiyacınız olursa buradayım.",
};

export const LEAD_MODE_MESSAGE: Record<LeadMode, Copy> = {
  price: {
    el: "Σας καταλαβαίνω. Συμπληρώστε τη φόρμα και θα σας καλέσει η reception, ώστε να δούμε μαζί τι δυνατότητες υπάρχουν για το αίτημά σας.",
    en: "I understand. Fill in the form and reception will call you, so we can look together at the possibilities for your request.",
    de: "Das verstehe ich. Füllen Sie das Formular aus und die Rezeption ruft Sie an, damit wir gemeinsam schauen, welche Möglichkeiten es für Ihre Anfrage gibt.",
    fr: "Je comprends. Remplissez le formulaire et la réception vous appellera, afin de voir ensemble les possibilités pour votre demande.",
    it: "Vi capisco. Compilate il modulo e la reception vi chiamerà, per vedere insieme quali possibilità ci sono per la vostra richiesta.",
    es: "Les entiendo. Rellenen el formulario y recepción les llamará para ver juntos qué posibilidades hay para su solicitud.",
    tr: "Sizi anlıyorum. Formu doldurun, resepsiyon sizi arasın ve talebiniz için hangi olanaklar olduğuna birlikte bakalım.",
  },
  hold: {
    el: "Ωραία! Συμπληρώστε τη φόρμα και η reception θα σας απαντήσει με email για το αν μπορεί να κρατήσει το δωμάτιο.",
    en: "Great! Fill in the form and reception will email you to confirm whether the room can be held.",
    de: "Sehr gut! Füllen Sie das Formular aus und die Rezeption teilt Ihnen per E-Mail mit, ob das Zimmer freigehalten werden kann.",
    fr: "Très bien ! Remplissez le formulaire et la réception vous répondra par e-mail pour vous dire si la chambre peut être gardée.",
    it: "Bene! Compilate il modulo e la reception vi risponderà via email per dirvi se la camera può essere tenuta.",
    es: "¡Muy bien! Rellenen el formulario y recepción les responderá por email si puede guardarles la habitación.",
    tr: "Güzel! Formu doldurun, resepsiyon odanın tutulup tutulamayacağını size e-posta ile bildirsin.",
  },
  reason: {
    el: "Σας ευχαριστώ που μου το είπατε. Αφήστε μας τα στοιχεία σας και θα σας απαντήσει προσωπικά η reception.",
    en: "Thank you for telling me. Leave us your details and reception will reply to you personally.",
    de: "Danke, dass Sie mir das sagen. Hinterlassen Sie uns Ihre Daten und die Rezeption antwortet Ihnen persönlich.",
    fr: "Merci de me l’avoir dit. Laissez-nous vos coordonnées et la réception vous répondra personnellement.",
    it: "Grazie per avermelo detto. Lasciateci i vostri dati e la reception vi risponderà personalmente.",
    es: "Gracias por decírmelo. Déjennos sus datos y recepción les responderá personalmente.",
    tr: "Bunu söylediğiniz için teşekkürler. Bilgilerinizi bırakın, resepsiyon size kişisel olarak yanıt versin.",
  },
};

/** "I'll think about it" before there are options to hold. */
export const NOT_READY_REPLY: Copy = {
  el: "Φυσικά, πάρτε τον χρόνο σας. Είμαι εδώ όποτε θέλετε να συνεχίσουμε.",
  en: "Of course, take your time. I’m here whenever you would like to continue.",
  de: "Natürlich, lassen Sie sich Zeit. Ich bin da, wenn Sie weitermachen möchten.",
  fr: "Bien sûr, prenez votre temps. Je suis là quand vous voudrez continuer.",
  it: "Certo, prendetevi il tempo che serve. Sono qui quando volete continuare.",
  es: "Por supuesto, tómense su tiempo. Aquí estoy cuando quieran continuar.",
  tr: "Elbette, acele etmeyin. Devam etmek istediğinizde buradayım.",
};

/** What the form asks for: a phone for the price call, an e-mail for the hold. */
export const LEAD_MODE_FORM: Record<"price" | "hold", Record<RoomFinderLanguage, { title: string; help: string; note: string }>> = {
  price: {
    el: { title: "Να σας καλέσουμε", help: "Χρειαζόμαστε το όνομα και το τηλέφωνό σας.", note: "Ποια ώρα σας βολεύει; (προαιρετικό)" },
    en: { title: "We’ll call you", help: "We need your name and phone number.", note: "What time suits you? (optional)" },
    de: { title: "Wir rufen Sie an", help: "Wir brauchen Ihren Namen und Ihre Telefonnummer.", note: "Welche Uhrzeit passt Ihnen? (optional)" },
    fr: { title: "Nous vous appelons", help: "Il nous faut votre nom et votre numéro de téléphone.", note: "À quelle heure vous joindre ? (facultatif)" },
    it: { title: "Vi chiamiamo noi", help: "Ci servono il vostro nome e il numero di telefono.", note: "A che ora preferite? (facoltativo)" },
    es: { title: "Les llamamos", help: "Necesitamos su nombre y su teléfono.", note: "¿A qué hora les viene bien? (opcional)" },
    tr: { title: "Sizi arayalım", help: "Adınıza ve telefon numaranıza ihtiyacımız var.", note: "Hangi saat uygun? (isteğe bağlı)" },
  },
  hold: {
    el: { title: "Δέσμευση για μία-δύο μέρες", help: "Χρειαζόμαστε το όνομα και το email σας.", note: "Ποιο δωμάτιο σας ενδιαφέρει;" },
    en: { title: "Hold for a day or two", help: "We need your name and email.", note: "Which room are you interested in?" },
    de: { title: "Ein bis zwei Tage freihalten", help: "Wir brauchen Ihren Namen und Ihre E-Mail-Adresse.", note: "Welches Zimmer interessiert Sie?" },
    fr: { title: "Garder la chambre un jour ou deux", help: "Il nous faut votre nom et votre e-mail.", note: "Quelle chambre vous intéresse ?" },
    it: { title: "Tenere la camera uno o due giorni", help: "Ci servono il vostro nome e la vostra email.", note: "Quale camera vi interessa?" },
    es: { title: "Guardar la habitación uno o dos días", help: "Necesitamos su nombre y su email.", note: "¿Qué habitación les interesa?" },
    tr: { title: "Odayı bir iki gün tutma", help: "Adınıza ve e-posta adresinize ihtiyacımız var.", note: "Hangi odayla ilgileniyorsunuz?" },
  },
};

/** For the reception e-mail, always in Greek. */
export const LEAD_MODE_STAFF: Record<LeadMode, { subject: string; reason: string }> = {
  price: { subject: "Θέμα τιμής, περιμένει τηλεφώνημα", reason: "ΘΕΜΑ ΤΙΜΗΣ. Ο επισκέπτης βρίσκει την τιμή υψηλή και του είπαμε ότι θα τον καλέσει η reception. Δεν του υποσχεθήκαμε έκπτωση." },
  hold: { subject: "Ζητά δέσμευση για 1-2 ημέρες", reason: "ΔΕΣΜΕΥΣΗ 1-2 ΗΜΕΡΩΝ. Ο επισκέπτης δεν έχει αποφασίσει και ζητά να του κρατηθεί το δωμάτιο. Δεν έχει δεσμευτεί τίποτα αυτόματα, περιμένει απάντηση με email." },
  reason: { subject: "Δεν προχώρησε στο αίτημα", reason: "Ο επισκέπτης είδε τις επιλογές και δεν προχώρησε. Τον λόγο τον γράφει στα μηνύματά του παρακάτω." },
};

type Labels = Record<RoomFinderLanguage, Record<FollowUpAnswer, string>>;

export const FOLLOW_UP_LABELS: Labels = {
  el: { yes: "Ναι", no: "Όχι", undecided: "Δεν έχω αποφασίσει ακόμα", price: "Η τιμή", other: "Κάτι άλλο" },
  en: { yes: "Yes", no: "No", undecided: "I haven’t decided yet", price: "The price", other: "Something else" },
  de: { yes: "Ja", no: "Nein", undecided: "Ich habe mich noch nicht entschieden", price: "Der Preis", other: "Etwas anderes" },
  fr: { yes: "Oui", no: "Non", undecided: "Je n’ai pas encore décidé", price: "Le prix", other: "Autre chose" },
  it: { yes: "Sì", no: "No", undecided: "Non ho ancora deciso", price: "Il prezzo", other: "Altro" },
  es: { yes: "Sí", no: "No", undecided: "Aún no lo he decidido", price: "El precio", other: "Otra cosa" },
  tr: { yes: "Evet", no: "Hayır", undecided: "Henüz karar vermedim", price: "Fiyat", other: "Başka bir şey" },
};

export const FOLLOW_UP_ANSWERS: Partial<Record<FollowUpStage, FollowUpAnswer[]>> = {
  proceed: ["yes", "no"],
  reason: ["undecided", "price", "other"],
  hold: ["yes", "no"],
};

const TOO_EXPENSIVE = /ακριβ(?:[όάέοα]|ή(?!ς)|η(?!σ|ς)|ούτσικ|ουτσικ)|τσουχτερ|πολλ[άα]\s+(?:λεφτ|χρ[ήη]ματ)|(?:εκτός|εκτος|πάνω\s+από|πανω\s+απο)\s+(?:\S+\s+)?(?:budget|μπάτζετ|προϋπολογισμ)|\b(?:too|very|quite|bit|so|rather)\s+(?:expensive|pricey|much\s+money)|\b(?:is|it[’']?s|they[’']?re|are|looks?|seems?)\s+(?:expensive|pricey)|(?:over|above|out\s+of|beyond)\s+(?:my|our|the)\s+(?:budget|price)|can[’']?t\s+afford|\bteuer\b|(?:über|sprengt)\s+(?:\S+\s+)?budget|\btrop\s+ch(?:er|ère)|\b(?:c[’']est|un\s+peu|assez)\s+cher|(?:hors|dépasse)\s+(?:\S+\s+)?budget|\b(?:troppo|molto|un\s+po[’']?)\s+car[oaie]\b|(?<!\p{L})è\s+caro\b|fuori\s+budget|\b(?:muy|demasiado|un\s+poco|es)\s+car[oa]s?\b|fuera\s+de\s+(?:\S+\s+)?presupuesto|pahalı|bütçe(?:mi|mizi)\s+aş/iu;
const NOT_EXPENSIVE = /(?:δεν|not|n[’']t|nicht|pas|non|no|değil)\s+(?:\S+\s+){0,2}(?:ακριβ|expensive|pricey|teuer|cher|car[oa]\b)|pahalı\s+değil/iu;
const OTHER_TOPIC = /πρωιν|breakfast|frühstück|petit[-\s]déj|colazione|desayuno|kahvaltı|ταξ[ίι]|\btaxi\b|εστιατ[όο]ρι|restaurant|αυτοκ[ίι]νητ|\bcar\s+(?:hire|rental)/iu;

/** "It is too expensive", typed: about the stay, not about breakfast or a taxi. */
export function saysTooExpensive(message: string) {
  return message.length <= 240
    && TOO_EXPENSIVE.test(message)
    && !NOT_EXPENSIVE.test(message)
    && !OTHER_TOPIC.test(message);
}

const UNDECIDED = /(?:θα|να)\s+το\s+(?:ξανα)?(?:σκεφτ|σκεφθ|συζητ)|θα\s+το\s+δο[υύ]με|(?:δεν|δε)\s+(?:είμ\S+\s+έτοιμ|ειμ\S+\s+ετοιμ|έχ\S+\s+αποφασ[ίι]σ|εχ\S+\s+αποφασισ)|(?:think\s+(?:about\s+it|it\s+over)|(?:not|n[’']t)\s+(?:ready|decided)|need\s+(?:some\s+)?time\s+to\s+(?:think|decide))|überlegen\b|überlege\s+(?:es\s+)?mir|noch\s+nicht\s+(?:entschieden|bereit|sicher)|(?:vais|allons|dois|devons)\s+(?:y\s+)?réfléchir|pas\s+encore\s+(?:décidé|prêt)|(?:ci|devo|dobbiamo)\s+(?:penso|pensiamo|pensarci|pensare)|non\s+(?:ho|abbiamo)\s+(?:ancora\s+)?deciso|(?:lo|tengo\s+que|tenemos\s+que)\s+(?:pienso|pensamos|pensaré|pensar(?:lo|emos)?)|(?:no|aún\s+no)\s+(?:lo\s+)?(?:he|hemos)\s+decidido|düşün(?:eyim|elim|meliyi|mem|meye)|karar\s+vermedi/iu;

/** "I'll think about it", typed. */
export function saysUndecided(message: string) {
  return message.length <= 160 && UNDECIDED.test(message);
}
