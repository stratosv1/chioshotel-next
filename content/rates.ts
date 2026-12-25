export type RatesPageData = {
  seo: {
    canonicalPath: string;
    title: string;
    description: string;
    ogImage: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    image: string;
  };
  benefits: {
    kicker: string;
    title: string;
    text: string;
    items: {
      icon: string;
      title: string;
      text: string;
    }[];
  };
  discount: {
    kicker: string;
    title: string;
    text: string;
    note: string;
  };
  booking: {
    kicker: string;
    title: string;
    text: string;
    iframeTitle: string;
  };
  seoCopy: {
    paragraphs: string[];
    links: {
      label: string;
      href: string;
    }[];
  };
};

const ratesHeroImage =
  "/images/rooms/DSC07867-1.webp";

export const ratesPageEn: RatesPageData = {
  seo: {
    canonicalPath: "/chios-hotels-rates/",
    title: "Direct Booking in Chios | Voulamandis House Rates",
    description:
      "Book directly at Voulamandis House in Chios. Check live availability, secure your room or apartment, and enjoy direct booking benefits.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Chios • Voulamandis House",
    title: "Direct Booking at the Best Rate",
    description:
      "Book your stay directly at Voulamandis House and enjoy the lowest available rates, exclusive perks, and a secure online booking experience in Chios.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Direct Booking Benefits",
    title: "Save on third-party fees!",
    text:
      "By booking directly through our website, you avoid hidden intermediary platform charges and secure a more cost-effective option for your stay.",
    items: [
      {
        icon: "🛡️",
        title: "Best Rate",
        text: "No extra third-party commissions.",
      },
      {
        icon: "⚡",
        title: "Flash Deals",
        text: "Access to exclusive special offers.",
      },
      {
        icon: "🥐",
        title: "Breakfast",
        text: "Easy option to add breakfast to your stay.",
      },
      {
        icon: "💬",
        title: "Communication",
        text: "Direct and personal assistance.",
      },
    ],
  },
  discount: {
    kicker: "Direct discount",
    title: "The longer you stay, the more you save",
    text:
      "Every direct booking gets a discount on the room price. It is applied automatically, so you do not need a code.",
    note:
      "Total discount on the room price. It does not add up with special offers; the bigger one always applies. Breakfast and accommodation tax are extra.",
  },
  booking: {
    kicker: "Secure Booking",
    title: "Complete Your Booking",
    text:
      "Check real-time availability, choose your ideal room, and book your stay at Voulamandis House quickly and securely.",
    iframeTitle: "Direct booking at Voulamandis House, Kambos Chios",
  },
  seoCopy: {
    paragraphs: [
      "If you are looking for direct booking in Chios, rooms in Kambos Chios, or a traditional and welcoming place to stay with excellent value for money, Voulamandis House is one of the most authentic accommodation choices for your stay on the island.",
      "You can also explore available travel deals and special offers, learn more about the rooms at Voulamandis House, or contact us for any additional information regarding the booking process.",
    ],
    links: [
      {
        label: "travel deals and special offers",
        href: "/best-chios-travel-deals-for-chios-hotels/",
      },
      {
        label: "the rooms at Voulamandis House",
        href: "/chios-rooms/",
      },
      {
        label: "contact us",
        href: "/voulamandis-house-contact-us-form-fill-in-the-form/",
      },
    ],
  },
};

