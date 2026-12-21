import { LRN_GLOSSARY_TESTS } from "./lrn-glossary-tests";

// LRN B2 exercises transcribed from the book "The Key to LRN B2" (Super Course), for /sideris/agglika/lrn.
// Add a new test as another entry in LRN_MC_TESTS. Each option carries its own explanation, so a
// wrong choice can be explained, not only marked.

export type McOption = { text: string; why: string; meaning?: string };
export type McQuestion = { id: string; prompt: string; options: McOption[]; answer: number; rule: string };
export type McTest = { slug: string; title: string; topic: string; source: string; questions: McQuestion[] };

type RawQ = [prompt: string, options: [string, string][], answer: number, rule: string];

function test(slug: string, title: string, topic: string, source: string, raw: RawQ[], gloss: Record<string, string> = {}): McTest {
  return {
    slug,
    title,
    topic,
    source,
    questions: raw.map(([prompt, options, answer, rule], i) => ({
      id: `${slug}-${i + 1}`,
      prompt,
      options: options.map(([text, why]) => ({ text, why, meaning: gloss[text] })),
      answer,
      rule,
    })),
  };
}

const MICHIGAN_GLOSS: Record<string, string> = {
    "expect": "περιμένω (από κάποιον)",
    "hope": "ελπίζω",
    "wait": "περιμένω (χρονικά)",
    "look forward": "ανυπομονώ",
    "how": "πώς",
    "like": "σαν, όπως",
    "as": "καθώς, όπως",
    "that": "ότι, που",
    "inferring": "συμπεραίνω",
    "deserving": "αξίζω",
    "implying": "υπονοώ",
    "requiring": "απαιτώ",
    "mature": "ώριμος",
    "premature": "πρόωρος",
    "partial": "μερικός",
    "demanding": "απαιτητικός",
    "requires": "απαιτεί, χρειάζεται",
    "deserves": "αξίζει",
    "proposes": "προτείνει",
    "infers": "συμπεραίνει",
    "motivated": "με κίνητρο (για άνθρωπο)",
    "motivating": "που δίνει κίνητρο",
    "propose": "προτείνω",
    "imply": "υπονοώ",
    "deserve": "αξίζω",
    "infer": "συμπεραίνω",
    "require": "απαιτώ",
    "required": "απαίτησε",
    "deserved": "άξιζε",
    "proposed": "πρότεινε",
    "claimed": "ισχυρίστηκε",
    "partially": "μερικώς, εν μέρει",
    "completely": "εντελώς",
    "currently": "αυτή τη στιγμή, προς το παρόν",
    "prematurely": "πρόωρα",
    "recently": "πρόσφατα",
    "in fact": "στην πραγματικότητα",
    "In fact": "στην πραγματικότητα",
    "consequence": "συνέπεια",
    "proposal": "πρόταση (ιδέα)",
    "sentence": "πρόταση (γραμματική), ποινή",
    "claim": "ισχυρίζομαι · ισχυρισμός",
    "expected": "αναμενόταν",
    "sentenced": "καταδικάστηκε",
    "consequences": "συνέπειες",
    "sentences": "προτάσεις, ποινές",
    "claims": "ισχυρισμοί",
    "proposals": "προτάσεις (ιδέες)",
    "aging": "γήρανση",
    "sack": "σάκος (hit the sack = πάω για ύπνο)",
    "bed": "κρεβάτι",
    "bag": "τσάντα",
    "pillow": "μαξιλάρι",
    "light bulb": "λάμπα",
    "Moreover": "επιπλέον",
    "What's more": "επιπλέον",
    "Additionally": "επιπρόσθετα",
};

