import type { LanguageCode } from "@/lib/languages";

/** Small legal texts used on every page. The long texts live in content/legal-pages.ts (server only). */
export type LegalUiLanguage = LanguageCode | "pl";
export type LegalPageKind = "terms" | "privacy" | "cookies";

const slugs: Record<LegalPageKind, string> = { terms: "booking-terms", privacy: "privacy-policy", cookies: "cookie-policy" };

/** Polish has no legal pages of its own, so its links open the English ones. */
export const legalPath = (kind: LegalPageKind, language: LegalUiLanguage) =>
  language === "en" || language === "pl" ? `/${slugs[kind]}/` : `/${language}/${slugs[kind]}/`;

type ConsentCopy = Record<"title" | "text" | "more" | "necessary" | "stats" | "ads" | "reject" | "accept" | "choose" | "save", string>;

export const consentCopy: Record<LegalUiLanguage, ConsentCopy> = {
  en: {
    title: "Cookies on our site",
    text: "We use only what the site needs to work. If you agree, we also use Google and Vercel tools to count visits and to measure our ads. You can change your mind at any time.",
    more: "Cookie policy",
    necessary: "Necessary: remember your choices, your chat and your plans. Always on.",
    stats: "Statistics: Google Analytics, Vercel Analytics and Speed Insights.",
    ads: "Advertising: Google Ads, to measure and show our ads. Needs statistics.",
    reject: "Reject", accept: "Accept", choose: "Choose", save: "Save my choice",
  },
  el: {
    title: "Cookies στο site μας",
    text: "Χρησιμοποιούμε μόνο όσα χρειάζεται το site για να λειτουργεί. Αν συμφωνείτε, χρησιμοποιούμε και εργαλεία της Google και της Vercel για να μετράμε τις επισκέψεις και τις διαφημίσεις μας. Μπορείτε να αλλάξετε γνώμη όποτε θέλετε.",
    more: "Πολιτική cookies",
    necessary: "Απαραίτητα: θυμούνται τις επιλογές, τη συνομιλία και τα πλάνα σας. Πάντα ενεργά.",
    stats: "Στατιστικά: Google Analytics, Vercel Analytics και Speed Insights.",
    ads: "Διαφήμιση: Google Ads, για να μετράμε και να προβάλλουμε τις διαφημίσεις μας. Χρειάζεται τα στατιστικά.",
    reject: "Απόρριψη", accept: "Αποδοχή", choose: "Επιλογή", save: "Αποθήκευση επιλογής",
  },
  fr: {
    title: "Cookies sur notre site",
    text: "Nous utilisons uniquement ce dont le site a besoin pour fonctionner. Avec votre accord, nous utilisons aussi des outils de Google et de Vercel pour compter les visites et mesurer nos publicités. Vous pouvez changer d’avis à tout moment.",
    more: "Politique de cookies",
    necessary: "Nécessaires : mémorisent vos choix, votre conversation et vos projets. Toujours actifs.",
    stats: "Statistiques : Google Analytics, Vercel Analytics et Speed Insights.",
    ads: "Publicité : Google Ads, pour mesurer et afficher nos publicités. Nécessite les statistiques.",
    reject: "Refuser", accept: "Accepter", choose: "Choisir", save: "Enregistrer mon choix",
  },
  de: {
    title: "Cookies auf unserer Website",
    text: "Wir nutzen nur, was die Website zum Funktionieren braucht. Mit Ihrer Einwilligung nutzen wir auch Dienste von Google und Vercel, um Besuche zu zählen und unsere Werbung zu messen. Sie können Ihre Meinung jederzeit ändern.",
    more: "Cookie-Richtlinie",
    necessary: "Notwendig: merkt sich Ihre Auswahl, Ihren Chat und Ihre Pläne. Immer aktiv.",
    stats: "Statistik: Google Analytics, Vercel Analytics und Speed Insights.",
    ads: "Werbung: Google Ads, um unsere Anzeigen zu messen und zu zeigen. Benötigt Statistik.",
    reject: "Ablehnen", accept: "Akzeptieren", choose: "Auswählen", save: "Auswahl speichern",
  },
  it: {
    title: "Cookie sul nostro sito",
    text: "Usiamo solo ciò che serve al funzionamento del sito. Con il tuo consenso usiamo anche strumenti di Google e Vercel per contare le visite e misurare i nostri annunci. Puoi cambiare idea in qualsiasi momento.",
    more: "Cookie policy",
    necessary: "Necessari: ricordano le tue scelte, la chat e i tuoi programmi. Sempre attivi.",
    stats: "Statistiche: Google Analytics, Vercel Analytics e Speed Insights.",
    ads: "Pubblicità: Google Ads, per misurare e mostrare i nostri annunci. Richiede le statistiche.",
    reject: "Rifiuta", accept: "Accetta", choose: "Scegli", save: "Salva la scelta",
  },
  es: {
    title: "Cookies en nuestro sitio",
    text: "Usamos solo lo que el sitio necesita para funcionar. Si está de acuerdo, usamos también herramientas de Google y Vercel para contar las visitas y medir nuestros anuncios. Puede cambiar de opinión cuando quiera.",
    more: "Política de cookies",
    necessary: "Necesarias: recuerdan sus elecciones, su chat y sus planes. Siempre activas.",
    stats: "Estadísticas: Google Analytics, Vercel Analytics y Speed Insights.",
    ads: "Publicidad: Google Ads, para medir y mostrar nuestros anuncios. Necesita las estadísticas.",
    reject: "Rechazar", accept: "Aceptar", choose: "Elegir", save: "Guardar mi elección",
  },
  tr: {
    title: "Sitemizde çerezler",
    text: "Yalnızca sitenin çalışması için gerekenleri kullanırız. Kabul ederseniz ziyaretleri saymak ve reklamlarımızı ölçmek için Google ve Vercel araçlarını da kullanırız. Kararınızı istediğiniz zaman değiştirebilirsiniz.",
    more: "Çerez politikası",
    necessary: "Gerekli: seçimlerinizi, sohbetinizi ve planlarınızı hatırlar. Her zaman açık.",
    stats: "İstatistik: Google Analytics, Vercel Analytics ve Speed Insights.",
    ads: "Reklam: reklamlarımızı ölçmek ve göstermek için Google Ads. İstatistik gerektirir.",
    reject: "Reddet", accept: "Kabul et", choose: "Seç", save: "Seçimimi kaydet",
  },
  pl: {
    title: "Pliki cookie na naszej stronie",
    text: "Używamy tylko tego, czego strona potrzebuje do działania. Za Twoją zgodą używamy też narzędzi Google i Vercel, aby liczyć wizyty i mierzyć nasze reklamy. Decyzję możesz zmienić w każdej chwili.",
    more: "Polityka cookie (po angielsku)",
    necessary: "Niezbędne: pamiętają Twoje wybory, czat i plany. Zawsze włączone.",
    stats: "Statystyka: Google Analytics, Vercel Analytics i Speed Insights.",
    ads: "Reklama: Google Ads, aby mierzyć i wyświetlać nasze reklamy. Wymaga statystyki.",
    reject: "Odrzuć", accept: "Akceptuj", choose: "Wybierz", save: "Zapisz wybór",
  },
};