export const ratesPageEl: RatesPageData = {
  seo: {
    canonicalPath: "/el/amesi-kratisi-voulamandis-house/",
    title: "Άμεση Κράτηση στη Χίο | Τιμές Voulamandis House",
    description:
      "Κάντε απευθείας κράτηση στο Voulamandis House στη Χίο. Δείτε διαθεσιμότητα, επιλέξτε δωμάτιο και κερδίστε direct booking πλεονεκτήματα.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Κάμπος, Χίος • Voulamandis House",
    title: "Άμεση κράτηση στην καλύτερη διαθέσιμη τιμή",
    description:
      "Κλείστε απευθείας τη διαμονή σας στο Voulamandis House και απολαύστε τις καλύτερες διαθέσιμες τιμές, αποκλειστικά προνόμια και ασφαλή online κράτηση στη Χίο.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Πλεονεκτήματα άμεσης κράτησης",
    title: "Κερδίστε από την απευθείας κράτηση!",
    text:
      "Κάνοντας κράτηση απευθείας από την ιστοσελίδα μας, αποφεύγετε επιπλέον χρεώσεις τρίτων πλατφορμών και εξασφαλίζετε μια πιο συμφέρουσα επιλογή για τη διαμονή σας.",
    items: [
      {
        icon: "🛡️",
        title: "Καλύτερη τιμή",
        text: "Χωρίς επιπλέον προμήθειες τρίτων πλατφορμών.",
      },
      {
        icon: "⚡",
        title: "Ειδικές προσφορές",
        text: "Πρόσβαση σε αποκλειστικές προσφορές.",
      },
      {
        icon: "🥐",
        title: "Πρωινό",
        text: "Εύκολη επιλογή για προσθήκη πρωινού στη διαμονή σας.",
      },
      {
        icon: "💬",
        title: "Επικοινωνία",
        text: "Άμεση και προσωπική εξυπηρέτηση.",
      },
    ],
  },
  discount: {
    kicker: "Απευθείας έκπτωση",
    title: "Όσο περισσότερο μένετε, τόσο μεγαλύτερη η έκπτωση",
    text:
      "Κάθε απευθείας κράτηση έχει έκπτωση στην τιμή του δωματίου. Μπαίνει αυτόματα, χωρίς κωδικό.",
    note:
      "Συνολική έκπτωση στην τιμή του δωματίου. Δεν προστίθεται σε ειδικές προσφορές· ισχύει πάντα η μεγαλύτερη. Πρωινό και φόρος διαμονής χρεώνονται επιπλέον.",
  },
  booking: {
    kicker: "Ασφαλής κράτηση",
    title: "Ολοκληρώστε την κράτησή σας",
    text:
      "Ελέγξτε τη διαθεσιμότητα σε πραγματικό χρόνο, επιλέξτε το ιδανικό δωμάτιο και κάντε γρήγορα και με ασφάλεια την κράτησή σας στο Voulamandis House.",
    iframeTitle: "Άμεση κράτηση στο Voulamandis House, Κάμπος Χίου",
  },
  seoCopy: {
    paragraphs: [
      "Αν αναζητάτε άμεση κράτηση στη Χίο, δωμάτια στον Κάμπο Χίου ή έναν παραδοσιακό και φιλόξενο χώρο διαμονής με πολύ καλή σχέση ποιότητας και τιμής, το Voulamandis House είναι μια αυθεντική επιλογή για τη διαμονή σας στο νησί.",
      "Μπορείτε επίσης να δείτε διαθέσιμες προσφορές, να μάθετε περισσότερα για τα δωμάτια του Voulamandis House ή να επικοινωνήσετε μαζί μας για οποιαδήποτε πληροφορία σχετικά με τη διαδικασία κράτησης.",
    ],
    links: [
      {
        label: "προσφορές διαμονής",
        href: "/el/crazy-travel-deals-for-chios-hotels/",
      },
      {
        label: "τα δωμάτια του Voulamandis House",
        href: "/el/domatia-xios/",
      },
      {
        label: "επικοινωνήστε μαζί μας",
        href: "/el/epikoinonia-voulamandis-house/",
      },
    ],
  },
};

