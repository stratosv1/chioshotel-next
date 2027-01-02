import type { LanguageCode } from "@/lib/languages";
import type { LegalPageKind } from "@/content/legal-ui";

/**
 * Long legal texts. Facts only. Payment methods match db/seeds/property-knowledge.json
 * ("payment-confirmation"); no charge before arrival and the cancellation policy are the owner's (2027-01-02).
 * Change them together.
 */
type Section = { title: string; text: string[]; rows?: [name: string, purpose: string, duration: string][] };
export type LegalPageCopy = { title: string; description: string; sections: Section[] };
type Shared = { updated: string; business: string; labels: Record<"name" | "address" | "phone" | "email" | "vat" | "gemi", string>; columns: [string, string, string]; settings: string };

export const legalShared: Record<LanguageCode, Shared> = {
  en: { updated: "Last updated: 2 January 2027", business: "Who we are", labels: { name: "Owner", address: "Address", phone: "Phone", email: "Email", vat: "VAT number (ΑΦΜ)", gemi: "Business registry number (ΓΕΜΗ)" }, columns: ["Name", "What it does", "How long"], settings: "Change my cookie choice" },
  el: { updated: "Τελευταία ενημέρωση: 2 Ιανουαρίου 2027", business: "Ποιοι είμαστε", labels: { name: "Επιχείρηση", address: "Διεύθυνση", phone: "Τηλέφωνο", email: "Email", vat: "ΑΦΜ", gemi: "Αριθμός ΓΕΜΗ" }, columns: ["Όνομα", "Τι κάνει", "Διάρκεια"], settings: "Αλλαγή επιλογής cookies" },
  fr: { updated: "Dernière mise à jour : 2 janvier 2027", business: "Qui nous sommes", labels: { name: "Exploitant", address: "Adresse", phone: "Téléphone", email: "E-mail", vat: "Numéro fiscal (ΑΦΜ)", gemi: "Registre du commerce (ΓΕΜΗ)" }, columns: ["Nom", "Utilité", "Durée"], settings: "Modifier mon choix de cookies" },
  de: { updated: "Zuletzt aktualisiert: 2. Januar 2027", business: "Wer wir sind", labels: { name: "Inhaber", address: "Adresse", phone: "Telefon", email: "E-Mail", vat: "Steuernummer (ΑΦΜ)", gemi: "Handelsregister (ΓΕΜΗ)" }, columns: ["Name", "Zweck", "Dauer"], settings: "Cookie-Auswahl ändern" },
  it: { updated: "Ultimo aggiornamento: 2 gennaio 2027", business: "Chi siamo", labels: { name: "Titolare", address: "Indirizzo", phone: "Telefono", email: "Email", vat: "Partita IVA (ΑΦΜ)", gemi: "Registro delle imprese (ΓΕΜΗ)" }, columns: ["Nome", "A cosa serve", "Durata"], settings: "Modifica la scelta sui cookie" },
  es: { updated: "Última actualización: 2 de enero de 2027", business: "Quiénes somos", labels: { name: "Titular", address: "Dirección", phone: "Teléfono", email: "Email", vat: "Número fiscal (ΑΦΜ)", gemi: "Registro mercantil (ΓΕΜΗ)" }, columns: ["Nombre", "Para qué sirve", "Duración"], settings: "Cambiar mi elección de cookies" },
  tr: { updated: "Son güncelleme: 2 Ocak 2027", business: "Biz kimiz", labels: { name: "İşletme sahibi", address: "Adres", phone: "Telefon", email: "E-posta", vat: "Vergi numarası (ΑΦΜ)", gemi: "Ticaret sicil numarası (ΓΕΜΗ)" }, columns: ["Ad", "Ne işe yarar", "Süre"], settings: "Çerez seçimimi değiştir" },
};

const NECESSARY = ["vh_cookie_choice_v2, vh_cookie_consent_v1", "ai_rf_session, voulamandis-room-finder-v1", "vh_day_planner_v1, chios-wonderful-day, chios-quiz-v1"] as const;
const STATS = "_ga, _ga_844GGQ1TC7";
const ADS = "_gcl_au, _gcl_ls";
const PROFILE = "vh_js_profile_markers_v1";

