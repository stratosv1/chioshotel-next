// LRN B2 preparation: vocabulary by exam topic, for the flashcards at /sideris/agglika/lrn.

export type LrnWord = { id: string; term: string; meaning: string; note: string; example: string };
export type LrnTopic = { slug: string; title: string; greek: string; summary: string; words: LrnWord[] };

type Raw = [term: string, meaning: string, note: string, example: string];

function topic(slug: string, title: string, greek: string, summary: string, raw: Raw[]): LrnTopic {
  return {
    slug,
    title,
    greek,
    summary,
    words: raw.map(([term, meaning, note, example], i) => ({ id: `lrn-${slug}-${i + 1}`, term, meaning, note, example })),
  };
}

export const LRN_TOPICS: LrnTopic[] = [
  topic("education", "Education", "Εκπαίδευση", "Σχολείο, εξετάσεις, σπουδές.", [
    ["tuition fees", "δίδακτρα", "noun, πάντα πληθυντικός", "Tuition fees at private universities can be very high."],
    ["enrol", "εγγράφομαι", "verb · enrol in a course", "She enrolled in an evening Spanish course."],
    ["revise", "κάνω επανάληψη", "verb · revise for an exam", "I need to revise for my English exam this weekend."],
    ["cheat", "αντιγράφω (σε διαγώνισμα)", "verb · cheat in a test", "He was caught cheating in the maths test."],
    ["fail an exam", "κόβομαι σε εξέταση", "αντίθετο: pass an exam", "If you don't study, you might fail the exam."],
    ["curriculum", "πρόγραμμα σπουδών, ύλη", "noun", "Coding is now part of the school curriculum."],
    ["assignment", "εργασία (για το σπίτι ή το σχολείο)", "noun · hand in an assignment", "We have to hand in our history assignment by Friday."],
    ["drop out", "παρατάω (το σχολείο, τις σπουδές)", "phrasal verb · drop out of school", "He dropped out of university after the first year."],
    ["qualification", "προσόν, πτυχίο", "noun", "You need good qualifications to get this job."],
    ["make progress", "σημειώνω πρόοδο", "collocation: make (όχι do) progress", "You have made great progress in English this year."],
    ["pay attention", "προσέχω", "collocation · pay attention to someone", "Please pay attention to what the teacher is saying."],
    ["strict", "αυστηρός", "adjective · strict with someone", "Our maths teacher is strict but fair."],
  ]),
  topic("work", "Work & Jobs", "Εργασία", "Δουλειά, συνάδελφοι, μισθός.", [
    ["employee", "υπάλληλος, εργαζόμενος", "noun · ≠ employer", "The company has over 200 employees."],
    ["employer", "εργοδότης", "noun · ≠ employee", "My employer pays for my English lessons."],
    ["apply for", "κάνω αίτηση για", "verb · apply for a job", "She applied for a job at a bank."],
    ["salary", "μισθός", "noun · earn a salary", "He earns a good salary as an engineer."],
    ["be fired", "απολύομαι", "passive · = be sacked", "He was fired for being late every day."],
    ["resign", "παραιτούμαι", "verb · resign from a job", "She resigned because she wanted a new challenge."],
    ["colleague", "συνάδελφος", "noun", "I get on well with all my colleagues."],
    ["deadline", "προθεσμία", "noun · meet a deadline", "We worked late to meet the deadline."],
    ["part-time", "μερικής απασχόλησης", "adjective · ≠ full-time", "Many students have part-time jobs in the summer."],
    ["be in charge of", "είμαι υπεύθυνος για", "phrase", "Who is in charge of this department?"],
    ["experience", "εμπειρία", "noun · experience of / in something", "Do you have any experience of working with children?"],
    ["take over", "αναλαμβάνω (από κάποιον)", "phrasal verb", "Anna will take over the project while I'm away."],
  ]),
  topic("technology", "Technology & Media", "Τεχνολογία και ΜΜΕ", "Κινητά, internet, ειδήσεις.", [
    ["device", "συσκευή", "noun", "Turn off all electronic devices during the exam."],
    ["download", "κατεβάζω", "verb · ≠ upload", "You can download the app for free."],
    ["addicted", "εθισμένος", "adjective · addicted to something", "Many teenagers are addicted to their phones."],
    ["headline", "τίτλος (είδησης)", "noun · make the headlines", "The story made the headlines all over the world."],
    ["go viral", "γίνομαι viral, διαδίδομαι πολύ γρήγορα", "phrase", "Her video went viral overnight."],
    ["reliable", "αξιόπιστος", "adjective · ≠ unreliable", "Not every website is a reliable source of information."],
    ["keep up with", "συμβαδίζω με, παρακολουθώ", "phrasal verb", "It's hard to keep up with new technology."],
    ["invention", "εφεύρεση", "noun · verb: invent", "The printing press was an important invention."],
    ["password", "κωδικός πρόσβασης", "noun", "Never share your password with anyone."],
    ["advertisement", "διαφήμιση", "noun · σύντομα: advert, ad", "There are too many advertisements on TV."],
    ["log in", "συνδέομαι (σε λογαριασμό)", "phrasal verb · ≠ log out", "Log in with your email address and password."],
    ["privacy", "ιδιωτικότητα, προσωπικά δεδομένα", "noun", "Social media can be a threat to our privacy."],
  ]),
  topic("environment", "Environment", "Περιβάλλον", "Ρύπανση, κλίμα, προστασία της φύσης.", [
    ["pollution", "ρύπανση, μόλυνση", "noun · air / water pollution", "Air pollution is a serious problem in big cities."],
    ["recycle", "ανακυκλώνω", "verb · noun: recycling", "We recycle paper, glass and plastic."],
    ["endangered species", "είδος υπό εξαφάνιση", "noun phrase", "The panda is an endangered species."],
    ["climate change", "κλιματική αλλαγή", "noun phrase", "Climate change is causing more extreme weather."],
    ["waste", "σπαταλώ", "verb · also noun: waste = απόβλητα", "Don't waste water when you brush your teeth."],
    ["renewable energy", "ανανεώσιμη ενέργεια", "noun phrase", "Solar and wind power are forms of renewable energy."],
    ["drought", "ξηρασία", "noun", "The drought destroyed the farmers' crops."],
    ["flood", "πλημμύρα", "noun · also verb: flood", "The heavy rain caused floods in the village."],
    ["protect", "προστατεύω", "verb · protect something from something", "We must protect the forests from fires."],
    ["litter", "σκουπίδια (πεταμένα κάτω)", "uncountable noun · drop litter", "Please don't drop litter on the beach."],
    ["run out of", "ξεμένω από", "phrasal verb", "One day the world may run out of oil."],
    ["environmentally friendly", "φιλικός προς το περιβάλλον", "adjective", "Cycling is an environmentally friendly way to travel."],
  ]),
  topic("health", "Health & Lifestyle", "Υγεία και τρόπος ζωής", "Αρρώστιες, γυμναστική, διατροφή.", [
    ["recover", "αναρρώνω", "verb · recover from an illness", "It took him two weeks to recover from the flu."],
    ["symptom", "σύμπτωμα", "noun", "A high temperature is a common symptom of flu."],
    ["prescription", "συνταγή γιατρού", "noun", "You can't buy this medicine without a prescription."],
    ["get into shape", "αποκτώ φόρμα", "phrase · = get fit", "I go jogging every morning to get into shape."],
    ["balanced diet", "ισορροπημένη διατροφή", "noun phrase", "A balanced diet includes plenty of fruit and vegetables."],
    ["give up", "κόβω (μια συνήθεια), τα παρατάω", "phrasal verb · give up + -ing", "My dad gave up smoking last year."],
    ["injury", "τραυματισμός", "noun · verb: injure", "He missed the match because of a knee injury."],
    ["stressed", "αγχωμένος", "adjective · noun: stress", "I always feel stressed before exams."],
    ["cut down on", "περιορίζω, μειώνω", "phrasal verb", "You should cut down on sugar and fast food."],
    ["come down with", "αρρωσταίνω (με κάτι ελαφρύ)", "phrasal verb", "I think I'm coming down with a cold."],
    ["harmful", "βλαβερός", "adjective · harmful to something", "Smoking is harmful to your health."],
    ["work out", "γυμνάζομαι", "phrasal verb · noun: workout", "She works out at the gym three times a week."],
  ]),
  topic("travel", "Travel & Holidays", "Ταξίδια και διακοπές", "Προορισμοί, κρατήσεις, αποσκευές.", [
    ["destination", "προορισμός", "noun", "Chios is a popular holiday destination."],
    ["book", "κλείνω (εισιτήριο, δωμάτιο)", "verb · noun: booking", "We booked our ferry tickets online."],
    ["journey", "ταξίδι (η διαδρομή)", "noun · journey = η μετακίνηση, trip = η εκδρομή", "The journey from Piraeus to Chios takes about eight hours by ferry."],
    ["trip", "εκδρομή, σύντομο ταξίδι", "noun · go on a trip", "We went on a school trip to the museum."],
    ["set off", "ξεκινώ (για ταξίδι)", "phrasal verb", "We set off early in the morning to avoid the traffic."],
    ["luggage", "αποσκευές", "uncountable: χωρίς -s, much luggage", "How much luggage are you taking with you?"],
    ["accommodation", "κατάλυμα, διαμονή", "uncountable noun", "The price includes flights and accommodation."],
    ["sightseeing", "επίσκεψη στα αξιοθέατα", "noun · go sightseeing", "We went sightseeing in Rome for three days."],
    ["cancel", "ακυρώνω", "verb · noun: cancellation", "Our flight was cancelled because of the storm."],
    ["abroad", "στο εξωτερικό", "adverb · go abroad (χωρίς to)", "I'd love to study abroad one day."],
    ["crowded", "γεμάτος κόσμο", "adjective · crowded with people", "The beach was too crowded in August."],
    ["souvenir", "σουβενίρ, ενθύμιο", "noun", "I bought some souvenirs for my friends."],
  ]),
];

export function getLrnTopic(slug: string): LrnTopic | null {
  return LRN_TOPICS.find((t) => t.slug === slug) ?? null;
}
