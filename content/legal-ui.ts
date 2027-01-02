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
    text: "We use cookies to make the site work and, if you agree, for statistics and advertising. You can change your choice at any time.",
    more: "Cookie policy",
    necessary: "Necessary: to make the site work. Always on.",
    stats: "Statistics: to see how the site is used.",
    ads: "Advertising: to measure and show our ads. Needs statistics.",
    reject: "Reject", accept: "Accept", choose: "Choose", save: "Save my choice",
  },
  el: {
    title: "Cookies στο site μας",
    text: "Χρησιμοποιούμε cookies για να λειτουργεί το site και, αν συμφωνείτε, για στατιστικά και διαφήμιση. Αλλάζετε την επιλογή σας όποτε θέλετε.",
    more: "Πολιτική cookies",
    necessary: "Απαραίτητα: για να λειτουργεί το site. Πάντα ενεργά.",
    stats: "Στατιστικά: για να βλέπουμε πώς χρησιμοποιείται το site.",
    ads: "Διαφήμιση: για να μετράμε και να προβάλλουμε τις διαφημίσεις μας. Χρειάζεται τα στατιστικά.",
    reject: "Απόρριψη", accept: "Αποδοχή", choose: "Επιλογή", save: "Αποθήκευση επιλογής",
  },
  fr: {
    title: "Cookies sur notre site",
    text: "Nous utilisons des cookies pour faire fonctionner le site et, avec votre accord, pour les statistiques et la publicité. Vous pouvez modifier votre choix à tout moment.",
    more: "Politique de cookies",
    necessary: "Nécessaires : pour faire fonctionner le site. Toujours actifs.",
    stats: "Statistiques : pour voir comment le site est utilisé.",
    ads: "Publicité : pour mesurer et afficher nos annonces. Nécessite les statistiques.",
    reject: "Refuser", accept: "Accepter", choose: "Choisir", save: "Enregistrer mon choix",
  },
  de: {
    title: "Cookies auf unserer Website",
    text: "Wir verwenden Cookies, damit die Website funktioniert, und mit Ihrer Einwilligung für Statistik und Werbung. Sie können Ihre Auswahl jederzeit ändern.",
    more: "Cookie-Richtlinie",
    necessary: "Notwendig: damit die Website funktioniert. Immer aktiv.",
    stats: "Statistik: um zu sehen, wie die Website genutzt wird.",
    ads: "Werbung: um unsere Anzeigen zu messen und zu zeigen. Benötigt Statistik.",
    reject: "Ablehnen", accept: "Akzeptieren", choose: "Auswählen", save: "Auswahl speichern",
  },
  it: {
    title: "Cookie sul nostro sito",
    text: "Usiamo i cookie per far funzionare il sito e, con il tuo consenso, per statistiche e pubblicità. Puoi cambiare la tua scelta in qualsiasi momento.",
    more: "Cookie policy",
    necessary: "Necessari: per far funzionare il sito. Sempre attivi.",
    stats: "Statistiche: per vedere come viene usato il sito.",
    ads: "Pubblicità: per misurare e mostrare i nostri annunci. Richiede le statistiche.",
    reject: "Rifiuta", accept: "Accetta", choose: "Scegli", save: "Salva la scelta",
  },
  es: {
    title: "Cookies en nuestro sitio",
    text: "Usamos cookies para que el sitio funcione y, si está de acuerdo, para estadísticas y publicidad. Puede cambiar su elección cuando quiera.",
    more: "Política de cookies",
    necessary: "Necesarias: para que el sitio funcione. Siempre activas.",
    stats: "Estadísticas: para ver cómo se usa el sitio.",
    ads: "Publicidad: para medir y mostrar nuestros anuncios. Necesita las estadísticas.",
    reject: "Rechazar", accept: "Aceptar", choose: "Elegir", save: "Guardar mi elección",
  },
  tr: {
    title: "Sitemizde çerezler",
    text: "Sitenin çalışması için ve kabul ederseniz istatistik ve reklam için çerez kullanırız. Seçiminizi istediğiniz zaman değiştirebilirsiniz.",
    more: "Çerez politikası",
    necessary: "Gerekli: sitenin çalışması için. Her zaman açık.",
    stats: "İstatistik: sitenin nasıl kullanıldığını görmek için.",
    ads: "Reklam: reklamlarımızı ölçmek ve göstermek için. İstatistik gerektirir.",
    reject: "Reddet", accept: "Kabul et", choose: "Seç", save: "Seçimimi kaydet",
  },
  pl: {
    title: "Pliki cookie na naszej stronie",
    text: "Używamy plików cookie, aby strona działała, a za Twoją zgodą także do statystyki i reklamy. Wybór możesz zmienić w każdej chwili.",
    more: "Polityka cookie (po angielsku)",
    necessary: "Niezbędne: aby strona działała. Zawsze włączone.",
    stats: "Statystyka: aby zobaczyć, jak strona jest używana.",
    ads: "Reklama: aby mierzyć i wyświetlać nasze reklamy. Wymaga statystyki.",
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