export const ratesPageFr: RatesPageData = {
  seo: {
    canonicalPath: "/fr/tarifs-des-hotels-a-chios/",
    title: "Réservation directe à Chios | Tarifs Voulamandis House",
    description:
      "Réservez en direct à Voulamandis House à Chios. Consultez les disponibilités, choisissez votre chambre et profitez des avantages de réservation directe.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Chios • Voulamandis House",
    title: "Réservez directement au meilleur tarif",
    description:
      "Réservez votre séjour directement à Voulamandis House et profitez des meilleurs tarifs disponibles, d’avantages exclusifs et d’une réservation en ligne sécurisée à Chios.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Avantages de la réservation directe",
    title: "Économisez sur les frais des plateformes !",
    text:
      "En réservant directement sur notre site, vous évitez les frais cachés des plateformes intermédiaires et choisissez une option plus avantageuse pour votre séjour.",
    items: [
      {
        icon: "🛡️",
        title: "Meilleur tarif",
        text: "Aucune commission supplémentaire de plateforme tierce.",
      },
      {
        icon: "⚡",
        title: "Offres spéciales",
        text: "Accès à des offres exclusives.",
      },
      {
        icon: "🥐",
        title: "Petit-déjeuner",
        text: "Possibilité simple d’ajouter le petit-déjeuner à votre séjour.",
      },
      {
        icon: "💬",
        title: "Communication",
        text: "Assistance directe et personnalisée.",
      },
    ],
  },
  discount: {
    kicker: "Remise directe",
    title: "Plus vous restez, plus vous économisez",
    text:
      "Chaque réservation directe bénéficie d’une remise sur le prix de la chambre. Elle s’applique automatiquement, sans code.",
    note:
      "Remise totale sur le prix de la chambre. Elle ne se cumule pas avec les offres spéciales ; la plus forte s’applique toujours. Petit-déjeuner et taxe de séjour en sus.",
  },
  booking: {
    kicker: "Réservation sécurisée",
    title: "Finalisez votre réservation",
    text:
      "Consultez les disponibilités en temps réel, choisissez la chambre idéale et réservez votre séjour à Voulamandis House rapidement et en toute sécurité.",
    iframeTitle: "Réservation directe à Voulamandis House, Kambos Chios",
  },
  seoCopy: {
    paragraphs: [
      "Si vous recherchez une réservation directe à Chios, des chambres à Kambos Chios ou un lieu de séjour traditionnel et accueillant avec un excellent rapport qualité-prix, Voulamandis House est l’un des choix d’hébergement les plus authentiques de l’île.",
      "Vous pouvez également découvrir nos offres de voyage, en savoir plus sur les chambres de Voulamandis House ou nous contacter pour toute information complémentaire concernant la réservation.",
    ],
    links: [
      {
        label: "offres de voyage et promotions",
        href: "/fr/offres-de-voyage-pour-les-hotels-a-chios/",
      },
      {
        label: "les chambres de Voulamandis House",
        href: "/fr/chambres-a-chios/",
      },
      {
        label: "nous contacter",
        href: "/fr/contactez-nous/",
      },
    ],
  },
};

