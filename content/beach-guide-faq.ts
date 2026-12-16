/**
 * Practical notes and questions for individual beach pages, in all languages.
 * Only facts confirmed by published sources (chios.gr, discovergreece.com,
 * travel.gr, the 2026 Blue Flag list) belong here. Leave anything uncertain out.
 */

import type { WhyVisitLanguage } from "@/content/beach-why-visit";

export type BeachGuideEntry = {
  title: string;
  paragraphs: string[];
  faqTitle: string;
  faq: { question: string; answer: string }[];
};

const beachGuides: Record<string, Record<WhyVisitLanguage, BeachGuideEntry>> = {
  "mavra-volia": {
    el: {
      title: "Τι να ξέρετε πριν πάτε στα Μαύρα Βόλια",
      paragraphs: [
        "Ο πρώτος κόλπος, ο Μαύρος Γιαλός, είναι ο πιο εύκολος: αφήνετε το αυτοκίνητο και είστε σχεδόν στη θάλασσα. Από εκεί ένα πλακόστρωτο μονοπάτι δίπλα στον βράχο οδηγεί στο Φώκι, που είναι μεγαλύτερο και πιο ήσυχο. Τα νερά βαθαίνουν γρήγορα και στους δύο.",
        "Το πρωί είναι η καλύτερη ώρα. Τα μαύρα βότσαλα δεν καίνε ακόμη και έχετε ήλιο, γιατί το απόγευμα κρύβεται σχετικά νωρίς πίσω από τα ψηλά βράχια. Πάρτε παπούτσια θαλάσσης, νερό και ομπρέλα.",
      ],
      faqTitle: "Μαύρα Βόλια: συχνές ερωτήσεις",
      faq: [
        { question: "Πού παρκάρω στα Μαύρα Βόλια;", answer: "Υπάρχει πάρκινγκ στην περιοχή, κοντά στην παραλία. Από εκεί φτάνετε με τα πόδια στον πρώτο κόλπο." },
        { question: "Έχει σκιά και ομπρέλες;", answer: "Μη βασιστείτε στη φυσική σκιά, γιατί είναι λίγη. Πάρτε δική σας ομπρέλα. Για νερό και κάτι πρόχειρο υπάρχει καντίνα στη σεζόν." },
        { question: "Είναι κατάλληλη για μικρά παιδιά;", answer: "Δεν είναι η πιο εύκολη επιλογή: τα νερά βαθαίνουν γρήγορα, το έδαφος είναι βότσαλο και δεν υπάρχει ναυαγοσώστης. Για μικρά παιδιά η Κώμη, που είναι κοντά, έχει άμμο και ρηχά νερά." },
        { question: "Μπορώ να πάρω μαύρα βότσαλα για ενθύμιο;", answer: "Όχι, απαγορεύεται. Τα βότσαλα μένουν στην παραλία για να διατηρηθεί το τοπίο της." },
        { question: "Τι άλλο βλέπω κοντά;", answer: "Στο λιμανάκι του Εμπορειού θα βρείτε ψαροταβέρνες και πάνω από τον κόλπο τον αρχαιολογικό χώρο του Εμπορειού, με ωραία θέα. Στην ίδια διαδρομή χωράνε το Πυργί και το Μουσείο Μαστίχας." },
      ],
    },
    en: {
      title: "What to know before you go to Mavra Volia",
      paragraphs: [
        "The first bay, Mavros Gialos, is the easy one: you park and you are almost at the water. From there a paved path along the cliff leads to Foki, which is longer and quieter. The sea gets deep quickly at both.",
        "Morning is the best time. The black pebbles have not heated up yet and you get more sun, because in the afternoon it drops behind the high cliffs fairly early. Bring water shoes, drinking water and an umbrella.",
      ],
      faqTitle: "Mavra Volia: common questions",
      faq: [
        { question: "Where do I park at Mavra Volia?", answer: "There is parking in the area, close to the beach. From there you walk to the first bay." },
        { question: "Is there shade, and can I rent an umbrella?", answer: "Do not count on natural shade, as there is very little. Bring your own umbrella. In season a canteen sells water and snacks." },
        { question: "Is it suitable for small children?", answer: "It is not the easiest choice: the water gets deep quickly, the ground is pebbles and there is no lifeguard. Nearby Komi has sand and shallow water and suits small children better." },
        { question: "Can I take black pebbles home?", answer: "No, it is not allowed. The pebbles stay on the beach so that the landscape is preserved." },
        { question: "What else is there to see nearby?", answer: "Emporios harbour has fish taverns, and above the bay is the Emporios archaeological site, with a fine view. Pyrgi and the Mastic Museum fit into the same route." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Mavra Volia",
      paragraphs: [
        "La première crique, Mavros Gialos, est la plus accessible : on se gare et on est presque au bord de l’eau. De là, un sentier pavé longe la falaise jusqu’à Foki, plus longue et plus calme. Dans les deux cas, l’eau devient vite profonde.",
        "Le matin est le meilleur moment. Les galets noirs ne sont pas encore brûlants et on profite davantage du soleil, qui passe assez tôt derrière les hautes falaises l’après-midi. Prévoyez des chaussures d’eau, de l’eau potable et un parasol.",
      ],
      faqTitle: "Mavra Volia : questions fréquentes",
      faq: [
        { question: "Où se garer à Mavra Volia ?", answer: "Il y a un parking dans le secteur, près de la plage. De là, on rejoint la première crique à pied." },
        { question: "Y a-t-il de l’ombre et des parasols ?", answer: "Ne comptez pas sur l’ombre naturelle, elle est rare. Apportez votre parasol. En saison, une buvette vend de l’eau et de quoi grignoter." },
        { question: "La plage convient-elle aux jeunes enfants ?", answer: "Ce n’est pas le choix le plus simple : l’eau devient vite profonde, le sol est en galets et il n’y a pas de maître-nageur. Tout près, Komi offre du sable et une eau peu profonde, mieux adaptés aux petits." },
        { question: "Peut-on emporter des galets noirs ?", answer: "Non, c’est interdit. Les galets restent sur la plage afin de préserver le paysage." },
        { question: "Que voir à proximité ?", answer: "Le port d’Emporios compte des tavernes de poisson et, au-dessus de la baie, le site archéologique d’Emporios offre une belle vue. Pyrgi et le musée du Mastic se visitent sur le même trajet." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Mavra Volia",
      paragraphs: [
        "Die erste Bucht, Mavros Gialos, ist am einfachsten zu erreichen: Man parkt und ist fast schon am Wasser. Von dort führt ein gepflasterter Weg an der Felswand entlang nach Foki, der längeren und ruhigeren Bucht. In beiden wird das Wasser schnell tief.",
        "Am besten kommen Sie morgens. Dann sind die schwarzen Kiesel noch nicht heiß und Sie haben länger Sonne, denn nachmittags verschwindet sie recht früh hinter den hohen Felsen. Nehmen Sie Badeschuhe, Trinkwasser und einen Sonnenschirm mit.",
      ],
      faqTitle: "Mavra Volia: häufige Fragen",
      faq: [
        { question: "Wo parkt man am Strand Mavra Volia?", answer: "In der Gegend gibt es Parkplätze nahe am Strand. Von dort gehen Sie zu Fuß zur ersten Bucht." },
        { question: "Gibt es Schatten und Sonnenschirme?", answer: "Verlassen Sie sich nicht auf natürlichen Schatten, es gibt kaum welchen. Bringen Sie einen eigenen Schirm mit. In der Saison verkauft ein Kiosk Wasser und Snacks." },
        { question: "Eignet sich der Strand für kleine Kinder?", answer: "Er ist nicht die einfachste Wahl: Das Wasser wird schnell tief, der Boden besteht aus Kieseln und es gibt keine Badeaufsicht. Das nahe Komi hat Sand und flaches Wasser und passt für kleine Kinder besser." },
        { question: "Darf man schwarze Kiesel mitnehmen?", answer: "Nein, das ist verboten. Die Kiesel bleiben am Strand, damit die Landschaft erhalten bleibt." },
        { question: "Was gibt es in der Nähe zu sehen?", answer: "Am Hafen von Emporios gibt es Fischtavernen, und über der Bucht liegt die archäologische Stätte von Emporios mit schöner Aussicht. Pyrgi und das Mastix-Museum liegen auf derselben Route." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Mavra Volia",
      paragraphs: [
        "La prima baia, Mavros Gialos, è la più comoda: si parcheggia e si è quasi in acqua. Da lì un sentiero lastricato lungo la scogliera porta a Foki, più lunga e più tranquilla. In entrambe l’acqua diventa presto profonda.",
        "Il mattino è il momento migliore. I ciottoli neri non scottano ancora e si gode di più il sole, che nel pomeriggio scompare abbastanza presto dietro le alte scogliere. Portate scarpette da mare, acqua e un ombrellone.",
      ],
      faqTitle: "Mavra Volia: domande frequenti",
      faq: [
        { question: "Dove si parcheggia a Mavra Volia?", answer: "C’è un parcheggio in zona, vicino alla spiaggia. Da lì si raggiunge a piedi la prima baia." },
        { question: "Ci sono ombra e ombrelloni?", answer: "Non contate sull’ombra naturale, perché è poca. Portate il vostro ombrellone. In stagione un chiosco vende acqua e spuntini." },
        { question: "È adatta ai bambini piccoli?", answer: "Non è la scelta più semplice: l’acqua diventa presto profonda, il fondo è di ciottoli e non c’è il bagnino. La vicina Komi ha sabbia e acqua bassa ed è più adatta ai piccoli." },
        { question: "Posso portare via i ciottoli neri?", answer: "No, è vietato. I ciottoli restano sulla spiaggia per conservare il paesaggio." },
        { question: "Cosa c’è da vedere nei dintorni?", answer: "Al porto di Emporios ci sono taverne di pesce e sopra la baia si trova il sito archeologico di Emporios, con una bella vista. Pyrgi e il Museo del Mastice sono sullo stesso percorso." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Mavra Volia",
      paragraphs: [
        "La primera cala, Mavros Gialos, es la más cómoda: se aparca y se está casi en el agua. Desde allí un sendero empedrado junto al acantilado lleva a Foki, más larga y más tranquila. En ambas el agua se vuelve profunda enseguida.",
        "La mañana es el mejor momento. Los guijarros negros aún no queman y se aprovecha más el sol, que por la tarde se oculta bastante pronto tras los altos acantilados. Lleve escarpines, agua y sombrilla.",
      ],
      faqTitle: "Mavra Volia: preguntas frecuentes",
      faq: [
        { question: "¿Dónde se aparca en Mavra Volia?", answer: "Hay aparcamiento en la zona, cerca de la playa. Desde allí se llega a pie a la primera cala." },
        { question: "¿Hay sombra y sombrillas?", answer: "No cuente con la sombra natural, porque hay muy poca. Lleve su propia sombrilla. En temporada un quiosco vende agua y algo de picar." },
        { question: "¿Es adecuada para niños pequeños?", answer: "No es la opción más fácil: el agua se vuelve profunda enseguida, el suelo es de guijarros y no hay socorrista. La cercana Komi tiene arena y aguas poco profundas, mejor para los pequeños." },
        { question: "¿Puedo llevarme guijarros negros?", answer: "No, está prohibido. Los guijarros se quedan en la playa para conservar el paisaje." },
        { question: "¿Qué más hay cerca?", answer: "En el puerto de Emporios hay tabernas de pescado y sobre la bahía está el yacimiento arqueológico de Emporios, con buenas vistas. Pyrgi y el Museo de la Almáciga quedan en la misma ruta." },
      ],
    },
    tr: {
      title: "Mavra Volia’ya gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "İlk koy olan Mavros Gialos en kolay olanıdır: aracınızı park edersiniz ve neredeyse denizdesinizdir. Buradan kayalık boyunca uzanan taş döşeli bir patika, daha uzun ve daha sakin olan Foki’ye götürür. Her ikisinde de su çabuk derinleşir.",
        "En iyi zaman sabahtır. Siyah çakıllar henüz ısınmamıştır ve güneşten daha uzun yararlanırsınız; öğleden sonra güneş yüksek kayalıkların arkasında oldukça erken kaybolur. Deniz ayakkabısı, su ve şemsiye getirin.",
      ],
      faqTitle: "Mavra Volia: sık sorulan sorular",
      faq: [
        { question: "Mavra Volia’da nereye park edilir?", answer: "Bölgede, plajın yakınında park yeri vardır. Oradan ilk koya yürüyerek ulaşırsınız." },
        { question: "Gölge ve şemsiye var mı?", answer: "Doğal gölgeye güvenmeyin, çünkü çok azdır. Kendi şemsiyenizi getirin. Sezonda su ve atıştırmalık satan bir büfe bulunur." },
        { question: "Küçük çocuklar için uygun mu?", answer: "En kolay seçenek değildir: su çabuk derinleşir, zemin çakıldır ve cankurtaran yoktur. Yakındaki Komi kumlu ve sığ olduğu için küçük çocuklara daha uygundur." },
        { question: "Siyah çakıllardan hatıra alabilir miyim?", answer: "Hayır, yasaktır. Manzaranın korunması için çakıllar plajda kalmalıdır." },
        { question: "Yakında başka ne görülür?", answer: "Emporios limanında balık tavernaları, koyun üst tarafında ise güzel manzaralı Emporios arkeolojik alanı vardır. Pyrgi ve Sakız Müzesi de aynı rotaya sığar." },
      ],
    },
  },
  karfas: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στον Καρφά",
      paragraphs: [
        "Ο Καρφάς είναι η παραλία για όταν θέλετε λίγη οδήγηση και όλα έτοιμα. Η άμμος είναι ψιλή, τα νερά ζεσταίνονται εύκολα και μένουν ρηχά για αρκετά μέτρα. Στην ακτή υπάρχουν ξαπλώστρες, beach bars, θαλάσσια σπορ και σχολή καταδύσεων. Το 2026 πήρε Γαλάζια Σημαία.",
        "Είναι κοντά και στο αεροδρόμιο, οπότε ταιριάζει στη μέρα της άφιξης ή της αναχώρησης. Τον Ιούλιο και τον Αύγουστο έχει πολύ κόσμο, γι’ αυτό πηγαίνετε πρωί. Βλέπει ανατολικά, άρα με ανατολικό αέρα σηκώνει κύμα.",
      ],
      faqTitle: "Καρφάς: συχνές ερωτήσεις",
      faq: [
        { question: "Είναι καλός ο Καρφάς για μικρά παιδιά;", answer: "Ναι, είναι από τις πιο εύκολες παραλίες του νησιού για παιδιά: άμμος, ρηχά νερά, ναυαγοσώστης στη σεζόν και φαγητό δίπλα στη θάλασσα." },
        { question: "Πώς πάω στον Καρφά χωρίς αυτοκίνητο;", answer: "Υπάρχει τακτικό λεωφορείο από την πόλη της Χίου. Τα δρομολόγια αλλάζουν ανάλογα με την εποχή, οπότε δείτε τις ώρες πριν ξεκινήσετε." },
        { question: "Έχει σκιά ή χρειάζομαι ομπρέλα;", answer: "Φυσική σκιά δεν υπάρχει. Στα οργανωμένα τμήματα θα βρείτε ομπρέλες και ξαπλώστρες. Σε κάποια μαγαζιά η ξαπλώστρα πάει με την παραγγελία, οπότε ρωτήστε πριν καθίσετε." },
        { question: "Πόσο απέχει από το Voulamandis House;", answer: "Περίπου 7 χιλιόμετρα, δηλαδή 12–15 λεπτά με το αυτοκίνητο. Με τα πόδια είναι μακριά." },
        { question: "Είναι προσβάσιμος για άτομα με αναπηρία;", answer: "Ο επίσημος τουριστικός οδηγός της Χίου τον αναφέρει ως προσβάσιμο. Ρωτήστε όμως πριν πάτε ποιες διευκολύνσεις λειτουργούν τη συγκεκριμένη περίοδο." },
      ],
    },
    en: {
      title: "What to know before you go to Karfas",
      paragraphs: [
        "Karfas is the beach for days when you want a short drive and everything on hand. The sand is fine, and the water warms up easily and stays shallow for quite a distance. Along the shore there are sunbeds, beach bars, water sports and a diving school. It was awarded a Blue Flag in 2026.",
        "It is also close to the airport, so it works well on arrival or departure day. July and August are very busy, so go in the morning. It faces east, which means an east wind brings waves.",
      ],
      faqTitle: "Karfas: common questions",
      faq: [
        { question: "Is Karfas good for small children?", answer: "Yes, it is one of the easiest beaches on the island for children: sand, shallow water, a lifeguard in season and food right by the sea." },
        { question: "How do I get to Karfas without a car?", answer: "There is a regular bus from Chios Town. Timetables change with the season, so check the times before you set off." },
        { question: "Is there shade, or do I need an umbrella?", answer: "There is no natural shade. The organised sections have umbrellas and sunbeds. At some places the sunbed comes with your order, so ask before you sit down." },
        { question: "How far is it from Voulamandis House?", answer: "About 7 kilometres, or 12–15 minutes by car. It is too far to walk comfortably." },
        { question: "Is Karfas accessible for people with disabilities?", answer: "The official Chios tourism guide lists it as accessible. Ask before you go which facilities are running at that time of year." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Karfas",
      paragraphs: [
        "Karfas est la plage idéale quand on veut peu de route et tout sur place. Le sable est fin, l’eau se réchauffe facilement et reste peu profonde sur une bonne distance. Le long du rivage : transats, bars de plage, sports nautiques et école de plongée. Elle a reçu le Pavillon Bleu en 2026.",
        "Elle est aussi proche de l’aéroport, ce qui convient bien au jour de l’arrivée ou du départ. En juillet et en août, il y a beaucoup de monde : venez le matin. Orientée à l’est, elle a des vagues par vent d’est.",
      ],
      faqTitle: "Karfas : questions fréquentes",
      faq: [
        { question: "Karfas convient-elle aux jeunes enfants ?", answer: "Oui, c’est l’une des plages les plus faciles de l’île pour les enfants : du sable, une eau peu profonde, un maître-nageur en saison et de quoi manger au bord de la mer." },
        { question: "Comment aller à Karfas sans voiture ?", answer: "Un bus régulier part de la ville de Chios. Les horaires changent selon la saison : vérifiez-les avant de partir." },
        { question: "Y a-t-il de l’ombre ou faut-il un parasol ?", answer: "Il n’y a pas d’ombre naturelle. Les parties aménagées proposent parasols et transats. Dans certains établissements, le transat est inclus avec la consommation : demandez avant de vous installer." },
        { question: "À quelle distance se trouve Voulamandis House ?", answer: "À environ 7 kilomètres, soit 12 à 15 minutes en voiture. C’est trop loin pour y aller à pied." },
        { question: "La plage est-elle accessible aux personnes handicapées ?", answer: "Le guide touristique officiel de Chios l’indique comme accessible. Renseignez-vous avant de venir sur les équipements en service à cette période." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Karfas",
      paragraphs: [
        "Karfas ist der richtige Strand, wenn Sie wenig fahren und alles vor Ort haben möchten. Der Sand ist fein, das Wasser erwärmt sich schnell und bleibt ein gutes Stück weit flach. Am Ufer gibt es Liegen, Strandbars, Wassersport und eine Tauchschule. 2026 wurde der Strand mit der Blauen Flagge ausgezeichnet.",
        "Auch der Flughafen ist nah, daher passt Karfas gut zum An- oder Abreisetag. Im Juli und August ist es sehr voll, kommen Sie also morgens. Der Strand liegt nach Osten, bei Ostwind gibt es deshalb Wellen.",
      ],
      faqTitle: "Karfas: häufige Fragen",
      faq: [
        { question: "Ist Karfas gut für kleine Kinder?", answer: "Ja, er gehört zu den einfachsten Stränden der Insel für Kinder: Sand, flaches Wasser, in der Saison eine Badeaufsicht und Essen direkt am Meer." },
        { question: "Wie komme ich ohne Auto nach Karfas?", answer: "Von Chios-Stadt fährt regelmäßig ein Bus. Die Fahrpläne wechseln je nach Saison, sehen Sie also vorher nach." },
        { question: "Gibt es Schatten oder brauche ich einen Schirm?", answer: "Natürlichen Schatten gibt es nicht. In den bewirtschafteten Abschnitten finden Sie Schirme und Liegen. Bei manchen Lokalen gehört die Liege zur Bestellung, fragen Sie also vorher." },
        { question: "Wie weit ist es vom Voulamandis House?", answer: "Etwa 7 Kilometer, also 12–15 Minuten mit dem Auto. Zu Fuß ist es zu weit." },
        { question: "Ist Karfas barrierefrei?", answer: "Der offizielle Tourismusführer von Chios führt den Strand als zugänglich für Menschen mit Behinderung. Fragen Sie vorab, welche Einrichtungen zu Ihrer Reisezeit in Betrieb sind." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Karfas",
      paragraphs: [
        "Karfas è la spiaggia giusta quando si vuole guidare poco e avere tutto a portata di mano. La sabbia è fine, l’acqua si scalda facilmente e resta bassa per un bel tratto. Lungo la riva ci sono lettini, beach bar, sport acquatici e una scuola di immersioni. Nel 2026 ha ricevuto la Bandiera Blu.",
        "È vicina anche all’aeroporto, quindi va bene per il giorno dell’arrivo o della partenza. A luglio e agosto è molto affollata: andateci al mattino. È rivolta a est, perciò con il vento da est ci sono onde.",
      ],
      faqTitle: "Karfas: domande frequenti",
      faq: [
        { question: "Karfas è adatta ai bambini piccoli?", answer: "Sì, è una delle spiagge più facili dell’isola per i bambini: sabbia, acqua bassa, bagnino in stagione e ristoranti in riva al mare." },
        { question: "Come si arriva a Karfas senza auto?", answer: "C’è un autobus regolare dalla città di Chios. Gli orari cambiano con la stagione, quindi controllateli prima di partire." },
        { question: "C’è ombra o serve l’ombrellone?", answer: "Non c’è ombra naturale. Nei tratti attrezzati si trovano ombrelloni e lettini. In alcuni locali il lettino è compreso con la consumazione: chiedete prima di sedervi." },
        { question: "Quanto dista da Voulamandis House?", answer: "Circa 7 chilometri, cioè 12–15 minuti in auto. A piedi è troppo lontano." },
        { question: "È accessibile alle persone con disabilità?", answer: "La guida turistica ufficiale di Chios la indica come accessibile. Prima di andare, chiedete quali servizi sono attivi in quel periodo." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Karfas",
      paragraphs: [
        "Karfas es la playa ideal cuando se quiere conducir poco y tenerlo todo a mano. La arena es fina, el agua se calienta con facilidad y sigue siendo poco profunda durante un buen tramo. En la orilla hay tumbonas, bares de playa, deportes acuáticos y una escuela de buceo. En 2026 recibió la Bandera Azul.",
        "También está cerca del aeropuerto, así que encaja bien el día de llegada o de salida. En julio y agosto hay mucha gente: vaya por la mañana. Está orientada al este, por lo que con viento de levante hay olas.",
      ],
      faqTitle: "Karfas: preguntas frecuentes",
      faq: [
        { question: "¿Es buena Karfas para niños pequeños?", answer: "Sí, es una de las playas más fáciles de la isla para los niños: arena, aguas poco profundas, socorrista en temporada y comida junto al mar." },
        { question: "¿Cómo se llega a Karfas sin coche?", answer: "Hay un autobús regular desde la ciudad de Quíos. Los horarios cambian según la temporada, así que consúltelos antes de salir." },
        { question: "¿Hay sombra o necesito sombrilla?", answer: "No hay sombra natural. En las zonas organizadas hay sombrillas y tumbonas. En algunos locales la tumbona va incluida con la consumición: pregunte antes de sentarse." },
        { question: "¿A qué distancia está de Voulamandis House?", answer: "A unos 7 kilómetros, es decir, 12–15 minutos en coche. A pie queda demasiado lejos." },
        { question: "¿Es accesible para personas con discapacidad?", answer: "La guía turística oficial de Quíos la señala como accesible. Antes de ir, pregunte qué servicios funcionan en esas fechas." },
      ],
    },
    tr: {
      title: "Karfas’a gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Karfas, az araç kullanıp her şeyi elinizin altında istediğiniz günler içindir. Kumu incedir; su kolay ısınır ve epey bir mesafe boyunca sığ kalır. Kıyıda şezlonglar, plaj barları, su sporları ve bir dalış okulu vardır. 2026’da Mavi Bayrak almıştır.",
        "Havaalanına da yakın olduğu için geliş veya dönüş gününe uygundur. Temmuz ve ağustosta çok kalabalık olur, bu yüzden sabah gidin. Doğuya baktığından doğu rüzgarında dalga olur.",
      ],
      faqTitle: "Karfas: sık sorulan sorular",
      faq: [
        { question: "Karfas küçük çocuklar için uygun mu?", answer: "Evet, adanın çocuklar için en kolay plajlarından biridir: kum, sığ deniz, sezonda cankurtaran ve deniz kenarında yemek." },
        { question: "Karfas’a arabasız nasıl gidilir?", answer: "Sakız şehir merkezinden düzenli otobüs vardır. Saatler mevsime göre değişir, yola çıkmadan önce kontrol edin." },
        { question: "Gölge var mı, şemsiye gerekir mi?", answer: "Doğal gölge yoktur. Düzenli bölümlerde şemsiye ve şezlong bulunur. Bazı işletmelerde şezlong siparişe dahildir; oturmadan önce sorun." },
        { question: "Voulamandis House’a ne kadar uzak?", answer: "Yaklaşık 7 kilometre, yani arabayla 12–15 dakika. Yürümek için uzaktır." },
        { question: "Engelli erişimine uygun mu?", answer: "Sakız Adası’nın resmî turizm rehberi plajı erişilebilir olarak gösterir. Gitmeden önce o dönemde hangi olanakların açık olduğunu sorun." },
      ],
    },
  },
  komi: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στην Κώμη",
      paragraphs: [
        "Η Κώμη είναι παραλία για όλη τη μέρα. Κάνετε μπάνιο, τρώτε στον πεζόδρομο λίγα βήματα από το κύμα και ξαναγυρνάτε στη θάλασσα. Η άμμος είναι λίγο πιο χοντρή από του Καρφά και κατά τόπους έχει ψιλό βότσαλο. Τα νερά είναι ρηχά. Το 2026 πήρε Γαλάζια Σημαία.",
        "Τον Ιούλιο και τον Αύγουστο μαζεύει κόσμο, οπότε πηγαίνετε πρωί για να διαλέξετε θέση. Συνδυάζεται εύκολα με την Καλαμωτή, 6 χιλιόμετρα πιο πάνω, με τα Μαύρα Βόλια ή με το Μουσείο Μαστίχας.",
      ],
      faqTitle: "Κώμη: συχνές ερωτήσεις",
      faq: [
        { question: "Είναι καλή η Κώμη για οικογένειες με παιδιά;", answer: "Ναι. Έχει άμμο, ρηχά νερά, ναυαγοσώστη στη σεζόν και ταβέρνες δίπλα στην παραλία, οπότε δεν χρειάζεται να μετακινηθείτε για φαγητό." },
        { question: "Έχει σκιά στην παραλία;", answer: "Φυσική σκιά δεν υπάρχει. Θα βρείτε ομπρέλες και ξαπλώστρες στα οργανωμένα τμήματα. Εκτός σεζόν πάρτε δική σας ομπρέλα." },
        { question: "Πώς πάω στην Κώμη;", answer: "Από το Voulamandis House είναι περίπου 24 χιλιόμετρα, γύρω στα 30 λεπτά με το αυτοκίνητο. Υπάρχει και λεωφορείο, αλλά δείτε πρώτα τα δρομολόγια, γιατί αλλάζουν με την εποχή." },
        { question: "Κώμη ή Μαύρα Βόλια;", answer: "Η Κώμη για άμμο, ρηχά νερά και φαγητό δίπλα στη θάλασσα. Τα Μαύρα Βόλια για το τοπίο και τα βαθιά νερά. Είναι κοντά μεταξύ τους, οπότε μπορείτε να πάτε πρωί στα Μαύρα Βόλια και μετά στην Κώμη για φαγητό και μπάνιο." },
        { question: "Είναι προσβάσιμη για άτομα με αναπηρία;", answer: "Ο επίσημος τουριστικός οδηγός της Χίου την αναφέρει ως προσβάσιμη. Ρωτήστε όμως πριν πάτε ποιες διευκολύνσεις λειτουργούν τη συγκεκριμένη περίοδο." },
      ],
    },
    en: {
      title: "What to know before you go to Komi",
      paragraphs: [
        "Komi is a beach for the whole day. You swim, eat on the promenade a few steps from the waves and go back in. The sand is a little coarser than at Karfas, with fine pebbles in places, and the water is shallow. It was awarded a Blue Flag in 2026.",
        "It gets busy in July and August, so come in the morning to choose your spot. It combines easily with Kalamoti, 6 kilometres inland, with Mavra Volia or with the Mastic Museum.",
      ],
      faqTitle: "Komi: common questions",
      faq: [
        { question: "Is Komi good for families with children?", answer: "Yes. It has sand, shallow water, a lifeguard in season and taverns beside the beach, so you do not need to drive anywhere for lunch." },
        { question: "Is there shade on the beach?", answer: "There is no natural shade. The organised sections have umbrellas and sunbeds. Out of season, bring your own umbrella." },
        { question: "How do I get to Komi?", answer: "It is about 24 kilometres from Voulamandis House, around 30 minutes by car. There is also a bus, but check the timetable first because it changes with the season." },
        { question: "Komi or Mavra Volia?", answer: "Komi for sand, shallow water and food by the sea. Mavra Volia for the scenery and deep water. They are close to each other, so you can spend the morning at Mavra Volia and move on to Komi for lunch and a swim." },
        { question: "Is Komi accessible for people with disabilities?", answer: "The official Chios tourism guide lists it as accessible. Ask before you go which facilities are running at that time of year." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Komi",
      paragraphs: [
        "Komi est une plage où passer toute la journée. On se baigne, on déjeune sur la promenade à quelques pas des vagues, puis on retourne à l’eau. Le sable est un peu plus gros qu’à Karfas, avec de petits galets par endroits, et l’eau est peu profonde. Elle a reçu le Pavillon Bleu en 2026.",
        "Elle est fréquentée en juillet et en août : venez le matin pour choisir votre place. Elle se combine facilement avec Kalamoti, à 6 kilomètres dans les terres, avec Mavra Volia ou avec le musée du Mastic.",
      ],
      faqTitle: "Komi : questions fréquentes",
      faq: [
        { question: "Komi convient-elle aux familles avec enfants ?", answer: "Oui. Il y a du sable, une eau peu profonde, un maître-nageur en saison et des tavernes au bord de la plage : inutile de reprendre la voiture pour déjeuner." },
        { question: "Y a-t-il de l’ombre sur la plage ?", answer: "Il n’y a pas d’ombre naturelle. Les parties aménagées proposent parasols et transats. Hors saison, apportez votre parasol." },
        { question: "Comment aller à Komi ?", answer: "Depuis Voulamandis House, comptez environ 24 kilomètres, soit 30 minutes en voiture. Il existe aussi un bus, mais vérifiez les horaires, qui changent selon la saison." },
        { question: "Komi ou Mavra Volia ?", answer: "Komi pour le sable, l’eau peu profonde et les repas au bord de la mer. Mavra Volia pour le paysage et l’eau profonde. Elles sont proches : passez la matinée à Mavra Volia, puis allez déjeuner et nager à Komi." },
        { question: "La plage est-elle accessible aux personnes handicapées ?", answer: "Le guide touristique officiel de Chios l’indique comme accessible. Renseignez-vous avant de venir sur les équipements en service à cette période." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Komi",
      paragraphs: [
        "Komi ist ein Strand für den ganzen Tag. Man badet, isst an der Promenade wenige Schritte vom Wasser und geht wieder schwimmen. Der Sand ist etwas gröber als in Karfas, stellenweise mit feinen Kieseln, und das Wasser ist flach. 2026 wurde der Strand mit der Blauen Flagge ausgezeichnet.",
        "Im Juli und August wird es voll, kommen Sie also morgens, um sich einen Platz auszusuchen. Komi lässt sich gut mit Kalamoti, 6 Kilometer landeinwärts, mit Mavra Volia oder mit dem Mastix-Museum verbinden.",
      ],
      faqTitle: "Komi: häufige Fragen",
      faq: [
        { question: "Ist Komi gut für Familien mit Kindern?", answer: "Ja. Es gibt Sand, flaches Wasser, in der Saison eine Badeaufsicht und Tavernen direkt am Strand. Für das Mittagessen müssen Sie also nicht weiterfahren." },
        { question: "Gibt es Schatten am Strand?", answer: "Natürlichen Schatten gibt es nicht. In den bewirtschafteten Abschnitten finden Sie Schirme und Liegen. Außerhalb der Saison bringen Sie einen eigenen Schirm mit." },
        { question: "Wie komme ich nach Komi?", answer: "Vom Voulamandis House sind es etwa 24 Kilometer, rund 30 Minuten mit dem Auto. Es fährt auch ein Bus, prüfen Sie aber vorher den Fahrplan, denn er wechselt je nach Saison." },
        { question: "Komi oder Mavra Volia?", answer: "Komi für Sand, flaches Wasser und Essen am Meer. Mavra Volia für die Landschaft und tiefes Wasser. Beide liegen nah beieinander: morgens nach Mavra Volia, danach zum Essen und Baden nach Komi." },
        { question: "Ist Komi barrierefrei?", answer: "Der offizielle Tourismusführer von Chios führt den Strand als zugänglich für Menschen mit Behinderung. Fragen Sie vorab, welche Einrichtungen zu Ihrer Reisezeit in Betrieb sind." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Komi",
      paragraphs: [
        "Komi è una spiaggia per tutta la giornata. Si fa il bagno, si mangia sul lungomare a pochi passi dalle onde e si torna in acqua. La sabbia è un po’ più grossa di quella di Karfas, con ciottoli fini in alcuni punti, e l’acqua è bassa. Nel 2026 ha ricevuto la Bandiera Blu.",
        "A luglio e agosto si riempie, quindi arrivate al mattino per scegliere il posto. Si abbina facilmente a Kalamoti, 6 chilometri nell’entroterra, a Mavra Volia o al Museo del Mastice.",
      ],
      faqTitle: "Komi: domande frequenti",
      faq: [
        { question: "Komi è adatta alle famiglie con bambini?", answer: "Sì. Ha sabbia, acqua bassa, bagnino in stagione e taverne accanto alla spiaggia, quindi non serve spostarsi per il pranzo." },
        { question: "C’è ombra sulla spiaggia?", answer: "Non c’è ombra naturale. Nei tratti attrezzati si trovano ombrelloni e lettini. Fuori stagione portate il vostro ombrellone." },
        { question: "Come si arriva a Komi?", answer: "Da Voulamandis House sono circa 24 chilometri, una trentina di minuti in auto. C’è anche un autobus, ma controllate prima gli orari, perché cambiano con la stagione." },
        { question: "Komi o Mavra Volia?", answer: "Komi per la sabbia, l’acqua bassa e i pasti in riva al mare. Mavra Volia per il paesaggio e l’acqua profonda. Sono vicine: si può passare la mattina a Mavra Volia e poi andare a Komi per il pranzo e un bagno." },
        { question: "È accessibile alle persone con disabilità?", answer: "La guida turistica ufficiale di Chios la indica come accessibile. Prima di andare, chiedete quali servizi sono attivi in quel periodo." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Komi",
      paragraphs: [
        "Komi es una playa para todo el día. Uno se baña, come en el paseo a pocos pasos de las olas y vuelve al agua. La arena es algo más gruesa que en Karfas, con guijarros finos en algunos puntos, y el agua es poco profunda. En 2026 recibió la Bandera Azul.",
        "En julio y agosto se llena, así que llegue por la mañana para elegir sitio. Se combina fácilmente con Kalamoti, a 6 kilómetros hacia el interior, con Mavra Volia o con el Museo de la Almáciga.",
      ],
      faqTitle: "Komi: preguntas frecuentes",
      faq: [
        { question: "¿Es buena Komi para familias con niños?", answer: "Sí. Tiene arena, aguas poco profundas, socorrista en temporada y tabernas junto a la playa, así que no hace falta moverse para comer." },
        { question: "¿Hay sombra en la playa?", answer: "No hay sombra natural. En las zonas organizadas hay sombrillas y tumbonas. Fuera de temporada, lleve su propia sombrilla." },
        { question: "¿Cómo se llega a Komi?", answer: "Desde Voulamandis House hay unos 24 kilómetros, alrededor de 30 minutos en coche. También hay autobús, pero consulte antes los horarios, porque cambian según la temporada." },
        { question: "¿Komi o Mavra Volia?", answer: "Komi por la arena, el agua poco profunda y la comida junto al mar. Mavra Volia por el paisaje y el agua profunda. Están cerca: puede pasar la mañana en Mavra Volia y seguir a Komi para comer y bañarse." },
        { question: "¿Es accesible para personas con discapacidad?", answer: "La guía turística oficial de Quíos la señala como accesible. Antes de ir, pregunte qué servicios funcionan en esas fechas." },
      ],
    },
    tr: {
      title: "Komi’ye gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Komi bütün gün kalınacak bir plajdır. Denize girer, dalgalardan birkaç adım ötedeki yürüyüş yolunda yemek yer ve tekrar yüzersiniz. Kumu Karfas’a göre biraz daha iridir, yer yer ince çakıl vardır ve deniz sığdır. 2026’da Mavi Bayrak almıştır.",
        "Temmuz ve ağustosta kalabalık olur, yer seçmek için sabah gelin. 6 kilometre içerideki Kalamoti, Mavra Volia veya Sakız Müzesi ile kolayca birleştirilir.",
      ],
      faqTitle: "Komi: sık sorulan sorular",
      faq: [
        { question: "Komi çocuklu aileler için uygun mu?", answer: "Evet. Kumu, sığ denizi, sezonda cankurtaranı ve plajın yanında tavernaları vardır; öğle yemeği için başka yere gitmeniz gerekmez." },
        { question: "Plajda gölge var mı?", answer: "Doğal gölge yoktur. Düzenli bölümlerde şemsiye ve şezlong bulunur. Sezon dışında kendi şemsiyenizi getirin." },
        { question: "Komi’ye nasıl gidilir?", answer: "Voulamandis House’tan yaklaşık 24 kilometre, arabayla 30 dakika kadardır. Otobüs de vardır, ancak saatler mevsime göre değiştiği için önce tarifeye bakın." },
        { question: "Komi mi, Mavra Volia mı?", answer: "Kum, sığ deniz ve deniz kenarında yemek için Komi. Manzara ve derin su için Mavra Volia. Birbirlerine yakındırlar: sabah Mavra Volia’ya, ardından yemek ve yüzmek için Komi’ye gidebilirsiniz." },
        { question: "Engelli erişimine uygun mu?", answer: "Sakız Adası’nın resmî turizm rehberi plajı erişilebilir olarak gösterir. Gitmeden önce o dönemde hangi olanakların açık olduğunu sorun." },
      ],
    },
  },
  "agia-fotia": {
    el: {
      title: "Τι να ξέρετε πριν πάτε στην Αγία Φωτιά",
      paragraphs: [
        "Η Αγία Φωτιά είναι η κοντινή παραλία για όσους προτιμούν βότσαλο αντί για άμμο. Έχει beach bars, ξαπλώστρες, ταβέρνες και μίνι μάρκετ, οπότε δεν χρειάζεται να κουβαλήσετε πολλά. Το 2026 πήρε Γαλάζια Σημαία.",
        "Βλέπει νοτιοανατολικά, γι’ αυτό με βοριά μένει συνήθως ήρεμη, ενώ με ανατολικό ή νοτιοανατολικό αέρα σηκώνει κύμα. Τον Ιούλιο και τον Αύγουστο έχει κόσμο: πηγαίνετε πρωί. Τα παπούτσια θαλάσσης βοηθούν στο βότσαλο.",
      ],
      faqTitle: "Αγία Φωτιά: συχνές ερωτήσεις",
      faq: [
        { question: "Πόσο απέχει η Αγία Φωτιά από το Voulamandis House;", answer: "Περίπου 10 χιλιόμετρα, δηλαδή 15–20 λεπτά με το αυτοκίνητο. Είναι από τις πιο κοντινές παραλίες στον Κάμπο." },
        { question: "Υπάρχει πάρκινγκ;", answer: "Ναι, υπάρχει χώρος κοντά στην παραλία. Τον Ιούλιο και τον Αύγουστο οι θέσεις λιγοστεύουν, οπότε είναι καλύτερα να πάτε νωρίς." },
        { question: "Πάει λεωφορείο στην Αγία Φωτιά;", answer: "Ναι, υπάρχει λεωφορείο από την πόλη της Χίου. Τα δρομολόγια αλλάζουν με την εποχή, γι’ αυτό δείτε πρώτα τις ώρες." },
        { question: "Είναι κατάλληλη για παιδιά;", answer: "Ναι, αν τα παιδιά είναι άνετα στο βότσαλο. Έχει ναυαγοσώστη στη σεζόν και φαγητό δίπλα. Για πολύ μικρά παιδιά ο Καρφάς, με άμμο και ρηχά νερά, είναι πιο εύκολος." },
        { question: "Αγία Φωτιά ή Αγία Φωτεινή;", answer: "Είναι το ίδιο μέρος. Το επίσημο όνομα είναι Αγία Φωτεινή, αλλά οι Χιώτες τη λένε Αγία Φωτιά." },
      ],
    },
    en: {
      title: "What to know before you go to Agia Fotia",
      paragraphs: [
        "Agia Fotia is the nearby beach for anyone who prefers pebbles to sand. It has beach bars, sunbeds, taverns and a mini-market, so you do not need to carry much. It was awarded a Blue Flag in 2026.",
        "It faces south-east, so it usually stays calm in a north wind, while an east or south-east wind brings waves. July and August are busy: go in the morning. Water shoes help on the pebbles.",
      ],
      faqTitle: "Agia Fotia: common questions",
      faq: [
        { question: "How far is Agia Fotia from Voulamandis House?", answer: "About 10 kilometres, or 15–20 minutes by car. It is one of the closest beaches to Kambos." },
        { question: "Is there parking?", answer: "Yes, there is space close to the beach. Places get scarce in July and August, so it is better to arrive early." },
        { question: "Is there a bus to Agia Fotia?", answer: "Yes, there is a bus from Chios Town. Timetables change with the season, so check the times first." },
        { question: "Is it suitable for children?", answer: "Yes, if they are comfortable on pebbles. There is a lifeguard in season and food close by. For very small children Karfas, with its sand and shallow water, is easier." },
        { question: "Agia Fotia or Agia Fotini?", answer: "They are the same place. The official name is Agia Fotini, but locals call it Agia Fotia." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Agia Fotia",
      paragraphs: [
        "Agia Fotia est la plage voisine idéale pour ceux qui préfèrent les galets au sable. On y trouve bars de plage, transats, tavernes et supérette : inutile de trop se charger. Elle a reçu le Pavillon Bleu en 2026.",
        "Orientée au sud-est, elle reste généralement calme par vent du nord, tandis qu’un vent d’est ou de sud-est y lève des vagues. Il y a du monde en juillet et en août : venez le matin. Des chaussures d’eau sont utiles sur les galets.",
      ],
      faqTitle: "Agia Fotia : questions fréquentes",
      faq: [
        { question: "À quelle distance de Voulamandis House se trouve Agia Fotia ?", answer: "À environ 10 kilomètres, soit 15 à 20 minutes en voiture. C’est l’une des plages les plus proches de Kambos." },
        { question: "Y a-t-il un parking ?", answer: "Oui, on peut se garer près de la plage. Les places se font rares en juillet et en août : mieux vaut arriver tôt." },
        { question: "Y a-t-il un bus pour Agia Fotia ?", answer: "Oui, un bus part de la ville de Chios. Les horaires changent selon la saison : vérifiez-les d’abord." },
        { question: "Convient-elle aux enfants ?", answer: "Oui, s’ils sont à l’aise sur les galets. Il y a un maître-nageur en saison et de quoi manger tout près. Pour les tout-petits, Karfas, avec son sable et son eau peu profonde, est plus facile." },
        { question: "Agia Fotia ou Agia Fotini ?", answer: "C’est le même endroit. Le nom officiel est Agia Fotini, mais les habitants disent Agia Fotia." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Agia Fotia",
      paragraphs: [
        "Agia Fotia ist der nahe Strand für alle, die Kiesel lieber mögen als Sand. Es gibt Strandbars, Liegen, Tavernen und einen Minimarkt, Sie müssen also nicht viel mitnehmen. 2026 wurde der Strand mit der Blauen Flagge ausgezeichnet.",
        "Er liegt nach Südosten und bleibt deshalb bei Nordwind meist ruhig, bei Ost- oder Südostwind gibt es Wellen. Im Juli und August ist viel los: Kommen Sie morgens. Badeschuhe sind auf den Kieseln hilfreich.",
      ],
      faqTitle: "Agia Fotia: häufige Fragen",
      faq: [
        { question: "Wie weit ist Agia Fotia vom Voulamandis House entfernt?", answer: "Etwa 10 Kilometer, also 15–20 Minuten mit dem Auto. Er gehört zu den Stränden, die Kambos am nächsten liegen." },
        { question: "Gibt es Parkplätze?", answer: "Ja, in Strandnähe gibt es Platz. Im Juli und August wird es knapp, kommen Sie daher besser früh." },
        { question: "Fährt ein Bus nach Agia Fotia?", answer: "Ja, von Chios-Stadt fährt ein Bus. Die Fahrpläne wechseln je nach Saison, sehen Sie also vorher nach." },
        { question: "Eignet sich der Strand für Kinder?", answer: "Ja, wenn sie mit Kieseln gut zurechtkommen. In der Saison gibt es eine Badeaufsicht und Essen gleich nebenan. Für sehr kleine Kinder ist Karfas mit Sand und flachem Wasser einfacher." },
        { question: "Agia Fotia oder Agia Fotini?", answer: "Das ist derselbe Ort. Offiziell heißt er Agia Fotini, die Einheimischen sagen Agia Fotia." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare ad Agia Fotia",
      paragraphs: [
        "Agia Fotia è la spiaggia vicina per chi preferisce i ciottoli alla sabbia. Ci sono beach bar, lettini, taverne e un minimarket, quindi non serve portarsi molto. Nel 2026 ha ricevuto la Bandiera Blu.",
        "È rivolta a sud-est, perciò con il vento da nord resta di solito calma, mentre con vento da est o sud-est ci sono onde. A luglio e agosto è affollata: andateci al mattino. Sui ciottoli sono utili le scarpette da mare.",
      ],
      faqTitle: "Agia Fotia: domande frequenti",
      faq: [
        { question: "Quanto dista Agia Fotia da Voulamandis House?", answer: "Circa 10 chilometri, cioè 15–20 minuti in auto. È una delle spiagge più vicine a Kambos." },
        { question: "C’è parcheggio?", answer: "Sì, c’è spazio vicino alla spiaggia. A luglio e agosto i posti scarseggiano, quindi è meglio arrivare presto." },
        { question: "C’è un autobus per Agia Fotia?", answer: "Sì, c’è un autobus dalla città di Chios. Gli orari cambiano con la stagione, quindi controllateli prima." },
        { question: "È adatta ai bambini?", answer: "Sì, se si trovano bene sui ciottoli. In stagione c’è il bagnino e si mangia lì accanto. Per i più piccoli è più facile Karfas, con sabbia e acqua bassa." },
        { question: "Agia Fotia o Agia Fotini?", answer: "È lo stesso posto. Il nome ufficiale è Agia Fotini, ma la gente del posto dice Agia Fotia." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Agia Fotia",
      paragraphs: [
        "Agia Fotia es la playa cercana para quienes prefieren los guijarros a la arena. Tiene bares de playa, tumbonas, tabernas y un minimercado, así que no hace falta cargar con mucho. En 2026 recibió la Bandera Azul.",
        "Está orientada al sureste, por lo que con viento del norte suele estar en calma, mientras que con viento del este o del sureste hay olas. En julio y agosto hay mucha gente: vaya por la mañana. Los escarpines ayudan en los guijarros.",
      ],
      faqTitle: "Agia Fotia: preguntas frecuentes",
      faq: [
        { question: "¿A qué distancia está Agia Fotia de Voulamandis House?", answer: "A unos 10 kilómetros, es decir, 15–20 minutos en coche. Es una de las playas más cercanas a Kambos." },
        { question: "¿Hay aparcamiento?", answer: "Sí, hay sitio cerca de la playa. En julio y agosto las plazas escasean, así que es mejor llegar temprano." },
        { question: "¿Hay autobús a Agia Fotia?", answer: "Sí, hay un autobús desde la ciudad de Quíos. Los horarios cambian según la temporada, así que consúltelos antes." },
        { question: "¿Es adecuada para niños?", answer: "Sí, si se sienten cómodos en los guijarros. Hay socorrista en temporada y comida al lado. Para los más pequeños es más fácil Karfas, con arena y aguas poco profundas." },
        { question: "¿Agia Fotia o Agia Fotini?", answer: "Es el mismo lugar. El nombre oficial es Agia Fotini, pero los lugareños la llaman Agia Fotia." },
      ],
    },
    tr: {
      title: "Agia Fotia’ya gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Agia Fotia, kum yerine çakıl tercih edenler için yakındaki plajdır. Plaj barları, şezlonglar, tavernalar ve bir mini market bulunur, yanınızda çok şey taşımanız gerekmez. 2026’da Mavi Bayrak almıştır.",
        "Güneydoğuya baktığı için kuzey rüzgârında genellikle sakin kalır, doğu veya güneydoğu rüzgârında ise dalga olur. Temmuz ve ağustosta kalabalıktır: sabah gidin. Çakılda deniz ayakkabısı işe yarar.",
      ],
      faqTitle: "Agia Fotia: sık sorulan sorular",
      faq: [
        { question: "Agia Fotia, Voulamandis House’a ne kadar uzak?", answer: "Yaklaşık 10 kilometre, yani arabayla 15–20 dakika. Kambos’a en yakın plajlardan biridir." },
        { question: "Park yeri var mı?", answer: "Evet, plajın yakınında yer vardır. Temmuz ve ağustosta yerler azalır, erken gitmek daha iyidir." },
        { question: "Agia Fotia’ya otobüs var mı?", answer: "Evet, Sakız şehir merkezinden otobüs vardır. Saatler mevsime göre değişir, önce kontrol edin." },
        { question: "Çocuklar için uygun mu?", answer: "Çakılda rahat ediyorlarsa evet. Sezonda cankurtaran ve hemen yanında yemek vardır. Çok küçük çocuklar için kumlu ve sığ Karfas daha kolaydır." },
        { question: "Agia Fotia mı, Agia Fotini mi?", answer: "Aynı yerdir. Resmî adı Agia Fotini’dir, ancak yerliler Agia Fotia der." },
      ],
    },
  },
  lithi: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στο Λιθί",
      paragraphs: [
        "Στο Λιθί πάτε για μπάνιο και μένετε για φαγητό. Η παραλία είναι αμμώδης και ρηχή, με καταφύγιο για τις ψαρόβαρκες δίπλα και πεζόδρομο με ταβέρνες και καφέ. Το 2026 πήρε Γαλάζια Σημαία.",
        "Η καλύτερη ώρα είναι το απόγευμα: μπάνιο, φρέσκο ψάρι και ηλιοβασίλεμα. Βλέπει βορειοδυτικά, οπότε με βορειοδυτικό αέρα σηκώνει κύμα. Στον δρόμο μπορείτε να σταματήσετε στον Ανάβατο και στα Αυγώνυμα.",
      ],
      faqTitle: "Λιθί: συχνές ερωτήσεις",
      faq: [
        { question: "Είναι καλό το Λιθί για μικρά παιδιά;", answer: "Ναι. Έχει άμμο, ρηχά νερά και ναυαγοσώστη στη σεζόν. Οι ταβέρνες είναι δίπλα στην παραλία." },
        { question: "Έχει σκιά και ξαπλώστρες;", answer: "Έχει ομπρέλες και ξαπλώστρες, αλλά και φυσική σκιά σε κάποια σημεία. Αν θέλετε να είστε σίγουροι, πάρτε και δική σας ομπρέλα." },
        { question: "Πώς πάω στο Λιθί;", answer: "Από το Voulamandis House είναι περίπου 22 χιλιόμετρα, 35–40 λεπτά με το αυτοκίνητο. Ο δρόμος είναι άσφαλτος. Υπάρχει και λεωφορείο, αλλά δείτε πρώτα τα δρομολόγια." },
        { question: "Τι να φάω στο Λιθί;", answer: "Ψάρι. Το χωριό είναι γνωστό για τους ψαράδες του και οι ταβέρνες της παραλίας σερβίρουν φρέσκα ψάρια και ντόπιους μεζέδες." },
        { question: "Είναι προσβάσιμη για άτομα με αναπηρία;", answer: "Ο επίσημος τουριστικός οδηγός της Χίου δεν την αναφέρει ως προσβάσιμη. Για αμμουδιά με πιο εύκολη πρόσβαση δείτε τον Καρφά ή την Κώμη." },
      ],
    },
    en: {
      title: "What to know before you go to Lithi",
      paragraphs: [
        "You go to Lithi for a swim and stay for dinner. The beach is sandy and shallow, with a small harbour for fishing boats beside it and a promenade of taverns and cafés. It was awarded a Blue Flag in 2026.",
        "Late afternoon is the best time: a swim, fresh fish and the sunset. It faces north-west, so a north-west wind brings waves. On the way you can stop at Anavatos and Avgonyma.",
      ],
      faqTitle: "Lithi: common questions",
      faq: [
        { question: "Is Lithi good for small children?", answer: "Yes. It has sand, shallow water and a lifeguard in season. The taverns are right beside the beach." },
        { question: "Is there shade, and are there sunbeds?", answer: "There are umbrellas and sunbeds, and natural shade in places. To be on the safe side, bring your own umbrella too." },
        { question: "How do I get to Lithi?", answer: "It is about 22 kilometres from Voulamandis House, 35–40 minutes by car on a paved road. There is also a bus, but check the timetable first." },
        { question: "What should I eat in Lithi?", answer: "Fish. The village is known for its fishermen, and the beach taverns serve fresh fish and local dishes." },
        { question: "Is it accessible for people with disabilities?", answer: "The official Chios tourism guide does not list it as accessible. For a sandy beach with easier access, look at Karfas or Komi." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Lithi",
      paragraphs: [
        "On va à Lithi pour se baigner et on y reste pour dîner. La plage est sablonneuse et peu profonde, avec un petit port de pêche à côté et une promenade bordée de tavernes et de cafés. Elle a reçu le Pavillon Bleu en 2026.",
        "La fin d’après-midi est le meilleur moment : baignade, poisson frais et coucher de soleil. Orientée au nord-ouest, elle a des vagues par vent de nord-ouest. En route, vous pouvez vous arrêter à Anavatos et à Avgonyma.",
      ],
      faqTitle: "Lithi : questions fréquentes",
      faq: [
        { question: "Lithi convient-elle aux jeunes enfants ?", answer: "Oui. Il y a du sable, une eau peu profonde et un maître-nageur en saison. Les tavernes sont juste à côté de la plage." },
        { question: "Y a-t-il de l’ombre et des transats ?", answer: "Il y a des parasols et des transats, ainsi que de l’ombre naturelle par endroits. Par précaution, apportez aussi votre parasol." },
        { question: "Comment aller à Lithi ?", answer: "Depuis Voulamandis House, comptez environ 22 kilomètres, soit 35 à 40 minutes en voiture sur route goudronnée. Il existe aussi un bus, mais vérifiez d’abord les horaires." },
        { question: "Que manger à Lithi ?", answer: "Du poisson. Le village est connu pour ses pêcheurs, et les tavernes de la plage servent du poisson frais et des spécialités locales." },
        { question: "La plage est-elle accessible aux personnes handicapées ?", answer: "Le guide touristique officiel de Chios ne l’indique pas comme accessible. Pour une plage de sable plus facile d’accès, voyez Karfas ou Komi." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Lithi",
      paragraphs: [
        "Nach Lithi fährt man zum Baden und bleibt zum Essen. Der Strand ist sandig und flach, daneben liegt ein kleiner Fischerhafen und an der Promenade reihen sich Tavernen und Cafés. 2026 wurde er mit der Blauen Flagge ausgezeichnet.",
        "Am schönsten ist der späte Nachmittag: baden, frischer Fisch und Sonnenuntergang. Der Strand liegt nach Nordwesten, bei Nordwestwind gibt es Wellen. Unterwegs können Sie in Anavatos und Avgonyma anhalten.",
      ],
      faqTitle: "Lithi: häufige Fragen",
      faq: [
        { question: "Ist Lithi gut für kleine Kinder?", answer: "Ja. Es gibt Sand, flaches Wasser und in der Saison eine Badeaufsicht. Die Tavernen liegen direkt am Strand." },
        { question: "Gibt es Schatten und Liegen?", answer: "Es gibt Schirme und Liegen und stellenweise natürlichen Schatten. Nehmen Sie zur Sicherheit auch einen eigenen Schirm mit." },
        { question: "Wie komme ich nach Lithi?", answer: "Vom Voulamandis House sind es etwa 22 Kilometer, 35–40 Minuten mit dem Auto auf asphaltierter Straße. Es fährt auch ein Bus, prüfen Sie aber vorher den Fahrplan." },
        { question: "Was isst man in Lithi?", answer: "Fisch. Das Dorf ist für seine Fischer bekannt, und die Tavernen am Strand servieren frischen Fisch und lokale Gerichte." },
        { question: "Ist der Strand barrierefrei?", answer: "Der offizielle Tourismusführer von Chios führt ihn nicht als barrierefrei. Einen leichter zugänglichen Sandstrand finden Sie in Karfas oder Komi." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Lithi",
      paragraphs: [
        "A Lithi si va per il bagno e si resta per cena. La spiaggia è di sabbia e con acqua bassa, accanto c’è un porticciolo di pescatori e sul lungomare pedonale si trovano taverne e caffè. Nel 2026 ha ricevuto la Bandiera Blu.",
        "Il momento migliore è il tardo pomeriggio: bagno, pesce fresco e tramonto. È rivolta a nord-ovest, quindi con il vento da nord-ovest ci sono onde. Lungo la strada potete fermarvi ad Anavatos e Avgonyma.",
      ],
      faqTitle: "Lithi: domande frequenti",
      faq: [
        { question: "Lithi è adatta ai bambini piccoli?", answer: "Sì. Ha sabbia, acqua bassa e bagnino in stagione. Le taverne sono proprio accanto alla spiaggia." },
        { question: "Ci sono ombra e lettini?", answer: "Ci sono ombrelloni e lettini, e in alcuni punti anche ombra naturale. Per sicurezza portate anche il vostro ombrellone." },
        { question: "Come si arriva a Lithi?", answer: "Da Voulamandis House sono circa 22 chilometri, 35–40 minuti in auto su strada asfaltata. C’è anche un autobus, ma controllate prima gli orari." },
        { question: "Cosa si mangia a Lithi?", answer: "Pesce. Il paese è noto per i suoi pescatori e le taverne sulla spiaggia servono pesce fresco e piatti locali." },
        { question: "È accessibile alle persone con disabilità?", answer: "La guida turistica ufficiale di Chios non la indica come accessibile. Per una spiaggia di sabbia più facile da raggiungere, guardate Karfas o Komi." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Lithi",
      paragraphs: [
        "A Lithi se va a nadar y uno se queda a cenar. La playa es de arena y poco profunda, con un pequeño puerto pesquero al lado y un paseo con tabernas y cafés. En 2026 recibió la Bandera Azul.",
        "El mejor momento es la última hora de la tarde: baño, pescado fresco y puesta de sol. Está orientada al noroeste, así que con viento del noroeste hay olas. De camino puede parar en Anavatos y Avgonyma.",
      ],
      faqTitle: "Lithi: preguntas frecuentes",
      faq: [
        { question: "¿Es buena Lithi para niños pequeños?", answer: "Sí. Tiene arena, aguas poco profundas y socorrista en temporada. Las tabernas están justo al lado de la playa." },
        { question: "¿Hay sombra y tumbonas?", answer: "Hay sombrillas y tumbonas, y sombra natural en algunos puntos. Por si acaso, lleve también su propia sombrilla." },
        { question: "¿Cómo se llega a Lithi?", answer: "Desde Voulamandis House hay unos 22 kilómetros, 35–40 minutos en coche por carretera asfaltada. También hay autobús, pero consulte antes los horarios." },
        { question: "¿Qué se come en Lithi?", answer: "Pescado. El pueblo es conocido por sus pescadores, y las tabernas de la playa sirven pescado fresco y platos locales." },
        { question: "¿Es accesible para personas con discapacidad?", answer: "La guía turística oficial de Quíos no la señala como accesible. Para una playa de arena con acceso más fácil, vea Karfas o Komi." },
      ],
    },
    tr: {
      title: "Lithi’ye gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Lithi’ye yüzmeye gidilir, akşam yemeğine kalınır. Plaj kumlu ve sığdır; yanında küçük bir balıkçı barınağı, yürüyüş yolunda da tavernalar ve kafeler vardır. 2026’da Mavi Bayrak almıştır.",
        "En güzel zaman öğleden sonradır: deniz, taze balık ve gün batımı. Kuzeybatıya baktığı için kuzeybatı rüzgârında dalga olur. Yol üzerinde Anavatos ve Avgonyma’da durabilirsiniz.",
      ],
      faqTitle: "Lithi: sık sorulan sorular",
      faq: [
        { question: "Lithi küçük çocuklar için uygun mu?", answer: "Evet. Kumu, sığ denizi ve sezonda cankurtaranı vardır. Tavernalar plajın hemen yanındadır." },
        { question: "Gölge ve şezlong var mı?", answer: "Şemsiye ve şezlong vardır, bazı yerlerde doğal gölge de bulunur. Emin olmak için kendi şemsiyenizi de getirin." },
        { question: "Lithi’ye nasıl gidilir?", answer: "Voulamandis House’tan yaklaşık 22 kilometre, asfalt yoldan arabayla 35–40 dakikadır. Otobüs de vardır, ancak önce tarifeye bakın." },
        { question: "Lithi’de ne yenir?", answer: "Balık. Köy balıkçılarıyla tanınır; plajdaki tavernalar taze balık ve yerel yemekler sunar." },
        { question: "Engelli erişimine uygun mu?", answer: "Sakız Adası’nın resmî turizm rehberi plajı erişilebilir olarak göstermez. Erişimi daha kolay kumlu bir plaj için Karfas veya Komi’ye bakın." },
      ],
    },
  },
  nagos: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στον Ναγό",
      paragraphs: [
        "Ο Ναγός είναι μικρός κόλπος με βότσαλο και πολύ πράσινο γύρω του. Τα νερά είναι βαθιά και πιο κρύα από αλλού, γιατί στη θάλασσα καταλήγουν πηγές. Γι’ αυτό είναι καλή επιλογή για ζεστές μέρες.",
        "Είναι μακριά από τον Κάμπο, οπότε αφιερώστε του τη μισή μέρα: στάση στα Καρδάμυλα, μπάνιο και φαγητό σε ταβέρνα. Πολύ κοντά είναι και ο Γιόσωνας. Ο Ναγός βλέπει βορειοανατολικά και με τέτοιο αέρα σηκώνει κύμα, γι’ αυτό δείτε πρώτα την πρόγνωση πιο πάνω.",
      ],
      faqTitle: "Ναγός: συχνές ερωτήσεις",
      faq: [
        { question: "Είναι κρύα τα νερά στον Ναγό;", answer: "Ναι, συνήθως πιο κρύα από άλλες παραλίες της Χίου, γιατί στην περιοχή υπάρχουν πηγές που χύνονται στη θάλασσα." },
        { question: "Έχει ξαπλώστρες και σκιά;", answer: "Μην υπολογίζετε σε ξαπλώστρες. Σκιά δίνουν τα πλατάνια και τα ψηλά δέντρα κοντά στην παραλία, όχι όμως πάνω στο βότσαλο, οπότε πάρτε ομπρέλα." },
        { question: "Είναι κατάλληλος για μικρά παιδιά;", answer: "Θέλει προσοχή: τα νερά είναι βαθιά, το έδαφος είναι βότσαλο και δεν υπάρχει ναυαγοσώστης. Για μικρά παιδιά προτιμήστε τον Καρφά, την Κώμη ή το Λιθί." },
        { question: "Πώς πάω στον Ναγό;", answer: "Με αυτοκίνητο. Από το Voulamandis House είναι περίπου 33 χιλιόμετρα, 50–55 λεπτά. Ο επίσημος τουριστικός οδηγός δεν αναφέρει λεωφορείο μέχρι την παραλία." },
        { question: "Βρίσκω φαγητό εκεί;", answer: "Το καλοκαίρι ναι, υπάρχουν ταβέρνες με ντόπια φαγητά και φρέσκο ψάρι. Εκτός σεζόν καλύτερα να φάτε στα Καρδάμυλα, 5 χιλιόμετρα μακριά." },
      ],
    },
    en: {
      title: "What to know before you go to Nagos",
      paragraphs: [
        "Nagos is a small pebble cove surrounded by greenery. The water is deep and colder than elsewhere, because springs flow into the sea here. That makes it a good choice for hot days.",
        "It is a long way from Kambos, so give it half a day: a stop in Kardamyla, a swim and lunch at a tavern. Giosonas beach is very close too. Nagos faces north-east and gets waves when the wind blows from there, so check the forecast above first.",
      ],
      faqTitle: "Nagos: common questions",
      faq: [
        { question: "Is the water cold at Nagos?", answer: "Yes, usually colder than at other Chios beaches, because springs in the area flow into the sea." },
        { question: "Are there sunbeds and shade?", answer: "Do not count on sunbeds. The plane trees and tall trees near the beach give shade, but not on the pebbles themselves, so bring an umbrella." },
        { question: "Is it suitable for small children?", answer: "Take care: the water is deep, the ground is pebbles and there is no lifeguard. For small children choose Karfas, Komi or Lithi." },
        { question: "How do I get to Nagos?", answer: "By car. It is about 33 kilometres from Voulamandis House, 50–55 minutes. The official tourism guide does not list a bus to the beach." },
        { question: "Can I eat there?", answer: "In summer yes, there are taverns with local food and fresh fish. Out of season it is better to eat in Kardamyla, 5 kilometres away." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Nagos",
      paragraphs: [
        "Nagos est une petite crique de galets entourée de verdure. L’eau est profonde et plus froide qu’ailleurs, car des sources s’y jettent dans la mer. C’est donc un bon choix par forte chaleur.",
        "Elle est loin de Kambos : prévoyez une demi-journée, avec une halte à Kardamyla, une baignade et un repas dans une taverne. La plage de Giosonas est toute proche. Orientée au nord-est, Nagos a des vagues quand le vent vient de là : consultez d’abord les prévisions ci-dessus.",
      ],
      faqTitle: "Nagos : questions fréquentes",
      faq: [
        { question: "L’eau est-elle froide à Nagos ?", answer: "Oui, en général plus froide que sur les autres plages de Chios, car des sources de la région se jettent dans la mer." },
        { question: "Y a-t-il des transats et de l’ombre ?", answer: "Ne comptez pas sur des transats. Les platanes et les grands arbres proches de la plage donnent de l’ombre, mais pas sur les galets : apportez un parasol." },
        { question: "Convient-elle aux jeunes enfants ?", answer: "Soyez prudents : l’eau est profonde, le sol est en galets et il n’y a pas de maître-nageur. Pour les petits, préférez Karfas, Komi ou Lithi." },
        { question: "Comment aller à Nagos ?", answer: "En voiture. Depuis Voulamandis House, comptez environ 33 kilomètres, soit 50 à 55 minutes. Le guide touristique officiel n’indique pas de bus jusqu’à la plage." },
        { question: "Peut-on manger sur place ?", answer: "En été oui, il y a des tavernes avec cuisine locale et poisson frais. Hors saison, mieux vaut manger à Kardamyla, à 5 kilomètres." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Nagos",
      paragraphs: [
        "Nagos ist eine kleine Kieselbucht mitten im Grünen. Das Wasser ist tief und kälter als anderswo, weil hier Quellen ins Meer fließen. Deshalb ist die Bucht eine gute Wahl für heiße Tage.",
        "Von Kambos ist es weit, planen Sie also einen halben Tag ein: ein Halt in Kardamyla, baden und in einer Taverne essen. Auch der Strand Giosonas ist ganz nah. Nagos liegt nach Nordosten und hat bei Wind aus dieser Richtung Wellen, sehen Sie daher zuerst oben in die Vorhersage.",
      ],
      faqTitle: "Nagos: häufige Fragen",
      faq: [
        { question: "Ist das Wasser in Nagos kalt?", answer: "Ja, meist kälter als an anderen Stränden von Chios, weil Quellen aus der Umgebung ins Meer fließen." },
        { question: "Gibt es Liegen und Schatten?", answer: "Rechnen Sie nicht mit Liegen. Platanen und hohe Bäume nahe am Strand spenden Schatten, aber nicht direkt auf den Kieseln. Bringen Sie einen Schirm mit." },
        { question: "Eignet sich der Strand für kleine Kinder?", answer: "Vorsicht: Das Wasser ist tief, der Boden besteht aus Kieseln und es gibt keine Badeaufsicht. Für kleine Kinder sind Karfas, Komi oder Lithi besser." },
        { question: "Wie komme ich nach Nagos?", answer: "Mit dem Auto. Vom Voulamandis House sind es etwa 33 Kilometer, 50–55 Minuten. Der offizielle Tourismusführer nennt keinen Bus bis zum Strand." },
        { question: "Kann man dort essen?", answer: "Im Sommer ja, es gibt Tavernen mit lokaler Küche und frischem Fisch. Außerhalb der Saison essen Sie besser in Kardamyla, 5 Kilometer entfernt." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Nagos",
      paragraphs: [
        "Nagos è una piccola baia di ciottoli circondata dal verde. L’acqua è profonda e più fredda che altrove, perché qui alcune sorgenti sfociano in mare. Per questo è una buona scelta nelle giornate calde.",
        "È lontana da Kambos, quindi dedicatele mezza giornata: una sosta a Kardamyla, un bagno e un pranzo in taverna. Vicinissima è anche la spiaggia di Giosonas. Nagos è rivolta a nord-est e con il vento da quella direzione ci sono onde: guardate prima le previsioni qui sopra.",
      ],
      faqTitle: "Nagos: domande frequenti",
      faq: [
        { question: "L’acqua a Nagos è fredda?", answer: "Sì, di solito più fredda che nelle altre spiagge di Chios, perché le sorgenti della zona sfociano in mare." },
        { question: "Ci sono lettini e ombra?", answer: "Non contate sui lettini. I platani e gli alberi alti vicino alla spiaggia fanno ombra, ma non sui ciottoli, quindi portate un ombrellone." },
        { question: "È adatta ai bambini piccoli?", answer: "Serve attenzione: l’acqua è profonda, il fondo è di ciottoli e non c’è il bagnino. Per i piccoli scegliete Karfas, Komi o Lithi." },
        { question: "Come si arriva a Nagos?", answer: "In auto. Da Voulamandis House sono circa 33 chilometri, 50–55 minuti. La guida turistica ufficiale non indica un autobus fino alla spiaggia." },
        { question: "Si può mangiare sul posto?", answer: "D’estate sì, ci sono taverne con cucina locale e pesce fresco. Fuori stagione è meglio mangiare a Kardamyla, a 5 chilometri." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Nagos",
      paragraphs: [
        "Nagos es una pequeña cala de guijarros rodeada de vegetación. El agua es profunda y más fría que en otros sitios, porque aquí varios manantiales desembocan en el mar. Por eso es una buena opción en días de calor.",
        "Está lejos de Kambos, así que dedíquele medio día: una parada en Kardamyla, un baño y comida en una taberna. Muy cerca está también la playa de Giosonas. Nagos está orientada al nordeste y tiene olas cuando el viento sopla de allí: mire antes el pronóstico de más arriba.",
      ],
      faqTitle: "Nagos: preguntas frecuentes",
      faq: [
        { question: "¿Está fría el agua en Nagos?", answer: "Sí, normalmente más fría que en otras playas de Quíos, porque los manantiales de la zona desembocan en el mar." },
        { question: "¿Hay tumbonas y sombra?", answer: "No cuente con tumbonas. Los plátanos de sombra y los árboles altos cercanos dan sombra, pero no sobre los guijarros, así que lleve sombrilla." },
        { question: "¿Es adecuada para niños pequeños?", answer: "Hay que tener cuidado: el agua es profunda, el suelo es de guijarros y no hay socorrista. Para los pequeños elija Karfas, Komi o Lithi." },
        { question: "¿Cómo se llega a Nagos?", answer: "En coche. Desde Voulamandis House hay unos 33 kilómetros, 50–55 minutos. La guía turística oficial no indica autobús hasta la playa." },
        { question: "¿Se puede comer allí?", answer: "En verano sí, hay tabernas con comida local y pescado fresco. Fuera de temporada es mejor comer en Kardamyla, a 5 kilómetros." },
      ],
    },
    tr: {
      title: "Nagos’a gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Nagos, yeşillikler içinde küçük bir çakıl koyudur. Su derindir ve başka yerlere göre daha soğuktur, çünkü burada kaynak suları denize karışır. Bu yüzden sıcak günler için iyi bir seçimdir.",
        "Kambos’a uzaktır, yarım gün ayırın: Kardamyla’da bir mola, deniz ve tavernada yemek. Giosonas plajı da çok yakındadır. Nagos kuzeydoğuya bakar ve rüzgâr oradan estiğinde dalga olur; önce yukarıdaki tahmine bakın.",
      ],
      faqTitle: "Nagos: sık sorulan sorular",
      faq: [
        { question: "Nagos’ta su soğuk mu?", answer: "Evet, genellikle Sakız’ın diğer plajlarından daha soğuktur, çünkü bölgedeki kaynaklar denize dökülür." },
        { question: "Şezlong ve gölge var mı?", answer: "Şezlonga güvenmeyin. Plajın yakınındaki çınarlar ve yüksek ağaçlar gölge verir, ancak çakılların üzerinde gölge yoktur; şemsiye getirin." },
        { question: "Küçük çocuklar için uygun mu?", answer: "Dikkat gerekir: su derindir, zemin çakıldır ve cankurtaran yoktur. Küçük çocuklar için Karfas, Komi veya Lithi’yi tercih edin." },
        { question: "Nagos’a nasıl gidilir?", answer: "Arabayla. Voulamandis House’tan yaklaşık 33 kilometre, 50–55 dakikadır. Resmî turizm rehberi plaja kadar otobüs belirtmez." },
        { question: "Orada yemek yenir mi?", answer: "Yazın evet, yerel yemekler ve taze balık sunan tavernalar vardır. Sezon dışında 5 kilometre uzaktaki Kardamyla’da yemek daha iyidir." },
      ],
    },
  },
};

export function getBeachGuide(
  beachId: string | null,
  language: WhyVisitLanguage,
): BeachGuideEntry | null {
  return beachId ? beachGuides[beachId]?.[language] ?? null : null;
}