export const LRN_MC_TESTS: McTest[] = [
  test("michigan-1-21", "Λέξεις Michigan · 1–21", "Λεξιλόγιο από το τετράδιο", "Οι 21 λέξεις της ενότητας «Λέξεις Michigan»", [
    [
      "My parents ___ me to be home by ten o'clock.",
      [
        ["expect", "expect someone to do something = περιμένω από κάποιον να κάνει κάτι."],
        ["hope", "Το hope δεν παίρνει αντικείμενο + to: λέμε I hope (that) you…, όχι hope me to."],
        ["wait", "Το wait θέλει for: wait for someone to do something = περιμένω (χρονικά) να κάνει κάτι."],
        ["look forward", "look forward to + -ing = ανυπομονώ, δεν ταιριάζει εδώ."],
      ],
      0,
      "expect + αντικείμενο + to + ρήμα.",
    ],
    [
      "I can't imagine what it's ___ to live on a desert island.",
      [
        ["how", "Το how δεν μπαίνει μετά το what it's. Θα λέγαμε how it is to…, όχι what it's how."],
        ["like", "what it's like to… = πώς είναι να…"],
        ["as", "Το as δεν κάνει αυτή τη δουλειά μετά το what it's."],
        ["that", "Το that δεν δίνει νόημα εδώ."],
      ],
      1,
      "I can't imagine what it's like to… = Δεν μπορώ να φανταστώ πώς είναι να…",
    ],
    [
      "Are you ___ that I copied my homework from Nick?",
      [
        ["inferring", "infer = συμπεραίνω: το κάνει αυτός που ακούει. Αυτός που μιλάει υπονοεί (imply)."],
        ["deserving", "deserve = αξίζω, δεν παίρνει that-πρόταση με αυτό το νόημα."],
        ["implying", "imply = υπονοώ: λέω κάτι χωρίς να το πω καθαρά."],
        ["requiring", "require = απαιτώ, δεν ταιριάζει."],
      ],
      2,
      "imply (υπονοώ, αυτός που μιλάει) ≠ infer (συμπεραίνω, αυτός που ακούει).",
    ],
    [
      "Nursing is a very ___ job: you work long hours and need a lot of energy.",
      [
        ["mature", "mature = ώριμος, δεν περιγράφει δουλειά."],
        ["premature", "premature = πρόωρος, δεν ταιριάζει."],
        ["partial", "partial = μερικός, δεν βγάζει νόημα."],
        ["demanding", "demanding = απαιτητικός: θέλει πολύ κόπο και ενέργεια."],
      ],
      3,
      "a demanding job / teacher = απαιτητική δουλειά / καθηγητής.",
    ],
    [
      "This job ___ a good level of English and some computer skills.",
      [
        ["requires", "require = απαιτώ, χρειάζομαι (πιο επίσημο από το need)."],
        ["deserves", "deserve = αξίζω: η δουλειά δεν «αξίζει» αγγλικά."],
        ["proposes", "propose = προτείνω, δεν ταιριάζει."],
        ["infers", "infer = συμπεραίνω, δεν ταιριάζει."],
      ],
      0,
      "require something = χρειάζεται / απαιτεί κάτι.",
    ],
    [
      "The coach's speech was so ___ that we all wanted to train harder.",
      [
        ["motivated", "Το -ed περιγράφει πώς νιώθει ένας άνθρωπος (I felt motivated). Η ομιλία δεν νιώθει."],
        ["motivating", "Το -ing περιγράφει αυτό που προκαλεί το συναίσθημα: η ομιλία μάς έδωσε κίνητρο."],
        ["demanding", "demanding = απαιτητικός: δεν εξηγεί γιατί θέλαμε να προπονηθούμε περισσότερο."],
        ["mature", "mature = ώριμος, δεν ταιριάζει."],
      ],
      1,
      "-ing = αυτό που προκαλεί (motivating speech), -ed = πώς νιώθω (I'm motivated).",
    ],
    [
      "You worked really hard this term, so you ___ a good mark.",
      [
        ["propose", "propose = προτείνω, δεν ταιριάζει."],
        ["imply", "imply = υπονοώ, δεν ταιριάζει."],
        ["deserve", "deserve = αξίζω: δούλεψες σκληρά, άρα σου αξίζει."],
        ["infer", "infer = συμπεραίνω, δεν ταιριάζει."],
      ],
      2,
      "deserve something / deserve to do something = αξίζω κάτι.",
    ],
    [
      "The man ___ that he had never seen the stolen bike before.",
      [
        ["required", "require = απαιτώ, δεν ταιριάζει."],
        ["deserved", "deserve = αξίζω, δεν ταιριάζει."],
        ["proposed", "propose = προτείνω: δεν «προτείνεις» ότι δεν είδες κάτι."],
        ["claimed", "claim = ισχυρίζομαι: λέει ότι κάτι ισχύει, χωρίς απόδειξη."],
      ],
      3,
      "claim that… = ισχυρίζομαι ότι…",
    ],
    [
      "The bridge was only ___ destroyed, so cars can still use one side of it.",
      [
        ["partially", "partially = μερικώς, εν μέρει: γι' αυτό η μία πλευρά δουλεύει ακόμα."],
        ["completely", "Αν είχε καταστραφεί completely (εντελώς), δεν θα περνούσαν αυτοκίνητα."],
        ["currently", "currently = αυτή τη στιγμή, δεν ταιριάζει με το only."],
        ["prematurely", "prematurely = πρόωρα, δεν βγάζει νόημα."],
      ],
      0,
      "partially = partly = εν μέρει, ≠ completely.",
    ],
    [
      "She is ___ working on a new project, but she will be free next month.",
      [
        ["recently", "recently = πρόσφατα: πάει με Present Perfect ή Past Simple, όχι με κάτι που γίνεται τώρα."],
        ["currently", "currently = αυτή τη στιγμή, προς το παρόν: ταιριάζει με το is working."],
        ["partially", "partially = εν μέρει, δεν ταιριάζει."],
        ["in fact", "Το in fact δεν μπαίνει ανάμεσα στο is και στο working."],
      ],
      1,
      "currently = τώρα, προς το παρόν · recently = πρόσφατα.",
    ],
    [
      "Every ___ in your essay must start with a capital letter.",
      [
        ["consequence", "consequence = συνέπεια, δεν ταιριάζει."],
        ["proposal", "proposal = πρόταση με την έννοια «ιδέα που προτείνω», όχι γραμματική πρόταση."],
        ["sentence", "sentence = πρόταση (γραμματική)."],
        ["claim", "claim = ισχυρισμός, δεν ταιριάζει."],
      ],
      2,
      "sentence = γραμματική πρόταση · proposal = πρόταση (ιδέα).",
    ],
    [
      "In the past, people could be ___ to death for stealing a horse.",
      [
        ["claimed", "claim = ισχυρίζομαι, δεν ταιριάζει."],
        ["required", "require = απαιτώ, δεν ταιριάζει."],
        ["expected", "be expected to = αναμένεται να, δεν ταιριάζει με το to death."],
        ["sentenced", "sentence someone to death = καταδικάζω κάποιον σε θάνατο."],
      ],
      3,
      "sentence someone to + ποινή (to death, to ten years in prison).",
    ],
    [
      "If you don't study for the exam, you will have to face the ___.",
      [
        ["consequences", "face the consequences = αντιμετωπίζω τις συνέπειες."],
        ["sentences", "sentences = προτάσεις ή ποινές: δεν λέμε face the sentences."],
        ["claims", "claims = ισχυρισμοί, δεν ταιριάζει."],
        ["proposals", "proposals = προτάσεις (ιδέες), δεν ταιριάζει."],
      ],
      0,
      "face the consequences = αντιμετωπίζω τις συνέπειες.",
    ],
    [
      "The baby was born six weeks early, so it was ___.",
      [
        ["mature", "mature = ώριμος: το αντίθετο από αυτό που θέλουμε."],
        ["premature", "premature = πρόωρος: γεννήθηκε πριν την ώρα του."],
        ["demanding", "demanding = απαιτητικός, δεν ταιριάζει."],
        ["aging", "aging = γήρανση, δεν ταιριάζει."],
      ],
      1,
      "premature = πρόωρος · a premature baby = πρόωρο μωρό.",
    ],
    [
      "Anna is only fourteen, but she is very ___ for her age.",
      [
        ["premature", "premature = πρόωρος, δεν λέγεται για τον χαρακτήρα."],
        ["partial", "partial = μερικός, δεν ταιριάζει."],
        ["mature", "mature for her age = ώριμη για την ηλικία της."],
        ["demanding", "demanding for her age δεν βγάζει νόημα."],
      ],
      2,
      "mature = ώριμος ≠ immature = ανώριμος.",
    ],
    [
      "Too much sun can speed up the ___ of your skin.",
      [
        ["consequence", "consequence = συνέπεια: «η συνέπεια του δέρματος» δεν βγάζει νόημα."],
        ["sentence", "sentence = πρόταση, δεν ταιριάζει."],
        ["claim", "claim = ισχυρισμός, δεν ταιριάζει."],
        ["aging", "aging (βρετανικά ageing) = γήρανση."],
      ],
      3,
      "aging of the skin = γήρανση του δέρματος.",
    ],
    [
      "I'm exhausted. I think I'll hit the ___.",
      [
        ["sack", "hit the sack = πάω για ύπνο (ανεπίσημο)."],
        ["bed", "Λέμε go to bed, όχι hit the bed."],
        ["bag", "Η φράση είναι hit the sack, όχι bag."],
        ["pillow", "Η φράση είναι hit the sack, όχι pillow."],
      ],
      0,
      "hit the sack = go to bed = πάω για ύπνο.",
    ],
    [
      "What can you ___ from the last paragraph of the text?",
      [
        ["imply", "imply = υπονοώ: το κάνει ο συγγραφέας, όχι ο αναγνώστης."],
        ["infer", "infer from = συμπεραίνω από: ο αναγνώστης βγάζει συμπέρασμα."],
        ["propose", "propose = προτείνω, δεν ταιριάζει με το from."],
        ["require", "require = απαιτώ, δεν ταιριάζει."],
      ],
      1,
      "infer something from something = συμπεραίνω κάτι από κάτι (= conclude).",
    ],
    [
      "The kitchen light isn't working. Can you change the ___?",
      [
        ["sentence", "sentence = πρόταση, δεν ταιριάζει."],
        ["sack", "sack = σάκος, δεν ταιριάζει."],
        ["light bulb", "light bulb = λάμπα: αυτή αλλάζουμε όταν το φως δεν ανάβει."],
        ["consequence", "consequence = συνέπεια, δεν ταιριάζει."],
      ],
      2,
      "change a light bulb = αλλάζω λάμπα.",
    ],
    [
      "I thought the test would be difficult. ___, it was quite easy.",
      [
        ["Moreover", "moreover = επιπλέον: προσθέτει κάτι προς την ίδια κατεύθυνση, όχι κάτι αντίθετο."],
        ["What's more", "what's more = επιπλέον: προσθέτει, δεν διορθώνει."],
        ["Additionally", "additionally = επιπρόσθετα: προσθέτει, δεν διορθώνει."],
        ["In fact", "in fact = στην πραγματικότητα: διορθώνει αυτό που πίστευα."],
      ],
      3,
      "in fact = στην πραγματικότητα · moreover / what's more / additionally = επιπλέον.",
    ],
    [
      "I ___ that we meet at the library after school.",
      [
        ["propose", "propose that… = προτείνω να… (= suggest)."],
        ["claim", "claim that = ισχυρίζομαι ότι: δεν το λέμε για σχέδιο που προτείνουμε."],
        ["imply", "imply = υπονοώ, δεν ταιριάζει."],
        ["deserve", "deserve = αξίζω, δεν ταιριάζει."],
      ],
      0,
      "propose that… / propose + -ing = προτείνω.",
    ],
  ], MICHIGAN_GLOSS),
  test("module-1-tenses", "Module 1 · Tenses", "Χρόνοι (Tenses)", "The Key to LRN B2, Module 1, άσκηση 1, σελ. 5", [
    [
      "My cousin ___ to Spain tomorrow.",
      [
        ["flies", "Ο Present Simple για μέλλον μπαίνει μόνο σε δρομολόγια και προγράμματα (The plane leaves at 6), όχι στα σχέδια ενός ανθρώπου."],
        ["going to fly", "Λείπει το ρήμα be: θα έπρεπε να είναι is going to fly."],
        ["is flying", "Κανονισμένο σχέδιο με συγκεκριμένο χρόνο (tomorrow) → Present Continuous."],
      ],
      2,
      "Present Continuous για κάτι που έχουμε ήδη κανονίσει (εισιτήρια, ραντεβού).",
    ],
    [
      "We'll have dinner as soon as your sister ___ home.",
      [
        ["is coming", "Το «φτάνει σπίτι» είναι στιγμιαία πράξη, δεν είναι σε εξέλιξη. Μετά το as soon as θέλουμε απλό Present Simple."],
        ["comes", "Μετά από as soon as / when / before / after / until, για μέλλον, βάζουμε Present Simple."],
        ["will come", "Ποτέ will μετά από χρονικό σύνδεσμο (as soon as, when, until…), ακόμα κι αν μιλάμε για μέλλον."],
      ],
      1,
      "Χρονικοί σύνδεσμοι + Present Simple, ποτέ will.",
    ],
    [
      "My family has been living in Paris ___.",
      [
        ["for two years", "for + διάρκεια (for two years, for a week)."],
        ["since two years", "Το since θέλει σημείο στον χρόνο (since 2023, since last May), όχι διάρκεια."],
        ["two years ago", "Το ago πάει με Past Simple (We moved two years ago), όχι με Present Perfect."],
      ],
      0,
      "for + διάρκεια, since + σημείο στον χρόνο, ago + Past Simple.",
    ],
    [
      "By the time Jenny finished her homework, I ___ lunch.",
      [
        ["have made", "Ο Present Perfect συνδέει με το τώρα. Εδώ όλα έγιναν στο παρελθόν."],
        ["was making", "Θα σήμαινε ότι ακόμα έφτιαχνα. Το by the time δείχνει ότι είχα ήδη τελειώσει."],
        ["had made", "Ολοκληρώθηκε πριν από άλλη πράξη στο παρελθόν (finished) → Past Perfect."],
      ],
      2,
      "By the time + Past Simple → Past Perfect στην άλλη πρόταση.",
    ],
    [
      "When ___, turn the lights off.",
      [
        ["you leave", "Μετά το when, για μέλλον, βάζουμε Present Simple."],
        ["you will leave", "Ποτέ will μετά το when όταν μιλάμε για μέλλον."],
        ["will you leave", "Αυτή είναι σειρά ερώτησης. Η πρόταση δεν είναι ερώτηση."],
      ],
      0,
      "When + Present Simple για το μέλλον.",
    ],
    [
      "I've never lived in a foreign country before, but I ___ the lifestyle soon.",
      [
        ["used to", "used to + ρήμα = συνήθεια του παρελθόντος (I used to play…). Δεν ταιριάζει με το soon."],
        ["will get used to", "get used to = συνηθίζω σιγά σιγά. Το soon δείχνει μέλλον → will get used to."],
        ["am used to", "be used to = είμαι ήδη συνηθισμένος. Όμως δεν έχει ζήσει ποτέ στο εξωτερικό."],
      ],
      1,
      "used to (παλιά συνήθεια) · be used to (είμαι συνηθισμένος) · get used to (συνηθίζω).",
    ],
    [
      "- It's cold outside! - Oh! I ___ a coat, then.",
      [
        ["will take", "Αποφασίζει εκείνη τη στιγμή (Oh! … then) → will."],
        ["am taking", "Ο Present Continuous είναι για σχέδιο κανονισμένο από πριν. Εδώ η απόφαση παίρνεται τώρα."],
        ["have taken", "Θα σήμαινε ότι το έχει ήδη πάρει."],
      ],
      0,
      "will για αυθόρμητη απόφαση τη στιγμή που μιλάμε.",
    ],
    [
      "When I saw Jerry, he ___ at someone.",
      [
        ["has shouted", "Ο Present Perfect δεν μπαίνει με συγκεκριμένη στιγμή στο παρελθόν (when I saw)."],
        ["shouted", "Θα σήμαινε ότι πρώτα τον είδα και μετά φώναξε, το ένα μετά το άλλο."],
        ["was shouting", "Φώναζε ήδη τη στιγμή που τον είδα → πράξη σε εξέλιξη → Past Continuous."],
      ],
      2,
      "Past Continuous για πράξη σε εξέλιξη όταν συνέβη κάτι άλλο.",
    ],
    [
      "We ___ of going for a run later today. Do you want to join us?",
      [
        ["are thinking", "think of/about = σκέφτομαι να κάνω κάτι, σχεδιάζω. Είναι ενέργεια, άρα παίρνει Continuous."],
        ["think", "Σε Simple το think σημαίνει «πιστεύω» (γνώμη), όχι «σχεδιάζω»."],
        ["will be thinking", "Θα σήμαινε σε εξέλιξη στο μέλλον, αλλά το σκέφτονται τώρα."],
      ],
      0,
      "I think = πιστεύω · I'm thinking of = σκέφτομαι να…",
    ],
    [
      "I ___ here for five years by September.",
      [
        ["am going to work", "Δείχνει σχέδιο, όχι διάρκεια μέχρι ένα σημείο στο μέλλον."],
        ["will work", "Απλό μέλλον. Δεν δείχνει διάρκεια (for five years) μέχρι το by September."],
        ["will have been working", "by + μελλοντικό σημείο + διάρκεια → Future Perfect Continuous."],
      ],
      2,
      "by + μέλλον + for… → will have been + -ing.",
    ],
    [
      "What ___ at six o'clock next Saturday?",
      [
        ["will they be doing", "Σε εξέλιξη σε συγκεκριμένη ώρα στο μέλλον → Future Continuous."],
        ["will they have been doing", "Θέλει διάρκεια μέχρι ένα σημείο (by…, for…). Εδώ δεν υπάρχει."],
        ["have they been doing", "Ο Present Perfect Continuous πάει από το παρελθόν μέχρι τώρα, όχι στο next Saturday."],
      ],
      0,
      "Future Continuous: τι θα κάνω εκείνη ακριβώς την ώρα.",
    ],
    [
      "- Where's dad? - He's just ___ the supermarket.",
      [
        ["been in", "been in = έχω βρεθεί μέσα σε κάπου (I've been in this room before). Δεν δείχνει πού πήγε."],
        ["been to", "been to = πήγε και γύρισε. Όμως τον ψάχνουμε, άρα δεν έχει γυρίσει."],
        ["gone to", "gone to = πήγε και είναι ακόμα εκεί."],
      ],
      2,
      "gone to = έφυγε και είναι εκεί · been to = πήγε και γύρισε.",
    ],
    [
      "It's the first time I ___ a science-fiction film.",
      [
        ["ever see", "Λάθος τύπος: μετά το It's the first time θέλουμε Present Perfect."],
        ["had ever seen", "Ο Past Perfect μπαίνει μόνο με It was the first time (στο παρελθόν)."],
        ["have ever seen", "It's the first time + Present Perfect."],
      ],
      2,
      "It's the first/second time + Present Perfect · It was the first time + Past Perfect.",
    ],
    [
      "The weather report said that it ___ hard tonight.",
      [
        ["is going to rain", "Πρόβλεψη με βάση ενδείξεις (το δελτίο καιρού) → going to. Το tonight δεν έχει έρθει ακόμα, γι' αυτό μένει is."],
        ["will have been raining", "Θα έδειχνε διάρκεια μέχρι ένα σημείο στο μέλλον, κάτι που εδώ δεν υπάρχει."],
        ["rains", "Ο Present Simple για μέλλον μπαίνει μόνο σε προγράμματα, όχι σε πρόβλεψη του καιρού."],
      ],
      0,
      "going to για πρόβλεψη που στηρίζεται σε στοιχεία.",
    ],
    [
      "Mia tidied her bedroom after her friends ___.",
      [
        ["would leave", "Το would εδώ θα έδειχνε μέλλον μέσα στο παρελθόν ή συνήθεια. Δεν ταιριάζει."],
        ["were leaving", "Θα σήμαινε ότι έφευγαν εκείνη τη στιγμή. Το after θέλει πράξη που έχει τελειώσει."],
        ["had left", "Πρώτα έφυγαν οι φίλοι, μετά συγύρισε → η πρώτη πράξη σε Past Perfect."],
      ],
      2,
      "Η πράξη που έγινε πρώτη στο παρελθόν → Past Perfect.",
    ],
    [
      "Little Andrew ___ karate lessons since last year.",
      [
        ["is taking", "Ο Present Continuous δεν μπαίνει με since."],
        ["has been taking", "since + από τότε μέχρι τώρα, συνεχίζεται → Present Perfect Continuous."],
        ["takes", "Ο Present Simple δεν μπαίνει με since."],
      ],
      1,
      "since / for + μέχρι τώρα → Present Perfect (Continuous).",
    ],
    [
      "We ___ smartphones when we were young.",
      [
        ["weren't having", "Το have με τη σημασία «έχω, κατέχω» δεν μπαίνει σε Continuous."],
        ["didn't use to have", "Κατάσταση στο παρελθόν που άλλαξε → used to. Στην άρνηση: didn't use to (χωρίς -d)."],
        ["wouldn't have", "Το would για το παρελθόν μπαίνει μόνο σε επαναλαμβανόμενες πράξεις, όχι σε καταστάσεις ή κατοχή."],
      ],
      1,
      "used to: πράξεις και καταστάσεις · would: μόνο επαναλαμβανόμενες πράξεις.",
    ],
    [
      "I'm so glad for Susan! She ___ another baby soon.",
      [
        ["has", "Ο Present Simple δεν δείχνει κάτι κανονισμένο για το μέλλον."],
        ["is having", "Κάτι σίγουρο για το κοντινό μέλλον (soon) → Present Continuous. Το have a baby είναι πράξη, γι' αυτό παίρνει -ing."],
        ["has had", "Θα σήμαινε ότι έχει ήδη γεννήσει, αλλά λέει soon."],
      ],
      1,
      "have breakfast / a party / a baby = πράξεις → μπαίνουν σε Continuous.",
    ],
    [
      "Your perfume ___ wonderful!",
      [
        ["is smelling", "smell = «μυρίζει» (κατάσταση) → όχι Continuous. Continuous μόνο όταν μυρίζω κάτι επίτηδες: She is smelling the flowers."],
        ["has smelled", "Ο Present Perfect δεν ταιριάζει. Μιλάμε για το πώς μυρίζει τώρα."],
        ["smells", "Ρήματα αισθήσεων (smell, taste, look, sound) ως κατάσταση → Present Simple."],
      ],
      2,
      "smell / taste / sound / look = κατάσταση → Simple.",
    ],
    [
      "The last time I ___ to Jean was in August.",
      [
        ["had spoken", "Ο Past Perfect χρειάζεται άλλη πράξη στο παρελθόν για να δείξει τι έγινε πρώτο."],
        ["spoke", "Συγκεκριμένη στιγμή στο παρελθόν (in August) → Past Simple."],
        ["have spoken", "Ο Present Perfect δεν μπαίνει με συγκεκριμένο χρόνο στο παρελθόν (in August)."],
      ],
      1,
      "The last time I + Past Simple.",
    ],
  ]),
];

export function getLrnMcTest(slug: string): McTest | null {
  return [...LRN_MC_TESTS, ...LRN_GLOSSARY_TESTS].find((t) => t.slug === slug) ?? null;
}