export const ratesPageDe: RatesPageData = {
  seo: {
    canonicalPath: "/de/hotelpreise-auf-der-insel-chios/",
    title: "Direktbuchung auf Chios | Preise Voulamandis House",
    description:
      "Buchen Sie direkt im Voulamandis House auf Chios. Prüfen Sie Verfügbarkeit, wählen Sie Ihr Zimmer und nutzen Sie Direktbuchungsvorteile.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Chios • Voulamandis House",
    title: "Direkt zum besten verfügbaren Preis buchen",
    description:
      "Buchen Sie Ihren Aufenthalt direkt im Voulamandis House und profitieren Sie von den besten verfügbaren Preisen, exklusiven Vorteilen und einer sicheren Online-Buchung auf Chios.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Vorteile der Direktbuchung",
    title: "Sparen Sie Gebühren von Drittanbietern!",
    text:
      "Wenn Sie direkt über unsere Website buchen, vermeiden Sie zusätzliche Gebühren von Vermittlungsplattformen und sichern sich eine kostengünstigere Option für Ihren Aufenthalt.",
    items: [
      {
        icon: "🛡️",
        title: "Bester Preis",
        text: "Keine zusätzlichen Provisionen von Drittanbietern.",
      },
      {
        icon: "⚡",
        title: "Sonderangebote",
        text: "Zugang zu exklusiven Angeboten.",
      },
      {
        icon: "🥐",
        title: "Frühstück",
        text: "Einfache Möglichkeit, Frühstück zu Ihrem Aufenthalt hinzuzufügen.",
      },
      {
        icon: "💬",
        title: "Kommunikation",
        text: "Direkte und persönliche Unterstützung.",
      },
    ],
  },
  discount: {
    kicker: "Direktrabatt",
    title: "Je länger Sie bleiben, desto mehr sparen Sie",
    text:
      "Jede Direktbuchung erhält einen Rabatt auf den Zimmerpreis. Er wird automatisch abgezogen, ganz ohne Code.",
    note:
      "Gesamtrabatt auf den Zimmerpreis. Nicht mit Sonderangeboten kombinierbar; es gilt immer der höhere Rabatt. Frühstück und Übernachtungssteuer kommen hinzu.",
  },
  booking: {
    kicker: "Sichere Buchung",
    title: "Schließen Sie Ihre Buchung ab",
    text:
      "Prüfen Sie die Verfügbarkeit in Echtzeit, wählen Sie Ihr ideales Zimmer und buchen Sie Ihren Aufenthalt im Voulamandis House schnell und sicher.",
    iframeTitle: "Direktbuchung im Voulamandis House, Kambos Chios",
  },
  seoCopy: {
    paragraphs: [
      "Wenn Sie eine Direktbuchung auf Chios, Zimmer in Kambos Chios oder eine traditionelle und gastfreundliche Unterkunft mit sehr gutem Preis-Leistungs-Verhältnis suchen, ist Voulamandis House eine der authentischsten Unterkünfte für Ihren Aufenthalt auf der Insel.",
      "Sie können außerdem verfügbare Reiseangebote entdecken, mehr über die Zimmer im Voulamandis House erfahren oder uns für weitere Informationen zum Buchungsprozess kontaktieren.",
    ],
    links: [
      {
        label: "Reiseangebote und Sonderaktionen",
        href: "/de/beste-reiseangebote-fur-chios-hotels-auf-chios/",
      },
      {
        label: "die Zimmer im Voulamandis House",
        href: "/de/chios-zimmer/",
      },
      {
        label: "Kontakt aufnehmen",
        href: "/de/kontaktieren-voulamandis-house/",
      },
    ],
  },
};

export const ratesPageIt: RatesPageData = {
  seo: {
    canonicalPath: "/it/prezzi-hotel-chios/",
    title: "Prenotazione diretta a Chios | Tariffe Voulamandis House",
    description:
      "Prenota direttamente al Voulamandis House a Chios. Controlla la disponibilità, scegli la camera e approfitta dei vantaggi della prenotazione diretta.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Chios • Voulamandis House",
    title: "Prenota direttamente alla migliore tariffa",
    description:
      "Prenota il tuo soggiorno direttamente al Voulamandis House e approfitta delle migliori tariffe disponibili, di vantaggi esclusivi e di una prenotazione online sicura a Chios.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Vantaggi della prenotazione diretta",
    title: "Risparmia sulle commissioni delle piattaforme!",
    text:
      "Prenotando direttamente dal nostro sito, eviti costi nascosti delle piattaforme intermediarie e ottieni una soluzione più conveniente per il tuo soggiorno.",
    items: [
      {
        icon: "🛡️",
        title: "Migliore tariffa",
        text: "Nessuna commissione aggiuntiva di terze parti.",
      },
      {
        icon: "⚡",
        title: "Offerte speciali",
        text: "Accesso a promozioni esclusive.",
      },
      {
        icon: "🥐",
        title: "Colazione",
        text: "Possibilità semplice di aggiungere la colazione al soggiorno.",
      },
      {
        icon: "💬",
        title: "Comunicazione",
        text: "Assistenza diretta e personale.",
      },
    ],
  },
  discount: {
    kicker: "Sconto diretto",
    title: "Più restate, più risparmiate",
    text:
      "Ogni prenotazione diretta ha uno sconto sul prezzo della camera. Si applica in automatico, senza codice.",
    note:
      "Sconto totale sul prezzo della camera. Non si somma alle offerte speciali; vale sempre il maggiore. Colazione e tassa di soggiorno escluse.",
  },
  booking: {
    kicker: "Prenotazione sicura",
    title: "Completa la tua prenotazione",
    text:
      "Controlla la disponibilità in tempo reale, scegli la camera ideale e prenota il tuo soggiorno al Voulamandis House in modo rapido e sicuro.",
    iframeTitle: "Prenotazione diretta al Voulamandis House, Kambos Chios",
  },
  seoCopy: {
    paragraphs: [
      "Se cerchi una prenotazione diretta a Chios, camere a Kambos Chios o un luogo tradizionale e accogliente dove soggiornare con un ottimo rapporto qualità-prezzo, Voulamandis House è una delle scelte più autentiche dell’isola.",
      "Puoi anche scoprire offerte di viaggio e promozioni, conoscere meglio le camere del Voulamandis House o contattarci per qualsiasi informazione sulla procedura di prenotazione.",
    ],
    links: [
      {
        label: "offerte di viaggio e promozioni",
        href: "/it/offerte-di-viaggio-hotels-chios/",
      },
      {
        label: "le camere del Voulamandis House",
        href: "/it/camere-a-chios/",
      },
      {
        label: "contattaci",
        href: "/it/contattaci-voulamandis-house/",
      },
    ],
  },
};

