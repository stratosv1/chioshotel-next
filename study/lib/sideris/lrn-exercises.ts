// LRN B2 exercises transcribed from the book "The Key to LRN B2" (Super Course), for /sideris/agglika/lrn.
// Add a new test as another entry in LRN_MC_TESTS. Each option carries its own explanation, so a
// wrong choice can be explained, not only marked.

export type McOption = { text: string; why: string };
export type McQuestion = { id: string; prompt: string; options: McOption[]; answer: number; rule: string };
export type McTest = { slug: string; title: string; topic: string; source: string; questions: McQuestion[] };

type RawQ = [prompt: string, options: [string, string][], answer: number, rule: string];

function test(slug: string, title: string, topic: string, source: string, raw: RawQ[]): McTest {
  return {
    slug,
    title,
    topic,
    source,
    questions: raw.map(([prompt, options, answer, rule], i) => ({
      id: `${slug}-${i + 1}`,
      prompt,
      options: options.map(([text, why]) => ({ text, why })),
      answer,
      rule,
    })),
  };
}

export const LRN_MC_TESTS: McTest[] = [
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
  return LRN_MC_TESTS.find((t) => t.slug === slug) ?? null;
}