export const legalLinkLabels: Record<LegalUiLanguage, { nav: string; terms: string; privacy: string; cookies: string; settings: string }> = {
  en: { nav: "Legal information", terms: "Booking, payment & cancellation terms", privacy: "Privacy policy", cookies: "Cookie policy", settings: "Cookie settings" },
  el: { nav: "Νομικές πληροφορίες", terms: "Όροι κράτησης, πληρωμής & ακύρωσης", privacy: "Πολιτική απορρήτου", cookies: "Πολιτική cookies", settings: "Ρυθμίσεις cookies" },
  fr: { nav: "Informations légales", terms: "Conditions de réservation, paiement et annulation", privacy: "Politique de confidentialité", cookies: "Politique de cookies", settings: "Paramètres des cookies" },
  de: { nav: "Rechtliche Informationen", terms: "Buchungs-, Zahlungs- und Stornobedingungen", privacy: "Datenschutzerklärung", cookies: "Cookie-Richtlinie", settings: "Cookie-Einstellungen" },
  it: { nav: "Informazioni legali", terms: "Condizioni di prenotazione, pagamento e cancellazione", privacy: "Informativa sulla privacy", cookies: "Cookie policy", settings: "Impostazioni cookie" },
  es: { nav: "Información legal", terms: "Condiciones de reserva, pago y cancelación", privacy: "Política de privacidad", cookies: "Política de cookies", settings: "Configuración de cookies" },
  tr: { nav: "Yasal bilgiler", terms: "Rezervasyon, ödeme ve iptal koşulları", privacy: "Gizlilik politikası", cookies: "Çerez politikası", settings: "Çerez ayarları" },
  pl: { nav: "Informacje prawne", terms: "Warunki rezerwacji, płatności i anulowania (EN)", privacy: "Polityka prywatności (EN)", cookies: "Polityka cookie (EN)", settings: "Ustawienia cookie" },
};

export const formNotice: Record<LegalUiLanguage, { text: string; privacy: string; terms: string }> = {
  en: { text: "How we use your details:", privacy: "Privacy policy", terms: "Booking terms" },
  el: { text: "Πώς χρησιμοποιούμε τα στοιχεία σας:", privacy: "Πολιτική απορρήτου", terms: "Όροι κράτησης" },
  fr: { text: "Comment nous utilisons vos données :", privacy: "Politique de confidentialité", terms: "Conditions de réservation" },
  de: { text: "So verwenden wir Ihre Daten:", privacy: "Datenschutzerklärung", terms: "Buchungsbedingungen" },
  it: { text: "Come usiamo i tuoi dati:", privacy: "Informativa sulla privacy", terms: "Condizioni di prenotazione" },
  es: { text: "Cómo usamos sus datos:", privacy: "Política de privacidad", terms: "Condiciones de reserva" },
  tr: { text: "Bilgilerinizi nasıl kullanıyoruz:", privacy: "Gizlilik politikası", terms: "Rezervasyon koşulları" },
  pl: { text: "Jak wykorzystujemy Twoje dane:", privacy: "Polityka prywatności (EN)", terms: "Warunki rezerwacji (EN)" },
};