export const ratesPageEs: RatesPageData = {
  seo: {
    canonicalPath: "/es/los-mejores-precios-de-hotel-en-la-isla-chios/",
    title: "Reserva directa en Chios | Tarifas Voulamandis House",
    description:
      "Reserva directamente en Voulamandis House en Chios. Consulta disponibilidad, elige tu habitación y disfruta ventajas de reserva directa.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Chios • Voulamandis House",
    title: "Reserva directa al mejor precio",
    description:
      "Reserva tu estancia directamente en Voulamandis House y disfruta de las mejores tarifas disponibles, ventajas exclusivas y una reserva online segura en Chios.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Ventajas de reservar directamente",
    title: "Ahorra en comisiones de plataformas externas",
    text:
      "Al reservar directamente desde nuestra web, evitas cargos ocultos de plataformas intermediarias y consigues una opción más rentable para tu estancia.",
    items: [
      {
        icon: "🛡️",
        title: "Mejor tarifa",
        text: "Sin comisiones adicionales de terceros.",
      },
      {
        icon: "⚡",
        title: "Ofertas especiales",
        text: "Acceso a promociones exclusivas.",
      },
      {
        icon: "🥐",
        title: "Desayuno",
        text: "Opción sencilla para añadir desayuno a tu estancia.",
      },
      {
        icon: "💬",
        title: "Comunicación",
        text: "Asistencia directa y personalizada.",
      },
    ],
  },
  discount: {
    kicker: "Descuento directo",
    title: "Cuanto más se quede, más ahorra",
    text:
      "Cada reserva directa tiene un descuento sobre el precio de la habitación. Se aplica automáticamente, sin código.",
    note:
      "Descuento total sobre el precio de la habitación. No se suma a las ofertas especiales; siempre se aplica el mayor. Desayuno y tasa turística no incluidos.",
  },
  booking: {
    kicker: "Reserva segura",
    title: "Completa tu reserva",
    text:
      "Consulta la disponibilidad en tiempo real, elige la habitación ideal y reserva tu estancia en Voulamandis House de forma rápida y segura.",
    iframeTitle: "Reserva directa en Voulamandis House, Kambos Chios",
  },
  seoCopy: {
    paragraphs: [
      "Si buscas reserva directa en Chios, habitaciones en Kambos Chios o un alojamiento tradicional y acogedor con una excelente relación calidad-precio, Voulamandis House es una de las opciones más auténticas para tu estancia en la isla.",
      "También puedes explorar ofertas de viaje y promociones, conocer mejor las habitaciones de Voulamandis House o contactarnos para cualquier información adicional sobre el proceso de reserva.",
    ],
    links: [
      {
        label: "ofertas de viaje y promociones",
        href: "/es/mejores-ofertas-de-viaje-a-quios-para-hoteles-en-quios/",
      },
      {
        label: "las habitaciones de Voulamandis House",
        href: "/es/habitaciones-en-chios/",
      },
      {
        label: "contacta con nosotros",
        href: "/es/contacta-con-voulamandis-house/",
      },
    ],
  },
};

