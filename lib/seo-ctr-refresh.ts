import type { SeoSnippetOverride } from "./seo-snippet-overrides";

/**
 * CTR refresh (Nov 2026) for Greek and Turkish village, beach, event and deals
 * pages. These titles follow the formula that worked on the old WordPress /
 * Rank Math site (keyword + year + number + click word, CTR 37–46%), written
 * natively in each language.
 *
 * Dynamic tokens (resolved by lib/seo-dynamic-tokens.ts, Europe/Athens time):
 * - {{seasonYear}}   travel season year: current year Mar–Oct, next year from November
 * - {{easterYear}}   year of the next Orthodox Easter (Rocket War, Mostra)
 * - {{currentMonth}} / {{currentYear}} for pages that really change monthly (deals)
 *
 * The daily cron /api/cron/seo-dynamic-titles/ revalidates these paths so the
 * resolved year/month never freezes at the last deploy.
 *
 * Takes priority over seoSnippetOverrides and the per-language correction modules.
 */
export const seoCtrRefreshOverrides = new Map<string, SeoSnippetOverride>([
  // ── Greek: villages ─────────────────────────────────────────────
  [
    "/el/xoria-xios/",
    {
      title: "Χωριά Χίου {{seasonYear}}: Τα 9 ωραιότερα που πρέπει να δεις",
      description:
        "Πυργί, Μεστά, Ανάβατος, Λαγκάδα… Τα 9 χωριά της Χίου που αξίζουν μια μέρα, με διαδρομές και συμβουλές από ντόπιους στον Κάμπο.",
    },
  ],
  [
    "/el/xoria-xios/mesta-xios/",
    {
      title: "Μεστά Χίου {{seasonYear}}: Τι να δεις στο μεσαιωνικό χωριό",
      description:
        "Το καστροχώρι της Χίου με τα λαβυρινθικά σοκάκια: τι να δεις, πού να παρκάρεις, πόση ώρα χρειάζεσαι και τι να συνδυάσεις. Οδηγός από ντόπιους.",
    },
  ],
  [
    "/el/xoria-xios/pyrgi-xios/",
    {
      title: "Πυργί Χίου {{seasonYear}}: Το ζωγραφιστό χωριό & τι να δεις",
      description:
        "Τα ασπρόμαυρα ξυστά, τα μεσαιωνικά σοκάκια και οι κοντινές παραλίες: όλα όσα χρειάζεσαι για μια τέλεια επίσκεψη στο Πυργί Χίου.",
    },
  ],
  [
    "/el/mastichochoria-xios/",
    {
      title: "Μαστιχοχώρια Χίου {{seasonYear}}: Χωριά, μαστίχα & διαδρομή",
      description:
        "Πυργί, Μεστά, Ολύμποι, Αρμόλια και Βέσσα σε μία διαδρομή: μεσαιωνικά σοκάκια, ξυστά και η μαστίχα της Χίου. Δες πώς να τα οργανώσεις.",
    },
  ],
  [
    "/el/mesaionika-xoria-xios/",
    {
      title: "Μεσαιωνικά χωριά Χίου {{seasonYear}}: Τα καστροχώρια που αξίζουν",
      description:
        "Γιατί χτίστηκαν σαν κάστρα και πώς να ξεχωρίσεις Μεστά, Πυργί, Ολύμπους και Βέσσα. Με έτοιμη διαδρομή μίας μέρας από τον Κάμπο.",
    },
  ],
  [
    "/el/parathalassia-xoria-xios/",
    {
      title: "Παραθαλάσσια χωριά Χίου {{seasonYear}}: Λιμανάκια & ψαροταβέρνες",
      description:
        "Μικρά λιμάνια, ψαροταβέρνες δίπλα στο κύμα και όμορφες ακτογραμμές: τα παραθαλάσσια χωριά της Χίου με προτάσεις για στάσεις και εκδρομές.",
    },
  ],
  // ── Greek: beaches ──────────────────────────────────────────────
  [
    "/el/paralies-xios/",
    {
      title: "Παραλίες Χίου {{seasonYear}}: Οι 11 καλύτερες + κύμα σήμερα",
      description:
        "Δες live πού έχει κύμα σήμερα σε 26 παραλίες της Χίου και πού είναι ήρεμα, με πρόγνωση 3 ημερών. Μαύρα Βόλια, Κώμη, Αγία Δύναμη και άλλες.",
    },
  ],
  [
    "/el/paralies-xios-gia-paidia/",
    {
      title: "Παραλίες Χίου για παιδιά {{seasonYear}} | Οδηγός για οικογένειες",
      description:
        "Κώμη, Καρφάς, Λιθί και Αγία Δύναμη: άμμος, ρηχά νερά, εύκολη πρόσβαση και φαγητό κοντά. Βρες την ιδανική παραλία για τα παιδιά σου.",
    },
  ],
  [
    "/el/paralies-me-ammo-xios/",
    {
      title: "Παραλίες με άμμο στη Χίο {{seasonYear}}: Λιθί, Καρφάς, Κώμη",
      description:
        "Οι αμμώδεις παραλίες της Χίου από ντόπιους: είσοδος στη θάλασσα, πρόσβαση, παροχές και ποια να διαλέξεις ανάλογα με τον αέρα της ημέρας.",
    },
  ],
  [
    "/el/paralies-xios/paralia-mavra-volia/",
    {
      title: "Μαύρα Βόλια Χίου {{seasonYear}}: Η παραλία με τα μαύρα βότσαλα",
      description:
        "Η διάσημη ηφαιστειακή παραλία της Χίου στον Εμπορειό: πώς θα πας, συμβουλές για κολύμπι και κοντινές στάσεις. Μια παραλία που δεν θα ξεχάσεις.",
    },
  ],
  [
    "/el/paralies-xios/paralia-komi/",
    {
      title: "Παραλία Κώμη Χίου {{seasonYear}}: Άμμος, ρηχά & ξαπλώστρες",
      description:
        "Αμμουδιά, ρηχά νερά, ξαπλώστρες και εστιατόρια δίπλα στη θάλασσα: γιατί η Κώμη ταιριάζει τόσο σε οικογένειες.",
    },
  ],
  [
    "/el/paralies-xios/paralia-lithi/",
    {
      title: "Παραλία Λιθί Χίου {{seasonYear}}: Ρηχά νερά & ψαροταβέρνες",
      description:
        "Αμμουδιά, ρηχά νερά και ψαροταβέρνες πάνω στο κύμα στη δυτική Χίο. Δες πώς θα πας και πού να φας με θέα τη θάλασσα.",
    },
  ],
  [
    "/el/paralies-xios/paralia-agia-dynami/",
    {
      title: "Αγία Δύναμη Χίου {{seasonYear}}: Ο κρυφός γαλαζοπράσινος όρμος",
      description:
        "Ο μικρός γαλαζοπράσινος όρμος της νότιας Χίου: πώς θα πας, φυσική σκιά, τι να περιμένεις και χρήσιμες συμβουλές πριν ξεκινήσεις.",
    },
  ],
  // ── Greek: events & deals ───────────────────────────────────────
  [
    "/el/rouketopolemos-xios/",
    {
      title: "Ρουκετοπόλεμος Χίου Πάσχα {{easterYear}}: Πότε & πού να τον δεις",
      description:
        "Ένα από τα πιο εντυπωσιακά πασχαλινά έθιμα της Ελλάδας στον Βροντάδο: η ιστορία του, πότε γίνεται, από πού να τον παρακολουθήσεις με ασφάλεια.",
    },
  ],
  [
    "/el/festival-mostra-thymiana-xios/",
    {
      title: "Μόστρα Θυμιανών {{easterYear}}: Το αποκριάτικο έθιμο της Χίου",
      description:
        "Μουσική, χορός και παραδοσιακές στολές στα Θυμιανά: γνώρισε τη Μόστρα, το πιο ζωντανό αποκριάτικο έθιμο της Χίου, λίγα λεπτά από τον Κάμπο.",
    },
  ],
  [
    "/el/crazy-travel-deals-for-chios-hotels/",
    {
      title: "Προσφορές διαμονής Χίος {{currentMonth}} {{currentYear}} | Κλείσε απευθείας",
      description:
        "Οι προσφορές του μήνα για δωμάτια και διαμερίσματα στον Κάμπο της Χίου. Εκπτωτικοί κωδικοί και απευθείας κράτηση χωρίς προμήθεια.",
    },
  ],
  // ── Turkish: villages ───────────────────────────────────────────
  [
    "/tr/sakiz-adasi-koyleri/",
    {
      title: "Sakız Adası Köyleri {{seasonYear}}: Mutlaka Görülecek 9 Köy",
      description:
        "Desenli Pyrgi, Orta Çağ köyü Mesta, terk edilmiş Anavatos ve balık tavernalı Lagada: Sakız'ın en güzel 9 köyü, rotalar ve yerel ipuçlarıyla.",
    },
  ],
  [
    "/tr/sakiz-adasi-orta-cag-koyleri/",
    {
      title: "Sakız Adası Orta Çağ Köyleri {{seasonYear}}: Kale Köyler Rehberi",
      description:
        "Neden kale gibi inşa edildiler? Mesta, Pyrgi, Olympoi ve Vessa'yı keşfedin; Kambos'tan hazır bir günlük rota ile.",
    },
  ],
  [
    "/tr/sakiz-adasi-mastik-koyleri/",
    {
      title: "Sakız Mastik Köyleri {{seasonYear}}: Pyrgi, Mesta ve Olympoi",
      description:
        "Pyrgi, Mesta, Olympoi, Armolia ve Vessa tek rotada: Orta Çağ sokakları, xysta desenleri ve damla sakızının hikâyesi. Rotanızı planlayın.",
    },
  ],
  [
    "/tr/sakiz-adasi-sahil-koyleri/",
    {
      title: "Sakız Sahil Köyleri {{seasonYear}}: Limanlar ve Balık Tavernaları",
      description:
        "Küçük limanlar, denize sıfır balık tavernaları ve güzel kıyılar: Sakız Adası'nın sahil köyleri, mola ve günübirlik gezi önerileriyle.",
    },
  ],
  // ── Turkish: beaches ────────────────────────────────────────────
  [
    "/tr/sakiz-adasi-plajlari/",
    {
      title: "Sakız Adası Plajları {{seasonYear}}: En Güzel Plajlar Rehberi",
      description:
        "Mavra Volia, Agia Fotia, Komi, Lithi, Agia Dynami ve gizli koylar: Sakız Adası'nın en güzel plajları, ulaşım ve yerel ipuçlarıyla.",
    },
  ],
  [
    "/tr/cocuklar-icin-sakiz-adasi-plajlari/",
    {
      title: "Çocuklar İçin Sakız Plajları {{seasonYear}} | Aile Rehberi",
      description:
        "Komi, Karfas, Lithi ve Agia Dynami: kolay ulaşım, sığ deniz ve yakında yemek seçenekleri. Çocuklarınız için en uygun plajı bulun.",
    },
  ],
  [
    "/tr/sakiz-adasi-kumlu-plajlar/",
    {
      title: "Sakız Adası Kumlu Plajları {{seasonYear}}: Lithi, Karfas, Komi",
      description:
        "Altın kum ve sığ deniz: Sakız Adası'nın en güzel 3 kumlu plajı, çocuklu aileler için de ideal. Nasıl gidilir, olanaklar ve yerel öneriler.",
    },
  ],
  [
    "/tr/sakiz-adasi-plajlari/mavra-volia-plaji/",
    {
      title: "Mavra Volia Plajı {{seasonYear}}: Sakız'ın Siyah Çakıllı Plajı",
      description:
        "Emporios yakınındaki volkanik plaj: siyah çakıllar, derin mavi su ve üç koy. Nasıl gidilir ve Sakız'ın en etkileyici manzarasını kaçırmayın.",
    },
  ],
  // ── Turkish: events & deals ─────────────────────────────────────
  [
    "/tr/sakiz-adasi-roket-savasi/",
    {
      title: "Sakız Roket Savaşı Paskalya {{easterYear}}: Ne Zaman, Nerede?",
      description:
        "Paskalya gecesi Vrontados'ta iki kilise binlerce roketle birbirini hedef alır. Sakız'ın en çılgın geleneğini ne zaman ve nereden izleyeceğiniz.",
    },
  ],
  [
    "/tr/sakiz-adasi-otel-firsatlari/",
    {
      title: "Sakız Adası Otel Fırsatları {{currentMonth}} {{currentYear}} | Komisyonsuz",
      description:
        "Bu ayın fırsatları: Kambos'ta oda ve daireler için indirim kodları ve komisyonsuz direkt rezervasyon. Voulamandis House'u doğrudan ayırtın.",
    },
  ],
]);

export const seoCtrRefreshPaths = [...seoCtrRefreshOverrides.keys()];