export const legalPages: Record<LanguageCode, Record<LegalPageKind, LegalPageCopy>> = {
  en: {
    terms: {
      title: "Booking, payment and cancellation terms",
      description: "How bookings, payments and cancellations work for direct bookings at Voulamandis House, Chios.",
      sections: [
        { title: "Your booking", text: ["These terms apply to bookings you make directly with us. Bookings through Booking.com, Expedia or another platform follow the terms shown there.", "A booking is confirmed only when you receive written confirmation from us or from our booking system. A request or a message alone is not a booking."] },
        { title: "Prices", text: ["You see the total price before you book. The climate resilience fee, a state charge per room and night, is shown separately. Breakfast is optional and is charged extra."] },
        { title: "Payment", text: ["You can pay in cash, by debit or credit card, by bank transfer or through the online booking system.", "We do not charge you before you arrive, unless a cancellation charge applies (see below). Online, you enter your card on the secure page of Beds24, our booking system, not on our site. We do not ask for a damage deposit."] },
        { title: "Cancellation", text: ["When you book directly with us you get a special discounted rate, lower than our regular price. You can cancel free of charge up to 60 days before arrival (Greek time), and you see the exact date before you book.", "Because the rate is discounted, after that date, or if you do not arrive, the full amount of the booking (100%) is charged. The same applies to bookings made less than 60 days before arrival, which have no free cancellation.", "If your plans change, write or call us. We are here to help.", "The 14-day right of withdrawal for online purchases does not apply to accommodation booked for specific dates (Greek law 2251/1994, article 3ιβ). Your other legal rights, including those for unavoidable and extraordinary circumstances, are not affected."] },
        { title: "Arrival and departure", text: ["Check-in is from 14:00 and check-out is by 11:00. Pets are not allowed."] },
        { title: "Complaints", text: ["Write or call us first and we will try to solve the problem. You can also contact the Hellenic Consumers’ Ombudsman (synigoroskatanaloti.gr), which settles disputes out of court. Greek law applies, together with any mandatory consumer protection of the country where you live."] },
      ],
    },
    privacy: {
      title: "Privacy policy",
      description: "What personal data Voulamandis House collects, why, who receives it and what your rights are.",
      sections: [
        { title: "What we collect", text: ["Bookings and requests: name, email, phone, dates, number of guests, arrival time and your message. If you book through a platform, it sends us your booking details.", "Room Finder chat: what you write, your dates and any contact details you give. An artificial intelligence service reads the messages to understand your request.", "Availability alerts, newsletter and plans sent by email: your email address, language and, for alerts, your dates.", "Security: your IP address, to stop abuse of our forms.", "Statistics and advertising: only if you agree to cookies. See the cookie policy."] },
        { title: "Why we use it", text: ["To answer you and to carry out your booking (contract).", "To issue receipts and keep the records that the law requires (legal obligation).", "To keep the site safe, improve our service and send offers to past guests (legitimate interest). Every offer has an unsubscribe link, and you can object at any time.", "For the newsletter, statistics and advertising (your consent, which you can withdraw at any time)."] },
        { title: "Who receives it", text: ["Only the services we need: Beds24 (bookings and cards), Vercel and Neon (site and database), Google and Resend (email), Anthropic (artificial intelligence), SMSAPI and WhatsApp (messages). The reviews on our home page load from Trustindex, which sees your IP address. Google Analytics and Google Ads receive data only if you agree. We also give data to public authorities when the law requires it. We do not sell your data.", "Some of these companies are in the United States. Transfers there rely on the safeguards of the GDPR, such as the EU–US Data Privacy Framework or standard contractual clauses."] },
        { title: "How long we keep it", text: ["Booking and payment records: as long as tax law requires. Messages and requests: as long as needed to serve you and to handle any claims. Availability alerts: deleted 60 days after the departure date you asked for. Newsletter: until you unsubscribe."] },
        { title: "Your rights", text: ["You can ask us for a copy of your data, its correction, deletion or transfer, or ask us to limit or stop using it. Write to us at the email above; we answer within one month.", "You can also complain to the Hellenic Data Protection Authority (dpa.gr)."] },
      ],
    },
    cookies: {
      title: "Cookie policy",
      description: "Which cookies chioshotel.gr uses, what they do and how to change your choice.",
      sections: [
        { title: "Your choice", text: ["Without your consent we use only what the site needs to work. Statistics and advertising start only if you accept them. We ask again after 12 months. You can change your choice with the button below or with “Cookie settings” at the foot of the page."] },
        { title: "Necessary", text: ["Stored by our site. No consent is needed."], rows: [[NECESSARY[0], "Remember your cookie choice", "12 months"], [NECESSARY[1], "Keep your Room Finder chat open", "Up to 24 hours"], [NECESSARY[2], "Remember the day plan or quiz you made", "Until you close the page or clear your browser data"]] },
        { title: "Statistics, only with consent", text: ["Google Analytics (Google) counts visits and clicks. Vercel Analytics and Speed Insights (Vercel) measure visits and speed without cookies. We do not send them your name, email, phone or messages."], rows: [[STATS, "Google Analytics: tell visits apart", "Up to 2 years"], [PROFILE, "Our own sample of page speed", "Until you close the page"]] },
        { title: "Advertising, only with consent", text: ["Google Ads (Google) measures whether our ads lead to visits and may show you our ads on other sites."], rows: [[ADS, "Google Ads: link a visit to an ad", "Up to 90 days"]] },
      ],
    },
  },
  el: {
    terms: {
      title: "Όροι κράτησης, πληρωμής και ακύρωσης",
      description: "Πώς γίνονται η κράτηση, η πληρωμή και η ακύρωση στις απευθείας κρατήσεις στο Voulamandis House στη Χίο.",
      sections: [
        { title: "Η κράτησή σας", text: ["Οι όροι αυτοί ισχύουν για τις κρατήσεις που κάνετε απευθείας σε εμάς. Για κρατήσεις μέσω Booking.com, Expedia ή άλλης πλατφόρμας ισχύουν οι όροι που αναφέρονται εκεί.", "Η κράτηση επιβεβαιώνεται μόνο όταν λάβετε γραπτή επιβεβαίωση από εμάς ή από το σύστημα κρατήσεων. Ένα αίτημα ή ένα μήνυμα δεν αποτελεί κράτηση."] },
        { title: "Τιμές", text: ["Βλέπετε τη συνολική τιμή πριν κάνετε κράτηση. Το τέλος ανθεκτικότητας στην κλιματική κρίση, που είναι κρατική χρέωση ανά δωμάτιο και διανυκτέρευση, αναγράφεται χωριστά. Το πρωινό είναι προαιρετικό και χρεώνεται επιπλέον."] },
        { title: "Τρόποι πληρωμής", text: ["Μπορείτε να πληρώσετε με μετρητά, χρεωστική ή πιστωτική κάρτα, τραπεζική μεταφορά ή μέσω του ηλεκτρονικού συστήματος κρατήσεων.", "Δεν σας χρεώνουμε πριν από την άφιξη, εκτός αν προκύψει χρέωση ακύρωσης (δείτε παρακάτω). Στις ηλεκτρονικές κρατήσεις, η κάρτα καταχωρίζεται στην ασφαλή σελίδα του Beds24, του συστήματος κρατήσεών μας, και όχι στο site μας. Δεν ζητάμε εγγύηση για ζημιές."] },
        { title: "Ακυρωτική πολιτική", text: ["Με την απευθείας κράτηση έχετε ειδική εκπτωτική τιμή, χαμηλότερη από την κανονική μας. Μπορείτε να ακυρώσετε δωρεάν έως και 60 ημέρες πριν από την άφιξη (ώρα Ελλάδας), και βλέπετε την ακριβή ημερομηνία πριν κάνετε κράτηση.", "Επειδή η τιμή είναι εκπτωτική, μετά από αυτή την ημερομηνία, ή αν δεν έρθετε, χρεώνεται ολόκληρο το ποσό της κράτησης (100%). Το ίδιο ισχύει για κρατήσεις που γίνονται λιγότερες από 60 ημέρες πριν από την άφιξη, οι οποίες δεν έχουν δωρεάν ακύρωση.", "Αν αλλάξουν τα σχέδιά σας, γράψτε μας ή καλέστε μας. Είμαστε εδώ για να βοηθήσουμε.", "Το δικαίωμα υπαναχώρησης 14 ημερών για αγορές από απόσταση δεν ισχύει για διαμονή σε συγκεκριμένες ημερομηνίες (ν. 2251/1994, άρθρο 3ιβ). Τα υπόλοιπα νόμιμα δικαιώματά σας, και σε αναπόφευκτες και έκτακτες περιστάσεις, δεν επηρεάζονται."] },
        { title: "Άφιξη και αναχώρηση", text: ["Η άφιξη γίνεται από τις 14:00 και η αναχώρηση έως τις 11:00. Δεν επιτρέπονται κατοικίδια."] },
        { title: "Παράπονα", text: ["Γράψτε μας ή καλέστε μας πρώτα, για να προσπαθήσουμε να λύσουμε το πρόβλημα. Μπορείτε επίσης να απευθυνθείτε στον Συνήγορο του Καταναλωτή (synigoroskatanaloti.gr) για εξωδικαστική επίλυση. Εφαρμόζεται το ελληνικό δίκαιο, μαζί με τις υποχρεωτικές διατάξεις προστασίας καταναλωτή της χώρας όπου κατοικείτε."] },
      ],
    },
    privacy: {
      title: "Πολιτική απορρήτου",
      description: "Ποια προσωπικά δεδομένα συλλέγει το Voulamandis House, γιατί, ποιοι τα λαμβάνουν και ποια δικαιώματα έχετε.",
      sections: [
        { title: "Τι συλλέγουμε", text: ["Κρατήσεις και αιτήματα: όνομα, email, τηλέφωνο, ημερομηνίες, αριθμό ατόμων, ώρα άφιξης και το μήνυμά σας. Αν κάνετε κράτηση μέσω πλατφόρμας, εκείνη μας στέλνει τα στοιχεία της κράτησης.", "Συνομιλία στο Room Finder: όσα γράφετε, τις ημερομηνίες και τα στοιχεία επικοινωνίας που δίνετε. Υπηρεσία τεχνητής νοημοσύνης διαβάζει τα μηνύματα για να καταλάβει το αίτημά σας.", "Ειδοποιήσεις διαθεσιμότητας, newsletter και προγράμματα που στέλνετε στο email σας: τη διεύθυνση email, τη γλώσσα και, για τις ειδοποιήσεις, τις ημερομηνίες σας.", "Ασφάλεια: τη διεύθυνση IP, για να αποτρέπουμε την κατάχρηση των φορμών.", "Στατιστικά και διαφήμιση: μόνο αν συμφωνήσετε στα cookies. Δείτε την πολιτική cookies."] },
        { title: "Γιατί τα χρησιμοποιούμε", text: ["Για να σας απαντήσουμε και να εκτελέσουμε την κράτησή σας (σύμβαση).", "Για να εκδίδουμε παραστατικά και να τηρούμε τα αρχεία που απαιτεί ο νόμος (νομική υποχρέωση).", "Για την ασφάλεια του site, τη βελτίωση της υπηρεσίας μας και την αποστολή προσφορών σε παλιούς πελάτες (έννομο συμφέρον). Κάθε προσφορά έχει σύνδεσμο διαγραφής και μπορείτε να αντιταχθείτε όποτε θέλετε.", "Για το newsletter, τα στατιστικά και τη διαφήμιση (συγκατάθεσή σας, που μπορείτε να ανακαλέσετε όποτε θέλετε)."] },
        { title: "Ποιοι τα λαμβάνουν", text: ["Μόνο οι υπηρεσίες που χρειαζόμαστε: Beds24 (κρατήσεις και κάρτες), Vercel και Neon (site και βάση δεδομένων), Google και Resend (email), Anthropic (τεχνητή νοημοσύνη), SMSAPI και WhatsApp (μηνύματα). Οι κριτικές στην αρχική σελίδα φορτώνονται από την Trustindex, που βλέπει τη διεύθυνση IP σας. Το Google Analytics και το Google Ads λαμβάνουν δεδομένα μόνο αν συμφωνήσετε. Δίνουμε επίσης στοιχεία στις αρχές όταν το απαιτεί ο νόμος. Δεν πουλάμε τα δεδομένα σας.", "Ορισμένες από αυτές τις εταιρείες βρίσκονται στις ΗΠΑ. Οι διαβιβάσεις εκεί βασίζονται στις εγγυήσεις του GDPR, όπως το Πλαίσιο Προστασίας Δεδομένων ΕΕ–ΗΠΑ ή οι τυποποιημένες συμβατικές ρήτρες."] },
        { title: "Πόσο καιρό τα κρατάμε", text: ["Στοιχεία κρατήσεων και πληρωμών: όσο απαιτεί η φορολογική νομοθεσία. Μηνύματα και αιτήματα: όσο χρειάζεται για να σας εξυπηρετήσουμε και για τυχόν απαιτήσεις. Ειδοποιήσεις διαθεσιμότητας: διαγράφονται 60 ημέρες μετά την ημερομηνία αναχώρησης που ζητήσατε. Newsletter: μέχρι να διαγραφείτε."] },
        { title: "Τα δικαιώματά σας", text: ["Μπορείτε να ζητήσετε αντίγραφο, διόρθωση, διαγραφή ή μεταφορά των δεδομένων σας, ή να περιορίσουμε ή να σταματήσουμε τη χρήση τους. Γράψτε μας στο παραπάνω email· απαντάμε μέσα σε έναν μήνα.", "Μπορείτε επίσης να υποβάλετε καταγγελία στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (dpa.gr)."] },
      ],
    },
    cookies: {
      title: "Πολιτική cookies",
      description: "Ποια cookies χρησιμοποιεί το chioshotel.gr, τι κάνουν και πώς αλλάζετε την επιλογή σας.",
      sections: [
        { title: "Η επιλογή σας", text: ["Χωρίς τη συγκατάθεσή σας χρησιμοποιούμε μόνο όσα χρειάζεται το site για να λειτουργεί. Τα στατιστικά και η διαφήμιση ξεκινούν μόνο αν τα αποδεχτείτε. Ρωτάμε ξανά μετά από 12 μήνες. Αλλάζετε την επιλογή σας με το κουμπί πιο κάτω ή από τις «Ρυθμίσεις cookies» στο τέλος της σελίδας."] },
        { title: "Απαραίτητα", text: ["Τα αποθηκεύει το site μας. Δεν χρειάζεται συγκατάθεση."], rows: [[NECESSARY[0], "Θυμούνται την επιλογή σας για τα cookies", "12 μήνες"], [NECESSARY[1], "Κρατούν ανοιχτή τη συνομιλία στο Room Finder", "Έως 24 ώρες"], [NECESSARY[2], "Θυμούνται το πρόγραμμα ημέρας ή το quiz σας", "Μέχρι να κλείσετε τη σελίδα ή να καθαρίσετε τα δεδομένα του browser"]] },
        { title: "Στατιστικά, μόνο με συγκατάθεση", text: ["Το Google Analytics (Google) μετρά επισκέψεις και κλικ. Τα Vercel Analytics και Speed Insights (Vercel) μετρούν επισκέψεις και ταχύτητα χωρίς cookies. Δεν τους στέλνουμε όνομα, email, τηλέφωνο ή μηνύματα."], rows: [[STATS, "Google Analytics: ξεχωρίζει τις επισκέψεις", "Έως 2 έτη"], [PROFILE, "Δικό μας δείγμα για την ταχύτητα της σελίδας", "Μέχρι να κλείσετε τη σελίδα"]] },
        { title: "Διαφήμιση, μόνο με συγκατάθεση", text: ["Το Google Ads (Google) μετρά αν οι διαφημίσεις μας φέρνουν επισκέψεις και μπορεί να σας δείξει διαφημίσεις μας σε άλλα site."], rows: [[ADS, "Google Ads: συνδέει την επίσκεψη με μια διαφήμιση", "Έως 90 ημέρες"]] },
      ],
    },
  },
  fr: {
    terms: {
      title: "Conditions de réservation, de paiement et d’annulation",
      description: "Réservation, paiement et annulation pour les réservations directes à Voulamandis House, Chios.",
      sections: [
        { title: "Votre réservation", text: ["Ces conditions s’appliquent aux réservations faites directement auprès de nous. Les réservations via Booking.com, Expedia ou une autre plateforme suivent les conditions indiquées sur celle-ci.", "Une réservation n’est confirmée que lorsque vous recevez une confirmation écrite de notre part ou de notre système de réservation. Une demande ou un message seul n’est pas une réservation."] },
        { title: "Prix", text: ["Vous voyez le prix total avant de réserver. La taxe de résilience climatique, perçue par l’État par chambre et par nuit, est indiquée séparément. Le petit-déjeuner est facultatif et facturé en supplément."] },
        { title: "Paiement", text: ["Vous pouvez payer en espèces, par carte de débit ou de crédit, par virement bancaire ou via le système de réservation en ligne.", "Nous ne vous facturons rien avant votre arrivée, sauf si des frais d’annulation s’appliquent (voir ci-dessous). En ligne, vous saisissez votre carte sur la page sécurisée de Beds24, notre système de réservation, et non sur notre site. Nous ne demandons pas de caution."] },
        { title: "Annulation", text: ["En réservant directement chez nous, vous bénéficiez d’un tarif spécial réduit, inférieur à notre prix normal. Vous pouvez annuler gratuitement jusqu’à 60 jours avant l’arrivée (heure grecque), et vous voyez la date exacte avant de réserver.", "Comme ce tarif est réduit, après cette date, ou si vous ne venez pas, le montant total de la réservation (100 %) est facturé. Il en va de même pour les réservations faites moins de 60 jours avant l’arrivée, qui n’ont pas d’annulation gratuite.", "Si vos projets changent, écrivez-nous ou appelez-nous. Nous sommes là pour vous aider.", "Le droit de rétractation de 14 jours pour les achats à distance ne s’applique pas à un hébergement réservé pour des dates précises (loi grecque 2251/1994, article 3ιβ). Vos autres droits légaux, y compris en cas de circonstances inévitables et exceptionnelles, restent inchangés."] },
        { title: "Arrivée et départ", text: ["Arrivée à partir de 14h00, départ avant 11h00. Les animaux ne sont pas admis."] },
        { title: "Réclamations", text: ["Écrivez-nous ou appelez-nous d’abord : nous chercherons une solution. Vous pouvez aussi saisir le Médiateur grec de la consommation (synigoroskatanaloti.gr), pour un règlement à l’amiable. Le droit grec s’applique, ainsi que les règles impératives de protection des consommateurs de votre pays de résidence."] },
      ],
    },
    privacy: {
      title: "Politique de confidentialité",
      description: "Quelles données personnelles Voulamandis House collecte, pourquoi, qui les reçoit et quels sont vos droits.",
      sections: [
        { title: "Ce que nous collectons", text: ["Réservations et demandes : nom, e-mail, téléphone, dates, nombre de personnes, heure d’arrivée et votre message. Si vous réservez via une plateforme, elle nous transmet les détails de la réservation.", "Chat Room Finder : ce que vous écrivez, vos dates et les coordonnées que vous donnez. Un service d’intelligence artificielle lit les messages pour comprendre votre demande.", "Alertes de disponibilité, newsletter et programmes envoyés par e-mail : votre adresse e-mail, votre langue et, pour les alertes, vos dates.", "Sécurité : votre adresse IP, pour empêcher l’abus de nos formulaires.", "Statistiques et publicité : uniquement si vous acceptez les cookies. Voir la politique de cookies."] },
        { title: "Pourquoi nous les utilisons", text: ["Pour vous répondre et exécuter votre réservation (contrat).", "Pour émettre les reçus et conserver les documents exigés par la loi (obligation légale).", "Pour la sécurité du site, l’amélioration de notre service et l’envoi d’offres à nos anciens clients (intérêt légitime). Chaque offre contient un lien de désinscription et vous pouvez vous y opposer à tout moment.", "Pour la newsletter, les statistiques et la publicité (votre consentement, que vous pouvez retirer à tout moment)."] },
        { title: "Qui les reçoit", text: ["Uniquement les services dont nous avons besoin : Beds24 (réservations et cartes), Vercel et Neon (site et base de données), Google et Resend (e-mail), Anthropic (intelligence artificielle), SMSAPI et WhatsApp (messages). Les avis de la page d’accueil sont chargés depuis Trustindex, qui voit votre adresse IP. Google Analytics et Google Ads ne reçoivent des données qu’avec votre accord. Nous transmettons aussi des données aux autorités lorsque la loi l’exige. Nous ne vendons pas vos données.", "Certaines de ces entreprises se trouvent aux États-Unis. Ces transferts reposent sur les garanties du RGPD, comme le cadre de protection des données UE–États-Unis ou les clauses contractuelles types."] },
        { title: "Combien de temps nous les gardons", text: ["Réservations et paiements : aussi longtemps que l’exige la loi fiscale. Messages et demandes : le temps nécessaire pour vous servir et traiter d’éventuelles réclamations. Alertes de disponibilité : supprimées 60 jours après la date de départ demandée. Newsletter : jusqu’à votre désinscription."] },
        { title: "Vos droits", text: ["Vous pouvez demander une copie de vos données, leur rectification, leur suppression ou leur transfert, ou nous demander d’en limiter ou d’en cesser l’utilisation. Écrivez-nous à l’adresse e-mail ci-dessus ; nous répondons dans un délai d’un mois.", "Vous pouvez aussi déposer une plainte auprès de l’autorité grecque de protection des données (dpa.gr)."] },
      ],
    },
    cookies: {
      title: "Politique de cookies",
      description: "Quels cookies chioshotel.gr utilise, à quoi ils servent et comment modifier votre choix.",
      sections: [
        { title: "Votre choix", text: ["Sans votre accord, nous utilisons uniquement ce dont le site a besoin pour fonctionner. Les statistiques et la publicité ne démarrent que si vous les acceptez. Nous reposons la question après 12 mois. Vous pouvez modifier votre choix avec le bouton ci-dessous ou avec « Paramètres des cookies » en bas de page."] },
        { title: "Nécessaires", text: ["Enregistrés par notre site. Aucun consentement n’est requis."], rows: [[NECESSARY[0], "Mémorisent votre choix de cookies", "12 mois"], [NECESSARY[1], "Gardent ouverte votre conversation Room Finder", "24 heures au plus"], [NECESSARY[2], "Mémorisent votre programme de journée ou votre quiz", "Jusqu’à la fermeture de la page ou l’effacement des données du navigateur"]] },
        { title: "Statistiques, avec votre accord", text: ["Google Analytics (Google) compte les visites et les clics. Vercel Analytics et Speed Insights (Vercel) mesurent les visites et la vitesse sans cookies. Nous ne leur envoyons ni nom, ni e-mail, ni téléphone, ni messages."], rows: [[STATS, "Google Analytics : distingue les visites", "2 ans au plus"], [PROFILE, "Notre propre échantillon de vitesse de page", "Jusqu’à la fermeture de la page"]] },
        { title: "Publicité, avec votre accord", text: ["Google Ads (Google) mesure si nos annonces amènent des visites et peut vous montrer nos annonces sur d’autres sites."], rows: [[ADS, "Google Ads : relie une visite à une annonce", "90 jours au plus"]] },
      ],
    },
  },
  de: {
    terms: {
      title: "Buchungs-, Zahlungs- und Stornobedingungen",
      description: "Buchung, Zahlung und Stornierung bei Direktbuchungen im Voulamandis House, Chios.",
      sections: [
        { title: "Ihre Buchung", text: ["Diese Bedingungen gelten für Buchungen direkt bei uns. Für Buchungen über Booking.com, Expedia oder eine andere Plattform gelten die dort genannten Bedingungen.", "Eine Buchung ist erst bestätigt, wenn Sie eine schriftliche Bestätigung von uns oder unserem Buchungssystem erhalten. Eine Anfrage oder Nachricht allein ist keine Buchung."] },
        { title: "Preise", text: ["Sie sehen den Gesamtpreis vor der Buchung. Die Klimaresilienzabgabe, eine staatliche Abgabe pro Zimmer und Nacht, wird getrennt ausgewiesen. Frühstück ist optional und wird zusätzlich berechnet."] },
        { title: "Zahlung", text: ["Sie können bar, per Debit- oder Kreditkarte, per Banküberweisung oder über das Online-Buchungssystem zahlen.", "Vor Ihrer Anreise berechnen wir nichts, außer es fallen Stornokosten an (siehe unten). Online geben Sie Ihre Karte auf der sicheren Seite von Beds24, unserem Buchungssystem, ein und nicht auf unserer Website. Eine Kaution verlangen wir nicht."] },
        { title: "Stornierung", text: ["Wenn Sie direkt bei uns buchen, erhalten Sie einen ermäßigten Sondertarif, der unter unserem regulären Preis liegt. Sie können bis 60 Tage vor der Anreise (griechische Zeit) kostenlos stornieren und sehen das genaue Datum vor der Buchung.", "Da der Tarif ermäßigt ist, wird nach diesem Datum oder bei Nichtanreise der volle Buchungsbetrag (100 %) berechnet. Dasselbe gilt für Buchungen weniger als 60 Tage vor der Anreise; für sie gibt es keine kostenlose Stornierung.", "Wenn sich Ihre Pläne ändern, schreiben Sie uns oder rufen Sie an. Wir helfen Ihnen gern.", "Das 14-tägige Widerrufsrecht für Fernabsatzkäufe gilt nicht für Unterkünfte zu bestimmten Terminen (griechisches Gesetz 2251/1994, Artikel 3ιβ). Ihre übrigen gesetzlichen Rechte, auch bei unvermeidbaren und außergewöhnlichen Umständen, bleiben unberührt."] },
        { title: "An- und Abreise", text: ["Check-in ab 14:00 Uhr, Check-out bis 11:00 Uhr. Haustiere sind nicht erlaubt."] },
        { title: "Beschwerden", text: ["Schreiben Sie uns oder rufen Sie uns zuerst an, damit wir eine Lösung finden können. Sie können sich auch an den griechischen Verbraucherombudsmann (synigoroskatanaloti.gr) wenden, der Streitfälle außergerichtlich beilegt. Es gilt griechisches Recht, zusammen mit den zwingenden Verbraucherschutzvorschriften Ihres Wohnsitzlandes."] },
      ],
    },
    privacy: {
      title: "Datenschutzerklärung",
      description: "Welche personenbezogenen Daten das Voulamandis House erhebt, warum, wer sie erhält und welche Rechte Sie haben.",
      sections: [
        { title: "Was wir erheben", text: ["Buchungen und Anfragen: Name, E-Mail, Telefon, Reisedaten, Personenzahl, Ankunftszeit und Ihre Nachricht. Bei Buchungen über eine Plattform sendet diese uns die Buchungsdaten.", "Room-Finder-Chat: was Sie schreiben, Ihre Reisedaten und angegebene Kontaktdaten. Ein Dienst für künstliche Intelligenz liest die Nachrichten, um Ihre Anfrage zu verstehen.", "Verfügbarkeitsmeldungen, Newsletter und per E-Mail gesendete Pläne: Ihre E-Mail-Adresse, Sprache und bei Meldungen Ihre Reisedaten.", "Sicherheit: Ihre IP-Adresse, um Missbrauch unserer Formulare zu verhindern.", "Statistik und Werbung: nur, wenn Sie Cookies zustimmen. Siehe Cookie-Richtlinie."] },
        { title: "Warum wir sie verwenden", text: ["Um Ihnen zu antworten und Ihre Buchung durchzuführen (Vertrag).", "Um Belege auszustellen und gesetzlich vorgeschriebene Unterlagen aufzubewahren (rechtliche Verpflichtung).", "Für die Sicherheit der Website, die Verbesserung unseres Angebots und Angebote an frühere Gäste (berechtigtes Interesse). Jedes Angebot enthält einen Abmeldelink, und Sie können jederzeit widersprechen.", "Für Newsletter, Statistik und Werbung (Ihre Einwilligung, die Sie jederzeit widerrufen können)."] },
        { title: "Wer sie erhält", text: ["Nur die Dienste, die wir brauchen: Beds24 (Buchungen und Karten), Vercel und Neon (Website und Datenbank), Google und Resend (E-Mail), Anthropic (künstliche Intelligenz), SMSAPI und WhatsApp (Nachrichten). Die Bewertungen auf der Startseite werden von Trustindex geladen; dabei wird Ihre IP-Adresse übertragen. Google Analytics und Google Ads erhalten Daten nur mit Ihrer Einwilligung. Behörden erhalten Daten, wenn das Gesetz es verlangt. Wir verkaufen Ihre Daten nicht.", "Einige dieser Unternehmen sitzen in den USA. Übermittlungen dorthin stützen sich auf die Garantien der DSGVO, etwa den EU-US-Datenschutzrahmen oder Standardvertragsklauseln."] },
        { title: "Wie lange wir sie aufbewahren", text: ["Buchungs- und Zahlungsdaten: solange das Steuerrecht es verlangt. Nachrichten und Anfragen: solange es für Ihre Betreuung und mögliche Ansprüche nötig ist. Verfügbarkeitsmeldungen: Löschung 60 Tage nach dem gewünschten Abreisedatum. Newsletter: bis Sie sich abmelden."] },
        { title: "Ihre Rechte", text: ["Sie können eine Kopie, Berichtigung, Löschung oder Übertragung Ihrer Daten verlangen oder uns auffordern, die Nutzung einzuschränken oder zu beenden. Schreiben Sie an die oben genannte E-Mail-Adresse; wir antworten innerhalb eines Monats.", "Sie können sich auch bei der griechischen Datenschutzbehörde (dpa.gr) beschweren."] },
      ],
    },
    cookies: {
      title: "Cookie-Richtlinie",
      description: "Welche Cookies chioshotel.gr verwendet, wozu sie dienen und wie Sie Ihre Auswahl ändern.",
      sections: [
        { title: "Ihre Auswahl", text: ["Ohne Ihre Einwilligung nutzen wir nur, was die Website zum Funktionieren braucht. Statistik und Werbung starten erst, wenn Sie zustimmen. Nach 12 Monaten fragen wir erneut. Ihre Auswahl ändern Sie mit der Schaltfläche unten oder über „Cookie-Einstellungen“ am Seitenende."] },
        { title: "Notwendig", text: ["Von unserer Website gespeichert. Keine Einwilligung nötig."], rows: [[NECESSARY[0], "Merken sich Ihre Cookie-Auswahl", "12 Monate"], [NECESSARY[1], "Halten Ihren Room-Finder-Chat offen", "Bis zu 24 Stunden"], [NECESSARY[2], "Merken sich Ihren Tagesplan oder Ihr Quiz", "Bis Sie die Seite schließen oder Browserdaten löschen"]] },
        { title: "Statistik, nur mit Einwilligung", text: ["Google Analytics (Google) zählt Besuche und Klicks. Vercel Analytics und Speed Insights (Vercel) messen Besuche und Geschwindigkeit ohne Cookies. Name, E-Mail, Telefon oder Nachrichten senden wir ihnen nicht."], rows: [[STATS, "Google Analytics: unterscheidet Besuche", "Bis zu 2 Jahre"], [PROFILE, "Eigene Stichprobe zur Seitengeschwindigkeit", "Bis Sie die Seite schließen"]] },
        { title: "Werbung, nur mit Einwilligung", text: ["Google Ads (Google) misst, ob unsere Anzeigen zu Besuchen führen, und kann Ihnen unsere Anzeigen auf anderen Websites zeigen."], rows: [[ADS, "Google Ads: verknüpft einen Besuch mit einer Anzeige", "Bis zu 90 Tage"]] },
      ],
    },
  },
  it: {
    terms: {
      title: "Condizioni di prenotazione, pagamento e cancellazione",
      description: "Prenotazione, pagamento e cancellazione per le prenotazioni dirette al Voulamandis House, Chios.",
      sections: [
        { title: "La tua prenotazione", text: ["Queste condizioni valgono per le prenotazioni fatte direttamente con noi. Per quelle tramite Booking.com, Expedia o altre piattaforme valgono le condizioni indicate lì.", "La prenotazione è confermata solo quando ricevi una conferma scritta da noi o dal nostro sistema di prenotazione. Una richiesta o un messaggio non sono una prenotazione."] },
        { title: "Prezzi", text: ["Vedi il prezzo totale prima di prenotare. Il contributo di resilienza climatica, dovuto allo Stato per camera e per notte, è indicato a parte. La colazione è facoltativa e si paga in più."] },
        { title: "Pagamento", text: ["Puoi pagare in contanti, con carta di debito o di credito, con bonifico bancario o tramite il sistema di prenotazione online.", "Non ti addebitiamo nulla prima dell’arrivo, salvo eventuali costi di cancellazione (vedi sotto). Online inserisci la carta sulla pagina sicura di Beds24, il nostro sistema di prenotazione, non sul nostro sito. Non chiediamo una cauzione per danni."] },
        { title: "Cancellazione", text: ["Prenotando direttamente da noi hai una tariffa speciale scontata, più bassa del nostro prezzo normale. Puoi cancellare gratuitamente fino a 60 giorni prima dell’arrivo (ora greca) e vedi la data esatta prima di prenotare.", "Poiché la tariffa è scontata, dopo questa data, o se non arrivi, viene addebitato l’intero importo della prenotazione (100%). Lo stesso vale per le prenotazioni fatte meno di 60 giorni prima dell’arrivo, che non prevedono la cancellazione gratuita.", "Se i tuoi programmi cambiano, scrivici o chiamaci. Siamo qui per aiutarti.", "Il diritto di recesso di 14 giorni per gli acquisti a distanza non si applica agli alloggi prenotati per date precise (legge greca 2251/1994, articolo 3ιβ). Gli altri tuoi diritti di legge, anche in circostanze inevitabili e straordinarie, restano invariati."] },
        { title: "Arrivo e partenza", text: ["Check-in dalle 14:00 e check-out entro le 11:00. Gli animali non sono ammessi."] },
        { title: "Reclami", text: ["Scrivici o chiamaci prima: cercheremo una soluzione. Puoi anche rivolgerti al Difensore civico dei consumatori greco (synigoroskatanaloti.gr) per una soluzione extragiudiziale. Si applica la legge greca, insieme alle norme obbligatorie a tutela dei consumatori del paese in cui vivi."] },
      ],
    },
    privacy: {
      title: "Informativa sulla privacy",
      description: "Quali dati personali raccoglie Voulamandis House, perché, chi li riceve e quali sono i tuoi diritti.",
      sections: [
        { title: "Cosa raccogliamo", text: ["Prenotazioni e richieste: nome, email, telefono, date, numero di ospiti, ora di arrivo e il tuo messaggio. Se prenoti tramite una piattaforma, questa ci invia i dati della prenotazione.", "Chat Room Finder: ciò che scrivi, le date e i contatti che fornisci. Un servizio di intelligenza artificiale legge i messaggi per capire la tua richiesta.", "Avvisi di disponibilità, newsletter e programmi inviati via email: il tuo indirizzo email, la lingua e, per gli avvisi, le date.", "Sicurezza: il tuo indirizzo IP, per impedire l’abuso dei moduli.", "Statistiche e pubblicità: solo se accetti i cookie. Vedi la cookie policy."] },
        { title: "Perché li usiamo", text: ["Per risponderti ed eseguire la prenotazione (contratto).", "Per emettere ricevute e conservare i documenti richiesti dalla legge (obbligo legale).", "Per la sicurezza del sito, il miglioramento del servizio e l’invio di offerte agli ospiti passati (legittimo interesse). Ogni offerta ha un link per cancellarsi e puoi opporti in qualsiasi momento.", "Per la newsletter, le statistiche e la pubblicità (il tuo consenso, revocabile in qualsiasi momento)."] },
        { title: "Chi li riceve", text: ["Solo i servizi di cui abbiamo bisogno: Beds24 (prenotazioni e carte), Vercel e Neon (sito e database), Google e Resend (email), Anthropic (intelligenza artificiale), SMSAPI e WhatsApp (messaggi). Le recensioni nella home page sono caricate da Trustindex, che vede il tuo indirizzo IP. Google Analytics e Google Ads ricevono dati solo con il tuo consenso. Forniamo dati anche alle autorità quando la legge lo richiede. Non vendiamo i tuoi dati.", "Alcune di queste aziende si trovano negli Stati Uniti. I trasferimenti si basano sulle garanzie del GDPR, come il quadro UE–USA per la protezione dei dati o le clausole contrattuali tipo."] },
        { title: "Per quanto tempo li conserviamo", text: ["Dati di prenotazioni e pagamenti: per il tempo richiesto dalla legge fiscale. Messaggi e richieste: per il tempo necessario ad assisterti e a gestire eventuali reclami. Avvisi di disponibilità: cancellati 60 giorni dopo la data di partenza richiesta. Newsletter: finché non ti cancelli."] },
        { title: "I tuoi diritti", text: ["Puoi chiedere una copia dei tuoi dati, la correzione, la cancellazione o il trasferimento, oppure di limitarne o interromperne l’uso. Scrivici all’email indicata sopra; rispondiamo entro un mese.", "Puoi anche presentare reclamo all’autorità greca per la protezione dei dati (dpa.gr)."] },
      ],
    },
    cookies: {
      title: "Cookie policy",
      description: "Quali cookie usa chioshotel.gr, a cosa servono e come cambiare la tua scelta.",
      sections: [
        { title: "La tua scelta", text: ["Senza il tuo consenso usiamo solo ciò che serve al funzionamento del sito. Statistiche e pubblicità partono solo se le accetti. Te lo chiediamo di nuovo dopo 12 mesi. Puoi cambiare la scelta con il pulsante qui sotto o con «Impostazioni cookie» in fondo alla pagina."] },
        { title: "Necessari", text: ["Salvati dal nostro sito. Non serve il consenso."], rows: [[NECESSARY[0], "Ricordano la tua scelta sui cookie", "12 mesi"], [NECESSARY[1], "Tengono aperta la chat Room Finder", "Fino a 24 ore"], [NECESSARY[2], "Ricordano il programma del giorno o il quiz", "Finché non chiudi la pagina o cancelli i dati del browser"]] },
        { title: "Statistiche, solo con consenso", text: ["Google Analytics (Google) conta visite e clic. Vercel Analytics e Speed Insights (Vercel) misurano visite e velocità senza cookie. Non inviamo loro nome, email, telefono o messaggi."], rows: [[STATS, "Google Analytics: distingue le visite", "Fino a 2 anni"], [PROFILE, "Nostro campione sulla velocità della pagina", "Finché non chiudi la pagina"]] },
        { title: "Pubblicità, solo con consenso", text: ["Google Ads (Google) misura se i nostri annunci portano visite e può mostrarti i nostri annunci su altri siti."], rows: [[ADS, "Google Ads: collega una visita a un annuncio", "Fino a 90 giorni"]] },
      ],
    },
  },
  es: {
    terms: {
      title: "Condiciones de reserva, pago y cancelación",
      description: "Reserva, pago y cancelación en las reservas directas de Voulamandis House, Quíos.",
      sections: [
        { title: "Su reserva", text: ["Estas condiciones se aplican a las reservas hechas directamente con nosotros. Las reservas por Booking.com, Expedia u otra plataforma siguen las condiciones indicadas allí.", "La reserva solo queda confirmada cuando recibe una confirmación escrita nuestra o de nuestro sistema de reservas. Una solicitud o un mensaje no es una reserva."] },
        { title: "Precios", text: ["Usted ve el precio total antes de reservar. La tasa de resiliencia climática, un cargo del Estado por habitación y noche, se muestra por separado. El desayuno es opcional y se cobra aparte."] },
        { title: "Pago", text: ["Puede pagar en efectivo, con tarjeta de débito o crédito, por transferencia bancaria o mediante el sistema de reservas online.", "No le cobramos nada antes de su llegada, salvo que corresponda un cargo por cancelación (véase abajo). Online, introduce su tarjeta en la página segura de Beds24, nuestro sistema de reservas, no en nuestro sitio. No pedimos depósito por daños."] },
        { title: "Cancelación", text: ["Al reservar directamente con nosotros tiene una tarifa especial con descuento, más baja que nuestro precio normal. Puede cancelar gratis hasta 60 días antes de la llegada (hora griega) y ve la fecha exacta antes de reservar.", "Como la tarifa tiene descuento, después de esa fecha, o si no se presenta, se cobra el importe total de la reserva (100 %). Lo mismo se aplica a las reservas hechas menos de 60 días antes de la llegada, que no tienen cancelación gratuita.", "Si cambian sus planes, escríbanos o llámenos. Estamos aquí para ayudarle.", "El derecho de desistimiento de 14 días para compras a distancia no se aplica al alojamiento reservado para fechas concretas (ley griega 2251/1994, artículo 3ιβ). Sus demás derechos legales, también en circunstancias inevitables y extraordinarias, no se ven afectados."] },
        { title: "Llegada y salida", text: ["Entrada a partir de las 14:00 y salida hasta las 11:00. No se admiten mascotas."] },
        { title: "Reclamaciones", text: ["Escríbanos o llámenos primero e intentaremos resolverlo. También puede acudir al Defensor del Consumidor griego (synigoroskatanaloti.gr) para una solución extrajudicial. Se aplica la ley griega, junto con las normas obligatorias de protección al consumidor del país donde usted vive."] },
      ],
    },
    privacy: {
      title: "Política de privacidad",
      description: "Qué datos personales recoge Voulamandis House, por qué, quién los recibe y cuáles son sus derechos.",
      sections: [
        { title: "Qué recogemos", text: ["Reservas y solicitudes: nombre, email, teléfono, fechas, número de huéspedes, hora de llegada y su mensaje. Si reserva por una plataforma, esta nos envía los datos de la reserva.", "Chat Room Finder: lo que escribe, sus fechas y los datos de contacto que facilite. Un servicio de inteligencia artificial lee los mensajes para entender su solicitud.", "Avisos de disponibilidad, newsletter y planes enviados por email: su dirección de email, idioma y, para los avisos, sus fechas.", "Seguridad: su dirección IP, para evitar el abuso de los formularios.", "Estadísticas y publicidad: solo si acepta las cookies. Consulte la política de cookies."] },
        { title: "Por qué los usamos", text: ["Para responderle y cumplir con su reserva (contrato).", "Para emitir recibos y conservar los registros que exige la ley (obligación legal).", "Para la seguridad del sitio, la mejora de nuestro servicio y el envío de ofertas a huéspedes anteriores (interés legítimo). Cada oferta incluye un enlace para darse de baja y puede oponerse en cualquier momento.", "Para la newsletter, las estadísticas y la publicidad (su consentimiento, que puede retirar en cualquier momento)."] },
        { title: "Quién los recibe", text: ["Solo los servicios que necesitamos: Beds24 (reservas y tarjetas), Vercel y Neon (sitio y base de datos), Google y Resend (email), Anthropic (inteligencia artificial), SMSAPI y WhatsApp (mensajes). Las opiniones de la página de inicio se cargan desde Trustindex, que ve su dirección IP. Google Analytics y Google Ads reciben datos solo si usted lo acepta. También facilitamos datos a las autoridades cuando la ley lo exige. No vendemos sus datos.", "Algunas de estas empresas están en Estados Unidos. Las transferencias se basan en las garantías del RGPD, como el Marco de Privacidad de Datos UE–EE. UU. o las cláusulas contractuales tipo."] },
        { title: "Cuánto tiempo los guardamos", text: ["Datos de reservas y pagos: el tiempo que exige la ley fiscal. Mensajes y solicitudes: el tiempo necesario para atenderle y gestionar posibles reclamaciones. Avisos de disponibilidad: se borran 60 días después de la fecha de salida solicitada. Newsletter: hasta que se dé de baja."] },
        { title: "Sus derechos", text: ["Puede pedir una copia de sus datos, su corrección, supresión o traslado, o que limitemos o dejemos de usarlos. Escríbanos al email indicado arriba; respondemos en el plazo de un mes.", "También puede reclamar ante la autoridad griega de protección de datos (dpa.gr)."] },
      ],
    },
    cookies: {
      title: "Política de cookies",
      description: "Qué cookies usa chioshotel.gr, para qué sirven y cómo cambiar su elección.",
      sections: [
        { title: "Su elección", text: ["Sin su consentimiento usamos solo lo que el sitio necesita para funcionar. Las estadísticas y la publicidad empiezan solo si las acepta. Volvemos a preguntar a los 12 meses. Puede cambiar su elección con el botón de abajo o en «Configuración de cookies» al pie de la página."] },
        { title: "Necesarias", text: ["Las guarda nuestro sitio. No hace falta consentimiento."], rows: [[NECESSARY[0], "Recuerdan su elección sobre cookies", "12 meses"], [NECESSARY[1], "Mantienen abierto su chat Room Finder", "Hasta 24 horas"], [NECESSARY[2], "Recuerdan su plan del día o su quiz", "Hasta que cierre la página o borre los datos del navegador"]] },
        { title: "Estadísticas, solo con consentimiento", text: ["Google Analytics (Google) cuenta visitas y clics. Vercel Analytics y Speed Insights (Vercel) miden visitas y velocidad sin cookies. No les enviamos nombre, email, teléfono ni mensajes."], rows: [[STATS, "Google Analytics: distingue las visitas", "Hasta 2 años"], [PROFILE, "Nuestra propia muestra de velocidad de página", "Hasta que cierre la página"]] },
        { title: "Publicidad, solo con consentimiento", text: ["Google Ads (Google) mide si nuestros anuncios traen visitas y puede mostrarle nuestros anuncios en otros sitios."], rows: [[ADS, "Google Ads: relaciona una visita con un anuncio", "Hasta 90 días"]] },
      ],
    },
  },
  tr: {
    terms: {
      title: "Rezervasyon, ödeme ve iptal koşulları",
      description: "Sakız Adası’ndaki Voulamandis House’ta doğrudan rezervasyonlar için rezervasyon, ödeme ve iptal koşulları.",
      sections: [
        { title: "Rezervasyonunuz", text: ["Bu koşullar doğrudan bizimle yaptığınız rezervasyonlar için geçerlidir. Booking.com, Expedia veya başka bir platform üzerinden yapılan rezervasyonlarda oradaki koşullar geçerlidir.", "Rezervasyon ancak bizden veya rezervasyon sistemimizden yazılı onay aldığınızda kesinleşir. Talep veya mesaj tek başına rezervasyon değildir."] },
        { title: "Fiyatlar", text: ["Toplam fiyatı rezervasyondan önce görürsünüz. Oda ve gece başına alınan devlet ücreti olan iklim krizi dayanıklılık ücreti ayrıca gösterilir. Kahvaltı isteğe bağlıdır ve ayrıca ücretlendirilir."] },
        { title: "Ödeme", text: ["Nakit, banka veya kredi kartı, banka havalesi ya da online rezervasyon sistemi ile ödeyebilirsiniz.", "İptal ücreti doğmadıkça (aşağıya bakın) varışınızdan önce ücret almayız. Online rezervasyonda kartınızı sitemize değil, rezervasyon sistemimiz Beds24’ün güvenli sayfasına girersiniz. Hasar depozitosu istemeyiz."] },
        { title: "İptal", text: ["Doğrudan bizden rezervasyon yaptığınızda normal fiyatımızdan daha düşük, özel indirimli bir fiyat alırsınız. Varıştan 60 gün öncesine kadar (Yunanistan saati) ücretsiz iptal edebilir, kesin tarihi rezervasyondan önce görebilirsiniz.", "Fiyat indirimli olduğu için bu tarihten sonra veya gelmezseniz rezervasyon tutarının tamamı (%100) tahsil edilir. Aynı durum, varışa 60 günden az kala yapılan ve ücretsiz iptal içermeyen rezervasyonlar için de geçerlidir.", "Planlarınız değişirse bize yazın veya bizi arayın. Yardımcı olmaktan memnuniyet duyarız.", "Uzaktan alışverişlerdeki 14 günlük cayma hakkı, belirli tarihler için ayrılan konaklamalarda geçerli değildir (2251/1994 sayılı Yunan yasası, madde 3ιβ). Kaçınılmaz ve olağanüstü durumlar dahil diğer yasal haklarınız etkilenmez."] },
        { title: "Giriş ve çıkış", text: ["Giriş 14:00’ten itibaren, çıkış en geç 11:00’dedir. Evcil hayvan kabul edilmez."] },
        { title: "Şikâyetler", text: ["Önce bize yazın veya bizi arayın; sorunu çözmeye çalışalım. Ayrıca anlaşmazlıkları mahkeme dışında çözen Yunanistan Tüketici Ombudsmanı’na (synigoroskatanaloti.gr) başvurabilirsiniz. Yunan hukuku ve yaşadığınız ülkenin zorunlu tüketici koruma kuralları uygulanır."] },
      ],
    },
    privacy: {
      title: "Gizlilik politikası",
      description: "Voulamandis House hangi kişisel verileri, neden toplar, kimler alır ve haklarınız nelerdir.",
      sections: [
        { title: "Neleri topluyoruz", text: ["Rezervasyon ve talepler: ad, e-posta, telefon, tarihler, kişi sayısı, varış saati ve mesajınız. Bir platform üzerinden rezervasyon yaparsanız, rezervasyon bilgilerini bize o gönderir.", "Room Finder sohbeti: yazdıklarınız, tarihleriniz ve verdiğiniz iletişim bilgileri. Talebinizi anlamak için mesajları bir yapay zekâ hizmeti okur.", "Müsaitlik bildirimleri, bülten ve e-posta ile gönderilen planlar: e-posta adresiniz, diliniz ve bildirimler için tarihleriniz.", "Güvenlik: formlarımızın kötüye kullanılmasını önlemek için IP adresiniz.", "İstatistik ve reklam: yalnızca çerezleri kabul ederseniz. Çerez politikasına bakın."] },
        { title: "Neden kullanıyoruz", text: ["Size yanıt vermek ve rezervasyonunuzu yerine getirmek için (sözleşme).", "Makbuz düzenlemek ve yasanın istediği kayıtları tutmak için (yasal yükümlülük).", "Sitenin güvenliği, hizmetimizin iyileştirilmesi ve eski misafirlere teklif göndermek için (meşru menfaat). Her teklifte abonelikten çıkma bağlantısı vardır ve istediğiniz zaman itiraz edebilirsiniz.", "Bülten, istatistik ve reklam için (istediğiniz zaman geri çekebileceğiniz onayınız)."] },
        { title: "Kimler alıyor", text: ["Yalnızca ihtiyaç duyduğumuz hizmetler: Beds24 (rezervasyon ve kartlar), Vercel ve Neon (site ve veritabanı), Google ve Resend (e-posta), Anthropic (yapay zekâ), SMSAPI ve WhatsApp (mesajlar). Ana sayfadaki yorumlar, IP adresinizi gören Trustindex’ten yüklenir. Google Analytics ve Google Ads yalnızca onay verirseniz veri alır. Yasa gerektirdiğinde resmî makamlara da bilgi veririz. Verilerinizi satmayız.", "Bu şirketlerin bazıları ABD’dedir. Oraya yapılan aktarımlar, AB–ABD Veri Gizliliği Çerçevesi veya standart sözleşme maddeleri gibi GDPR güvencelerine dayanır."] },
        { title: "Ne kadar süre saklıyoruz", text: ["Rezervasyon ve ödeme kayıtları: vergi mevzuatının gerektirdiği süre. Mesajlar ve talepler: size hizmet vermek ve olası talepleri ele almak için gereken süre. Müsaitlik bildirimleri: istediğiniz çıkış tarihinden 60 gün sonra silinir. Bülten: abonelikten çıkana kadar."] },
        { title: "Haklarınız", text: ["Verilerinizin kopyasını, düzeltilmesini, silinmesini veya aktarılmasını isteyebilir, kullanımını sınırlamamızı ya da durdurmamızı talep edebilirsiniz. Yukarıdaki e-posta adresine yazın; bir ay içinde yanıt veririz.", "Ayrıca Yunanistan Veri Koruma Kurumu’na (dpa.gr) şikâyette bulunabilirsiniz."] },
      ],
    },
    cookies: {
      title: "Çerez politikası",
      description: "chioshotel.gr hangi çerezleri kullanır, ne işe yararlar ve seçiminizi nasıl değiştirirsiniz.",
      sections: [
        { title: "Seçiminiz", text: ["Onayınız olmadan yalnızca sitenin çalışması için gerekenleri kullanırız. İstatistik ve reklam ancak kabul ederseniz başlar. 12 ay sonra yeniden sorarız. Seçiminizi aşağıdaki düğmeyle veya sayfanın altındaki “Çerez ayarları” ile değiştirebilirsiniz."] },
        { title: "Gerekli", text: ["Sitemiz tarafından saklanır. Onay gerekmez."], rows: [[NECESSARY[0], "Çerez seçiminizi hatırlar", "12 ay"], [NECESSARY[1], "Room Finder sohbetinizi açık tutar", "En fazla 24 saat"], [NECESSARY[2], "Günlük planınızı veya testinizi hatırlar", "Sayfayı kapatana veya tarayıcı verilerini silene kadar"]] },
        { title: "İstatistik, yalnızca onayla", text: ["Google Analytics (Google) ziyaretleri ve tıklamaları sayar. Vercel Analytics ve Speed Insights (Vercel) ziyaretleri ve hızı çerezsiz ölçer. Onlara ad, e-posta, telefon veya mesaj göndermeyiz."], rows: [[STATS, "Google Analytics: ziyaretleri ayırt eder", "En fazla 2 yıl"], [PROFILE, "Sayfa hızı için kendi örneğimiz", "Sayfayı kapatana kadar"]] },
        { title: "Reklam, yalnızca onayla", text: ["Google Ads (Google) reklamlarımızın ziyaret getirip getirmediğini ölçer ve reklamlarımızı başka sitelerde size gösterebilir."], rows: [[ADS, "Google Ads: bir ziyareti bir reklamla ilişkilendirir", "En fazla 90 gün"]] },
      ],
    },
  },
};