export const ratesPageTr: RatesPageData = {
  seo: {
    canonicalPath: "/tr/sakiz-adasi-rezervasyon/",
    title: "Sakız Adası Direkt Rezervasyon | Voulamandis House Fiyatları",
    description:
      "Sakız Adası’ndaki Voulamandis House için direkt rezervasyon yapın. Müsaitliği kontrol edin, odanızı seçin ve avantajlardan yararlanın.",
    ogImage: ratesHeroImage,
  },
  hero: {
    kicker: "Kambos, Sakız Adası • Voulamandis House",
    title: "En iyi fiyatla doğrudan rezervasyon",
    description:
      "Voulamandis House konaklamanızı doğrudan rezerve edin; en iyi mevcut fiyatlardan, özel avantajlardan ve Sakız Adası’nda güvenli online rezervasyondan yararlanın.",
    image: ratesHeroImage,
  },
  benefits: {
    kicker: "Direkt rezervasyon avantajları",
    title: "Aracı platform ücretlerinden tasarruf edin!",
    text:
      "Web sitemiz üzerinden doğrudan rezervasyon yaptığınızda, aracı platformların ek ücretlerinden kaçınır ve konaklamanız için daha ekonomik bir seçenek elde edersiniz.",
    items: [
      {
        icon: "🛡️",
        title: "En iyi fiyat",
        text: "Üçüncü taraf komisyonu yok.",
      },
      {
        icon: "⚡",
        title: "Özel fırsatlar",
        text: "Özel kampanyalara erişim.",
      },
      {
        icon: "🥐",
        title: "Kahvaltı",
        text: "Konaklamanıza kolayca kahvaltı ekleme seçeneği.",
      },
      {
        icon: "💬",
        title: "İletişim",
        text: "Doğrudan ve kişisel destek.",
      },
    ],
  },
  discount: {
    kicker: "Doğrudan indirim",
    title: "Ne kadar uzun kalırsanız o kadar çok kazanırsınız",
    text:
      "Her doğrudan rezervasyonda oda fiyatına indirim uygulanır. İndirim otomatiktir, kod gerekmez.",
    note:
      "Oda fiyatı üzerinden toplam indirimdir. Özel fırsatlarla birleşmez; her zaman büyük olan uygulanır. Kahvaltı ve konaklama vergisi ayrıca ücretlendirilir.",
  },
  booking: {
    kicker: "Güvenli rezervasyon",
    title: "Rezervasyonunuzu tamamlayın",
    text:
      "Canlı müsaitliği kontrol edin, size en uygun odayı seçin ve Voulamandis House konaklamanızı hızlı ve güvenli şekilde rezerve edin.",
    iframeTitle: "Voulamandis House, Kambos Sakız Adası direkt rezervasyon",
  },
  seoCopy: {
    paragraphs: [
      "Sakız Adası’nda direkt rezervasyon, Kambos bölgesinde odalar veya iyi fiyat-performans sunan geleneksel ve samimi bir konaklama arıyorsanız, Voulamandis House adadaki en otantik konaklama seçeneklerinden biridir.",
      "Ayrıca seyahat fırsatlarını ve özel teklifleri inceleyebilir, Voulamandis House odaları hakkında daha fazla bilgi alabilir veya rezervasyon süreciyle ilgili ek bilgi için bizimle iletişime geçebilirsiniz.",
    ],
    links: [
      {
        label: "seyahat fırsatları ve özel teklifler",
        href: "/tr/sakiz-adasi-otel-firsatlari/",
      },
      {
        label: "Voulamandis House odaları",
        href: "/tr/sakiz-adasi-odalari/",
      },
      {
        label: "bizimle iletişime geçin",
        href: "/tr/sakiz-adasi-otelleri-ile-iletisim/",
      },
    ],
  },
};

export const localizedRatesPages = [
  ratesPageEn,
  ratesPageEl,
  ratesPageFr,
  ratesPageDe,
  ratesPageIt,
  ratesPageEs,
  ratesPageTr,
];

export function getLocalizedRatesPageByPath(
  path: string,
): RatesPageData | undefined {
  return localizedRatesPages.find((page) => page.seo.canonicalPath === path);
}