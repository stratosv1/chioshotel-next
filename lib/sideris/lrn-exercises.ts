// LRN B2 exercises transcribed from the book "The Key to LRN B2" (Super Course), for /sideris/agglika/lrn.
// Add a new test as another entry in LRN_MC_TESTS. Each option carries its own explanation, so a
// wrong choice can be explained, not only marked.

export type McOption = { text: string; why: string };
export type McQuestion = { id: string; prompt: string; options: McOption[]; answer: number; rule: string };
export type McPassage = { title: string; paragraphs: string[] };
export type McTest = {
  slug: string;
  title: string;
  topic: string;
  source: string;
  questions: McQuestion[];
  /** Heading the test is listed under on the Multiple Choice page. */
  group: string;
  /** Exam rubric shown above the questions. */
  instructions?: string;
  /** Reading texts shown above the questions (reading and cloze sections). */
  passages?: McPassage[];
  /** Keep the questions in order (they follow a text); only the options are shuffled. */
  keepOrder?: boolean;
};
type Extra = Partial<Pick<McTest, "group" | "instructions" | "passages" | "keepOrder">>;

type RawQ = [prompt: string, options: [string, string][], answer: number, rule: string];

export const BOOK_GROUP = "The Key to LRN B2 · Grammar";

function test(slug: string, title: string, topic: string, source: string, raw: RawQ[], extra: Extra = {}): McTest {
  return {
    group: BOOK_GROUP,
    ...extra,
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

  // ---- LRN past paper, January 2020 (Reading and Use). Answers worked out from the texts; the paper has no key.
  test(
    "jan-2020-reading-1",
    "Section 1 · The Winter Olympics",
    "Reading · κείμενο",
    "LRN B2, Past Paper Ιανουάριος 2020, ερωτήσεις 1–8",
    [
      [
        "The Winter Olympics enjoy less popularity than the Summer Olympics because",
        [
          ["only 200 countries take part in them.", "Το κείμενο λέει «more than 200 countries» για τους Θερινούς Αγώνες, όχι για τους Χειμερινούς."],
          ["no famous athletes compete in them.", "Λέει «not many famous athletes», δηλαδή λίγοι, όχι κανένας. Προσοχή στις απόλυτες λέξεις (no, never, all)."],
          ["they include a limited range of sports.", "«The competitions … are only on snow and ice»: έχουν λιγότερα αθλήματα."],
        ],
        2,
        "Στο Reading πρόσεχε τις απόλυτες λέξεις (no, all, never, only): συχνά κάνουν μια επιλογή λάθος.",
      ],
      [
        "Which of the following options can fill the blank in the 1st paragraph?",
        [
          ["At that time", "Δείχνει χρόνο στο παρελθόν. Εδώ δεν μιλάμε για συγκεκριμένη εποχή."],
          ["In addition", "Προσθέτει έναν ακόμα λόγο: δεν συμμετέχουν τροπικές χώρες ΚΑΙ επιπλέον δεν υπάρχουν πολλοί διάσημοι αθλητές."],
          ["Despite", "Το despite θέλει ουσιαστικό ή -ing μετά (Despite the cold…) και δείχνει αντίθεση, όχι προσθήκη."],
        ],
        1,
        "In addition / Moreover / Furthermore = προσθήκη · However / Despite = αντίθεση.",
      ],
      [
        "What is TRUE according to the 2nd paragraph?",
        [
          ["There is no media coverage of the Winter Olympics.", "Λέει «may not receive much media coverage»: λίγη κάλυψη, όχι καθόλου."],
          ["Both the Summer and Winter Olympics support fair play.", "«like the Summer Olympics, it is still a major … event, promoting the ideas of fair play»."],
          ["The 1901 Summer Olympics led to the idea for the Nordic Games.", "Οι σύγχρονοι Θερινοί Αγώνες ξεκίνησαν το 1896. Το 1901 ξεκίνησαν οι Nordic Games."],
        ],
        1,
        "Στο TRUE ψάχνεις την πρόταση που λέει το κείμενο με άλλα λόγια (paraphrase).",
      ],
      [
        "It seems that the Nordic Games",
        [
          ["allowed only sports played on ice or snow.", "Είχαν και «non-winter sports such as car racing and hunting»."],
          ["took place in Sweden every four years.", "«The Nordic Games were held in Sweden once every four years»."],
          ["attracted many non-Scandinavian participants.", "«the only athletes that participated were from Scandinavian countries»."],
        ],
        1,
        "be held = γίνομαι, διεξάγομαι · once every four years = μία φορά κάθε τέσσερα χρόνια.",
      ],
      [
        "From what you read in the 3rd paragraph, you understand that the first ‘International Week of Winter Sports’",
        [
          ["impressed the spectators.", "«thrilled the 10,000 spectators»: thrill = ενθουσιάζω, άρα τους εντυπωσίασε."],
          ["was set up by French athletes.", "Τη διοργάνωσε η Διεθνής Ολυμπιακή Επιτροπή (IOC), όχι Γάλλοι αθλητές."],
          ["did not include women athletes.", "Συμμετείχαν 11 γυναίκες («only 11 of whom were women»)."],
        ],
        0,
        "Συνώνυμα που πέφτουν συχνά: thrill ≈ impress ≈ amaze.",
      ],
      [
        "Which of the following can best replace the word ‘marched’ in the 3rd paragraph?",
        [
          ["compared", "compare = συγκρίνω. Δεν έχει σχέση με κίνηση."],
          ["participated", "participate = συμμετέχω. Δεν περιγράφει το περπάτημα σε πομπή."],
          ["paraded", "march = βαδίζω σε σχηματισμό. parade = παρελαύνω: ίδια σημασία."],
        ],
        2,
        "Σε ερωτήσεις λεξιλογίου, βάλε κάθε επιλογή στη θέση της λέξης και δες αν η πρόταση κρατάει το νόημα.",
      ],
      [
        "What did the 1924 Chamonix event result in?",
        [
          ["the birth of the Winter Olympics", "Η IOC την ονόμασε επίσημα «the first Winter Olympic Games»."],
          ["the Nordic Games growing in popularity", "Το αντίθετο: οι Nordic Games έχασαν δημοτικότητα και σταμάτησαν το 1926."],
          ["a sports competition which takes place every year", "Αποφάσισαν να γίνονται «every four years», όχι κάθε χρόνο."],
        ],
        0,
        "result in = έχω ως αποτέλεσμα · result from = προκύπτω από.",
      ],
      [
        "What is FALSE according to the last paragraph?",
        [
          ["South Korea hosted the 2018 Winter Olympic Games.", "Σωστό στο κείμενο: η φλόγα ταξίδεψε «to reach South Korea». Άρα δεν είναι η λάθος πρόταση."],
          ["The 2018 Winter Olympics took place in pleasant weather.", "Αυτό είναι ΛΑΘΟΣ: το κείμενο λέει «competing in freezing temperatures», δηλαδή σε παγωνιά."],
          ["Norway was the most successful nation at the 2018 Winter Olympics.", "Σωστό: η Νορβηγία έκανε ρεκόρ μεταλλίων. Άρα δεν είναι η λάθος πρόταση."],
        ],
        1,
        "Στις ερωτήσεις FALSE ψάχνεις τη μία πρόταση που ΔΕΝ συμφωνεί με το κείμενο. Οι άλλες δύο είναι σωστές.",
      ],
    ],
    {
      group: "LRN Past Paper · Ιανουάριος 2020",
      instructions: "Read the text below about The Winter Olympics and then answer the questions that follow. Choose the best answer (A, B or C).",
      keepOrder: true,
      passages: [
        {
          title: "The Winter Olympics",
          paragraphs: [
            "It is a fact that the Summer Olympics are more popular than the Winter Olympics as they host a greater number of different events with more famous athletes from more than 200 countries. The competitions in the Winter Olympics, on the other hand, are only on snow and ice and as a result, countries that have no real winter, such as those found in tropical climates, do not participate in them. _______, there are not many famous athletes that take part in the Winter Olympic Games and so fewer spectators are interested in watching the Games.",
            "The Winter Olympics may not receive much media coverage, but like the Summer Olympics, it is still a major international sporting event, promoting the ideas of fair play and the value of sport. Some argue that the Winter Olympics has its roots back in the Nordic Games, which were first introduced in 1901, just five years after the birth of the modern Summer Olympics in 1896. The Nordic Games were held in Sweden once every four years and the only athletes that participated were from Scandinavian countries. The Nordic Games included some non-winter sports such as car racing and hunting, but the main sports were snow and ice related ones, such as ski jumping, cross-country skiing, speed skating and ice hockey.",
            "On January 25, 1924, the International Olympic Committee, or IOC, organised the first Winter Olympic Sports in the city of Chamonix in the French Alps. This twelve-day event, which was originally called the ‘International Week of Winter Sports’, thrilled the 10,000 spectators who came from many different countries to watch it. For the opening ceremony of the event, 258 amateur athletes, only 11 of whom were women, marched from the City Hall of Chamonix to the Olympic outdoor ice-skating rink where a band played the national anthems of the 16 countries participating in the event. The ‘International Week of Winter Sports’ was so successful that the IOC officially named the Chamonix event the first ‘Winter Olympic Games’ and decided to hold them every four years. However, that decision upset the Scandinavian countries because they feared that the Nordic Games would lose popularity and finally stop, which was what actually happened in 1926.",
            "Since 1925, the Winter Olympic Games have been hosted by twelve different countries. For the most recent Winter Olympics in 2018, the Olympic torch was lit as usual in ancient Olympia in Greece and travelled more than 100 days to reach South Korea. There, Norway, one of the 92 countries competing in freezing temperatures, set a new record for the most medals won by a country at a single Winter Olympics, taking home 14 gold, 14 silver and 11 bronze medals.",
          ],
        },
      ],
    },
  ),
  test(
    "jan-2020-reading-2",
    "Section 2 · Breakdancing",
    "Reading · δύο κείμενα",
    "LRN B2, Past Paper Ιανουάριος 2020, ερωτήσεις 9–15",
    [
      [
        "What is TRUE about breakdancing according to the 1st paragraph?",
        [
          ["It has always included difficult moves.", "Ξεκίνησε με «simple body movements» και έγινε πιο δύσκολο αργότερα."],
          ["It was first shown in kung-fu movies.", "Οι χορευτές έβλεπαν ταινίες kung-fu, αλλά ο χορός δεν πρωτοεμφανίστηκε σε αυτές. Ξεκίνησε στους δρόμους του Bronx."],
          ["It borrowed some moves from martial arts.", "«they imitated the martial arts moves … and brought them into the dance»."],
        ],
        2,
        "imitate = μιμούμαι ≈ borrow (δανείζομαι) στη σημασία «παίρνω από κάπου».",
      ],
      [
        "In the beginning, breakdancing groups",
        [
          ["could be seen in many parts of New York.", "Χόρευαν «in the streets of the Bronx», μίας μόνο περιοχής."],
          ["attracted mainly male dancers.", "«consisted mainly of young men»."],
          ["were respected by society in general.", "«it was not accepted by society»: το αντίθετο."],
        ],
        1,
        "consist of = αποτελούμαι από · mainly = κυρίως.",
      ],
      [
        "From what you read in the 2nd paragraph, you understand that",
        [
          ["Michael Jackson invented the backstep move in the 1980s.", "«it was not Michael Jackson who came up with the move»: την πρωτόκανε ο Cab Calloway τη δεκαετία του 1930."],
          ["breakdancers adopted the backstep move in the 1970s.", "«in the 70s, break dancers added the backstep move to their dance routines»."],
          ["the moonwalk and the backstep are very different dance moves.", "Το moonwalk ήταν «a backstep dance move», δηλαδή η ίδια κίνηση."],
        ],
        1,
        "come up with = επινοώ, σκέφτομαι κάτι νέο · adopt = υιοθετώ.",
      ],
      [
        "Which of the following can best replace the word ‘craze’ in the 2nd paragraph?",
        [
          ["creation", "creation = δημιουργία. Η κίνηση δεν δημιουργήθηκε τότε, υπήρχε από πριν."],
          ["trend", "craze = κάτι που γίνεται ξαφνικά πολύ δημοφιλές, μόδα. Συνώνυμο: trend."],
          ["reality", "reality = πραγματικότητα. Δεν ταιριάζει στο νόημα."],
        ],
        1,
        "craze ≈ trend ≈ fashion = μόδα, τρέλα της εποχής.",
      ],
      [
        "What is TRUE according to the 1st paragraph (Crazy Legs)?",
        [
          ["Crazy Legs first learnt breakdancing at the age of 13.", "Έμαθε στα 9 από τον αδερφό του. Στα 13 μπήκε στο συγκρότημα."],
          ["The original Rock Steady Crew danced in the Bronx.", "«the well-known Bronx breakdancing group, The Rock Steady Crew»."],
          ["Crazy Legs has lived in Manhattan all his life.", "Μετακόμισε από το Bronx στο Manhattan το 1979."],
        ],
        1,
        "Πρόσεχε τους αριθμούς και τις ηλικίες στο κείμενο: η παγίδα είναι συχνά ένας αριθμός που αναφέρεται σε άλλο γεγονός.",
      ],
      [
        "What is FALSE according to the 2nd paragraph (Crazy Legs)?",
        [
          ["Crazy Legs helped make breakdancing popular worldwide.", "Σωστό στο κείμενο: «made it popular worldwide». Άρα δεν είναι η λάθος πρόταση."],
          ["The Rock Steady Crew’s first tour of Europe was successful.", "Σωστό: «its success led them to tour many other countries». Άρα δεν είναι η λάθος πρόταση."],
          ["Crazy Legs is no longer involved with breakdancing.", "Αυτό είναι ΛΑΘΟΣ: «Today, Crazy Legs often judges dance competitions», άρα ασχολείται ακόμα."],
        ],
        2,
        "no longer = πια δεν. Σύγκρινέ το με ό,τι λέει το κείμενο για το «today».",
      ],
      [
        "What does the word ‘ambitions’ in the 2nd paragraph mean?",
        [
          ["goals", "ambition = φιλοδοξία, στόχος. fulfil your ambitions = πετυχαίνω τους στόχους μου."],
          ["studies", "studies = σπουδές. Δεν ταιριάζει με το «fulfil»."],
          ["problems", "problems = προβλήματα. Τα προβλήματα δεν τα «εκπληρώνεις» (fulfil)."],
        ],
        0,
        "fulfil an ambition / a dream / a goal = πραγματοποιώ.",
      ],
    ],
    {
      group: "LRN Past Paper · Ιανουάριος 2020",
      instructions: "Read the following two passages about Breakdancing and Crazy Legs, a famous breakdancer. Choose the best answer (A, B or C).",
      keepOrder: true,
      passages: [
        {
          title: "Breakdancing",
          paragraphs: [
            "Breakdancing first appeared in the early 1970s in an area of New York known as the Bronx. It began as a street dance with simple body movements. However, since early breakdancers were very fond of kung-fu movies, they imitated the martial arts moves they saw in those movies and brought them into the dance, making it more and more complex and athletic. The earliest breakdancing groups consisted mainly of young men who competed over their dancing skills in the streets of the Bronx. When breakdancing was first introduced, it was not accepted by society. However, it did not take very long for it to become known beyond the borders of New York.",
            "In 1983, Michael Jackson amazed viewers with his moonwalk in the video for his hit song Billie Jean. The moonwalk was a backstep dance move in which Jackson moved backwards while he seemed to be walking forwards. However, it was not Michael Jackson who came up with the move. It was Cab Calloway, a famous American jazz performer in the 1930s who actually first did the backstep move at one of his concerts. Then, in the 70s, break dancers added the backstep move to their dance routines. However, it was Jackson’s moonwalk in 1983 that made the backstep move a craze and helped make breakdancing popular worldwide.",
          ],
        },
        {
          title: "Crazy Legs, a famous breakdancer",
          paragraphs: [
            "Crazy Legs, whose real name is Richard Colon, was a famous breakdancer in the Bronx in the early 1980s. In 1975, at the age of 9, he was taught breakdancing by his elder brother and at the age of 13, he joined the well-known Bronx breakdancing group, The Rock Steady Crew. In 1979, Crazy Legs left the Bronx and moved to Manhattan. As it was expensive for him to return to the Bronx every weekend to dance with his group, in 1981, he was given permission by the founders of the group to start his own Rock Steady Crew in Manhattan.",
            "By the early 1980s, breakdancing had started losing its popularity. However, the much publicised performances by Crazy Legs and his Manhattan Rock Steady Crew not only prevented the death of breakdancing in New York, but they also made it popular worldwide. After the attention the group received for their performance at the Lincoln Centre in New York in August 1981, the group appeared in many places outside New York. In 1983, Crazy Legs and his group went on their first tour of Europe and its success led them to tour many other countries. Today, Crazy Legs often judges dance competitions and helps young breakdancers fulfil their ambitions.",
          ],
        },
      ],
    },
  ),
  test(
    "jan-2020-use-3",
    "Section 3 · Use of English",
    "Γραμματική σε προτάσεις",
    "LRN B2, Past Paper Ιανουάριος 2020, ερωτήσεις 16–30",
    [
      [
        "When ......... the old bridge built?",
        [
          ["would", "Το would δεν σχηματίζει παθητική φωνή στο παρελθόν."],
          ["did", "Το did θέλει ενεργητικό ρήμα (When did they build…?). Με το built χρειάζεται παθητική."],
          ["was", "Παθητική φωνή Past Simple: was/were + past participle (was built)."],
        ],
        2,
        "Παθητική: be + μετοχή (built, made, written). Η γέφυρα δεν χτίζει, χτίζεται.",
      ],
      [
        "Reading books is one of the ......... effective ways to improve writing skills.",
        [
          ["much", "Το much δεν σχηματίζει υπερθετικό."],
          ["most", "one of the + υπερθετικός (the most effective) + πληθυντικός."],
          ["very", "Μετά το «one of the» χρειάζεται υπερθετικός, όχι «very»."],
        ],
        1,
        "one of the most + επίθετο + ουσιαστικό σε πληθυντικό.",
      ],
      [
        "She asked her classmates if they ......... in a tree planting project the following weekend.",
        [
          ["can participate", "Πλάγιος λόγος με ρήμα σε παρελθόν (asked): το can γίνεται could."],
          ["are participating", "Στον πλάγιο λόγο ο Present Continuous γίνεται Past Continuous (were participating)."],
          ["would participate", "Πλάγιος λόγος: το will (θα συμμετέχετε;) γίνεται would. Το «the following weekend» δείχνει μέλλον μέσα στο παρελθόν."],
        ],
        2,
        "Reported speech: will → would · can → could · next weekend → the following weekend.",
      ],
      [
        "......... people are often more successful in life.",
        [
          ["Organising", "organising = που οργανώνει (ενεργητική μετοχή). Θέλουμε χαρακτηριστικό: οργανωμένοι."],
          ["Organised", "organised = οργανωμένος (επίθετο σε -ed) μπροστά από το ουσιαστικό people."],
          ["Organiser", "organiser = διοργανωτής (ουσιαστικό). Δεν μπαίνει πριν από το people."],
        ],
        1,
        "Word formation: πριν από ουσιαστικό χρειάζεται επίθετο (organised people).",
      ],
      [
        "Due to strong winds, it was difficult for the firefighters ......... out the forest fire.",
        [
          ["for putting", "Μετά το «it is difficult for someone» δεν βάζουμε for + -ing."],
          ["putting", "Η σύνταξη είναι it is + επίθετο + (for someone) + to + ρήμα, όχι -ing."],
          ["to put", "it was difficult for someone to do something."],
        ],
        2,
        "it's easy / difficult / hard for someone + to + ρήμα · put out a fire = σβήνω φωτιά.",
      ],
      [
        "The personal information we post on social networks ......... in ways we do not intend.",
        [
          ["often were used", "Το information είναι ενικός (uncountable), δεν παίρνει were. Και μιλάμε γενικά, στο παρόν."],
          ["may use often", "Ενεργητική φωνή: η πληροφορία δεν «χρησιμοποιεί». Χρειάζεται παθητική."],
          ["is often used", "Παθητική Present Simple (is used), ενικός για το uncountable information."],
        ],
        2,
        "information, advice, news = uncountable → ρήμα σε ενικό (is, was).",
      ],
      [
        "If I can afford to buy a new car, I’ll get ......... that is more environmentally-friendly.",
        [
          ["other", "Το other θέλει ουσιαστικό μετά (another car) και δεν στέκει μόνο του εδώ."],
          ["one", "Το one αντικαθιστά το «car» για να μην το επαναλάβουμε (a car → one)."],
          ["some", "Το some πάει με πληθυντικό ή uncountable, όχι με ένα αυτοκίνητο."],
        ],
        1,
        "one / ones αντικαθιστούν ένα ουσιαστικό που ειπώθηκε ήδη.",
      ],
      [
        "Some people say that ......... a person has a university degree, they won’t get a good job.",
        [
          ["unless", "unless = εκτός αν (if … not): αν δεν έχεις πτυχίο, δεν θα βρεις καλή δουλειά."],
          ["as soon as", "as soon as = μόλις: «μόλις πάρεις πτυχίο, δεν θα βρεις δουλειά» δεν βγάζει νόημα."],
          ["as if", "as if = σαν να. Δεν εισάγει προϋπόθεση."],
        ],
        0,
        "unless = if not. Unless you study = If you don't study.",
      ],
      [
        "It was ......... day that the school trip to the zoo was cancelled.",
        [
          ["a so cold", "Το so δεν μπαίνει μετά το a. Λέμε so cold (χωρίς ουσιαστικό)."],
          ["such a cold", "such + a + επίθετο + ουσιαστικό + that (such a cold day that…)."],
          ["too cold", "too cold day δεν στέκει, και το too δεν πάει με that."],
        ],
        1,
        "so + επίθετο (so cold that) · such a + επίθετο + ουσιαστικό (such a cold day that).",
      ],
      [
        "As they climbed higher, ......... and windier.",
        [
          ["it got colder", "Συγκριτικός με get: it got colder and windier (έκανε όλο και πιο κρύο)."],
          ["much cold had it", "Λάθος σύνταξη: δεν υπάρχει αντιστροφή εδώ και το cold δεν είναι συγκριτικός."],
          ["as cold as it", "Το as … as συγκρίνει δύο πράγματα. Εδώ δεν υπάρχει δεύτερο μέρος."],
        ],
        0,
        "get + συγκριτικός = γίνομαι όλο και πιο… (it's getting darker).",
      ],
      [
        "The police say that the bank robbers must ......... the country last night.",
        [
          ["left", "Μετά το must θέλουμε απαρέμφατο (must + ρήμα), όχι Past Simple."],
          ["had left", "Μετά το must δεν μπαίνει had."],
          ["have left", "must have + μετοχή = σίγουρο συμπέρασμα για το παρελθόν (πρέπει να έφυγαν)."],
        ],
        2,
        "must have done = σίγουρα έγινε · can't have done = σίγουρα δεν έγινε.",
      ],
      [
        "George can’t help his sister with her homework tonight as he ......... an old friend.",
        [
          ["visits", "Ο Present Simple δεν δείχνει κανονισμένο σχέδιο για απόψε."],
          ["is visiting", "Κανονισμένο σχέδιο για απόψε → Present Continuous."],
          ["will be visited", "Παθητική: θα σήμαινε ότι τον επισκέπτεται κάποιος άλλος."],
        ],
        1,
        "Present Continuous για κανονισμένα σχέδια (tonight, tomorrow).",
      ],
      [
        "Their gym teacher ......... them run around the school playground two times.",
        [
          ["asked", "asked them TO run. Εδώ δεν υπάρχει το to."],
          ["told", "told them TO run. Εδώ δεν υπάρχει το to."],
          ["made", "make + someone + ρήμα χωρίς to: made them run (τους έβαλε να τρέξουν)."],
        ],
        2,
        "make / let + someone + ρήμα (χωρίς to) · ask / tell / want + someone + to + ρήμα.",
      ],
      [
        "I woke up with a stomach-ache yesterday morning. I am sure it was because of something bad I ......... at the party the night before.",
        [
          ["was eaten", "Παθητική: θα σήμαινε ότι εγώ φαγώθηκα."],
          ["had eaten", "Το έφαγε πριν πονέσει το στομάχι (επίσης στο παρελθόν) → Past Perfect."],
          ["have eaten", "Ο Present Perfect δεν μπαίνει με «the night before» (συγκεκριμένο παρελθόν)."],
        ],
        1,
        "Η πράξη που έγινε πρώτη στο παρελθόν → Past Perfect (the night before = το προηγούμενο βράδυ).",
      ],
      [
        "Surprisingly, he did ......... on the exams than he had expected.",
        [
          ["all the best", "Υπερθετικός. Το than θέλει συγκριτικό."],
          ["much better", "than → συγκριτικός (better). Το much τον ενισχύει: πολύ καλύτερα."],
          ["much too well", "Το too δεν πάει με than."],
        ],
        1,
        "much / far / a lot + συγκριτικός (much better than).",
      ],
    ],
    {
      group: "LRN Past Paper · Ιανουάριος 2020",
      instructions: "Choose the best answer (A, B or C).",
    },
  ),
  test(
    "jan-2020-cloze-4",
    "Section 4 · The Electric Car",
    "Cloze test · κείμενο με κενά",
    "LRN B2, Past Paper Ιανουάριος 2020, ερωτήσεις 31–40",
    [
      [
        "Contrary to (31) ......... most of us think, …",
        [
          ["it", "Το «contrary to it most of us think» δεν στέκει. Χρειάζεται λέξη που σημαίνει «αυτό που»."],
          ["what", "what = αυτό που. Contrary to what most of us think = αντίθετα με ό,τι πιστεύουμε."],
          ["that", "Το that δεν μπαίνει μετά από πρόθεση (to) με σημασία «αυτό που»."],
        ],
        1,
        "Μετά από πρόθεση + «αυτό που» → what (contrary to what…, interested in what…).",
      ],
      [
        "… in 1839, a vehicle was (32) ......... by Robert Anderson, a Scottish engineer, …",
        [
          ["inventing", "Μετά το was + by (από κάποιον) χρειάζεται παθητική: was + μετοχή."],
          ["to invent", "was to invent = επρόκειτο να εφεύρει. Δεν ταιριάζει με το by."],
          ["invented", "Παθητική: was invented by = εφευρέθηκε από."],
        ],
        2,
        "Όταν ακολουθεί by + πρόσωπο, συνήθως έχουμε παθητική φωνή.",
      ],
      [
        "Anderson’s idea inspired other inventors to build electric cars that (33) ......... be more practical.",
        [
          ["shall", "Το shall δεν χρησιμοποιείται έτσι, και η ιστορία είναι στο παρελθόν."],
          ["ought", "Θέλει to: ought to be. Εδώ δεν υπάρχει το to."],
          ["could", "could = θα μπορούσαν να είναι (δυνατότητα στο παρελθόν). Ταιριάζει με το «be» χωρίς to."],
        ],
        2,
        "ought + to · could / should / might + ρήμα χωρίς to.",
      ],
      [
        "Parker was worried (34) ......... the pollution caused by industry, …",
        [
          ["about", "worried about = ανησυχώ για."],
          ["at", "Το worried δεν παίρνει at."],
          ["in", "Το worried δεν παίρνει in."],
        ],
        0,
        "Προθέσεις: worried about, afraid of, interested in, good at.",
      ],
      [
        "… so in 1884, he designed an electric car which (35) ......... a rechargeable battery.",
        [
          ["was used", "Παθητική: θα σήμαινε ότι το αυτοκίνητο χρησιμοποιήθηκε από την μπαταρία."],
          ["used", "Ενεργητική Past Simple: το αυτοκίνητο χρησιμοποιούσε μπαταρία."],
          ["had used", "Ο Past Perfect δεν χρειάζεται: δεν υπάρχει προηγούμενη πράξη."],
        ],
        1,
        "Ενεργητική ή παθητική; Ρώτα: ποιος κάνει την πράξη; Εδώ το αυτοκίνητο χρησιμοποιεί.",
      ],
      [
        "Parker’s electric car soon (36) ......... popular in many European countries …",
        [
          ["became", "become popular = γίνομαι δημοφιλής."],
          ["remained", "remain = παραμένω. Το soon δείχνει αλλαγή, όχι διάρκεια."],
          ["gained", "gain θέλει ουσιαστικό: gained popularity, όχι gained popular."],
        ],
        0,
        "become + επίθετο (became popular) · gain + ουσιαστικό (gained popularity).",
      ],
      [
        "… there were as many as 12 car manufacturers making electric cars in the US, many of (37) ......... were used as taxis …",
        [
          ["they", "Μετά από πρόθεση (of) δεν μπαίνει they. Θα ήταν them, αλλά εδώ ενώνουμε προτάσεις."],
          ["each", "many of each δεν βγάζει νόημα."],
          ["which", "many of which = πολλά από τα οποία (για πράγματα)."],
        ],
        2,
        "many of which (πράγματα) · many of whom (άνθρωποι).",
      ],
      [
        "(38) ......... the popularity of the electric car, Henry Ford’s gasoline-powered Model T car soon attracted more public interest …",
        [
          ["Additionally", "Προσθήκη. Εδώ έχουμε αντίθεση: αν και ήταν δημοφιλές, κέρδισε το Model T."],
          ["Despite", "Despite + ουσιαστικό = παρά: παρά τη δημοτικότητά του."],
          ["Instead", "instead = αντί γι' αυτό. Θα ήθελε of (instead of) και δεν ταιριάζει στο νόημα."],
        ],
        1,
        "Despite / In spite of + ουσιαστικό ή -ing · Although + πρόταση.",
      ],
      [
        "… for two basic reasons: (39) ......... cost less and could travel longer distances at greater speeds.",
        [
          ["the", "Το the θέλει ουσιαστικό μετά. Εδώ χρειάζεται υποκείμενο."],
          ["some", "Το some δεν αναφέρεται στο Model T."],
          ["it", "it = το Model T. Υποκείμενο του cost και του could travel."],
        ],
        2,
        "Κάθε πρόταση χρειάζεται υποκείμενο. Το it αντικαθιστά ένα πράγμα που ειπώθηκε πριν.",
      ],
      [
        "Recently, however, concerns over pollution and the high price of petrol (40) ......... renewed interest in developing modern electric cars.",
        [
          ["creates", "Το υποκείμενο είναι πληθυντικός (concerns … and the high price), άρα όχι creates."],
          ["have created", "Recently + αποτέλεσμα στο τώρα → Present Perfect, σε πληθυντικό (have)."],
          ["creating", "Η πρόταση χρειάζεται κύριο ρήμα. Το -ing μόνο του δεν αρκεί."],
        ],
        1,
        "recently, lately, so far → Present Perfect.",
      ],
    ],
    {
      group: "LRN Past Paper · Ιανουάριος 2020",
      instructions: "Read the text and choose the best answer (A, B or C) to fill in each gap.",
      keepOrder: true,
      passages: [
        {
          title: "The Electric Car",
          paragraphs: [
            "Contrary to (31) ......... most of us think, the electric car is not a modern invention. In fact, in 1839, a vehicle was (32) ......... by Robert Anderson, a Scottish engineer, which ran on a non-rechargeable battery. Anderson’s idea inspired other inventors to build electric cars that (33) ......... be more practical. One of them was Thomas Parker, an English electrical engineer and inventor. Parker was worried (34) ......... the pollution caused by industry, so in 1884, he designed an electric car which (35) ......... a rechargeable battery. Parker’s electric car soon (36) ......... popular in many European countries and in the United States. In fact, in the early 20th century, there were as many as 12 car manufacturers making electric cars in the US, many of (37) ......... were used as taxis in cities, where distances were short. (38) ......... the popularity of the electric car, Henry Ford’s gasoline-powered Model T car soon attracted more public interest for two basic reasons: (39) ......... cost less and could travel longer distances at greater speeds. Recently, however, concerns over pollution and the high price of petrol (40) ......... renewed interest in developing modern electric cars.",
          ],
        },
      ],
    },
  ),
];

export function getLrnMcTest(slug: string): McTest | null {
  return LRN_MC_TESTS.find((t) => t.slug === slug) ?? null;
}
