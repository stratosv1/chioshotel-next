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
  elinta: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στην Ελίντα",
      paragraphs: [
        "Ο δρόμος είναι ορεινός με στροφές. Το τελευταίο χιλιόμετρο περίπου είναι στενό, με τσιμέντο και χώμα, οπότε οδηγήστε αργά. Στην παραλία δεν υπάρχει τίποτα οργανωμένο: πάρτε νερό, φαγητό και ομπρέλα. Τα παπούτσια θαλάσσης βοηθούν στις πέτρες, εκεί που μπαίνετε στο νερό.",
        "Στην περιοχή υπάρχει γλυκό νερό και κατά καιρούς μαζεύονται σφήκες και μέλισσες, κυρίως το καλοκαίρι. Κρατήστε κλειστά τα φαγητά και τα γλυκά ποτά. Για φαγητό σε ταβέρνα μετά το μπάνιο, συνδυάστε την με τα Αυγώνυμα, τον Ανάβατο ή το Λιθί.",
      ],
      faqTitle: "Ελίντα: συχνές ερωτήσεις",
      faq: [
        { question: "Πώς είναι ο δρόμος για την Ελίντα;", answer: "Ορεινός με στροφές. Το τελευταίο τμήμα, περίπου 1 χιλιόμετρο, είναι στενό, με τσιμέντο και χώμα, και θέλει προσοχή. Από το Voulamandis House υπολογίστε 40–45 λεπτά. Λεωφορείο δεν υπάρχει." },
        { question: "Έχει ξαπλώστρες, καντίνα ή ναυαγοσώστη;", answer: "Όχι, τίποτα από αυτά. Φέρτε μαζί σας ό,τι χρειάζεστε και πάρτε πίσω τα σκουπίδια σας." },
        { question: "Έχει σκιά;", answer: "Λίγη, από μερικά αλμυρίκια. Μη βασιστείτε σε αυτήν, πάρτε ομπρέλα." },
        { question: "Έχει σφήκες η Ελίντα;", answer: "Κατά καιρούς ναι, και μέλισσες, επειδή υπάρχει γλυκό νερό στην περιοχή. Κρατήστε σκεπασμένα τα φαγητά και τα ποτά. Αν έχετε αλλεργία στο τσίμπημα, έχετε μαζί σας το φάρμακό σας ή διαλέξτε άλλη παραλία." },
        { question: "Τι άλλο βλέπω κοντά;", answer: "Τα μεσαιωνικά χωριά Αυγώνυμα, όπου μπορείτε και να φάτε, και Ανάβατος, αλλά και το Λιθί με τις ψαροταβέρνες του." },
      ],
    },
    en: {
      title: "What to know before you go to Elinta",
      paragraphs: [
        "The road is mountainous and winding. Roughly the last kilometre is narrow, part concrete and part dirt, so drive slowly. Nothing on the beach is organised: bring water, food and an umbrella. Water shoes help on the stones where you enter the sea.",
        "There is fresh water in the area, and at times wasps and bees gather, mainly in summer. Keep food and sweet drinks covered. For a tavern meal after your swim, combine it with Avgonyma, Anavatos or Lithi.",
      ],
      faqTitle: "Elinta: common questions",
      faq: [
        { question: "What is the road to Elinta like?", answer: "Mountainous and winding. The last section, about 1 kilometre, is narrow, part concrete and part dirt, and needs care. Allow 40–45 minutes from Voulamandis House. There is no bus." },
        { question: "Are there sunbeds, a canteen or a lifeguard?", answer: "No, none of these. Bring everything you need and take your rubbish back with you." },
        { question: "Is there shade?", answer: "A little, from a few tamarisk trees. Do not rely on it, bring an umbrella." },
        { question: "Are there wasps at Elinta?", answer: "At times yes, and bees too, because there is fresh water in the area. Keep food and drinks covered. If you are allergic to stings, carry your medication or choose another beach." },
        { question: "What else is there to see nearby?", answer: "The medieval villages of Avgonyma, where you can also eat, and Anavatos, plus Lithi with its fish taverns." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Elinta",
      paragraphs: [
        "La route est montagneuse et sinueuse. Le dernier kilomètre environ est étroit, en partie bétonné et en partie en terre : roulez doucement. Rien n’est aménagé sur la plage : apportez de l’eau, de quoi manger et un parasol. Des chaussures d’eau sont utiles sur les pierres à l’entrée dans la mer.",
        "Il y a de l’eau douce dans le secteur, et des guêpes et des abeilles s’y rassemblent par moments, surtout en été. Couvrez la nourriture et les boissons sucrées. Pour manger en taverne après la baignade, combinez-la avec Avgonyma, Anavatos ou Lithi.",
      ],
      faqTitle: "Elinta : questions fréquentes",
      faq: [
        { question: "Comment est la route vers Elinta ?", answer: "Montagneuse et sinueuse. La dernière partie, environ 1 kilomètre, est étroite, en béton puis en terre, et demande de la prudence. Comptez 40 à 45 minutes depuis Voulamandis House. Il n’y a pas de bus." },
        { question: "Y a-t-il des transats, une buvette ou un maître-nageur ?", answer: "Non, rien de tout cela. Apportez tout le nécessaire et remportez vos déchets." },
        { question: "Y a-t-il de l’ombre ?", answer: "Un peu, grâce à quelques tamaris. Ne comptez pas dessus, apportez un parasol." },
        { question: "Y a-t-il des guêpes à Elinta ?", answer: "Par moments oui, ainsi que des abeilles, car il y a de l’eau douce dans le secteur. Couvrez la nourriture et les boissons. Si vous êtes allergique aux piqûres, gardez votre traitement sur vous ou choisissez une autre plage." },
        { question: "Que voir à proximité ?", answer: "Les villages médiévaux d’Avgonyma, où l’on peut aussi manger, et d’Anavatos, ainsi que Lithi avec ses tavernes de poisson." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Elinta",
      paragraphs: [
        "Die Straße führt kurvenreich durch die Berge. Etwa der letzte Kilometer ist schmal, teils betoniert und teils unbefestigt, fahren Sie also langsam. Am Strand ist nichts organisiert: Nehmen Sie Wasser, Essen und einen Sonnenschirm mit. Badeschuhe helfen auf den Steinen beim Einstieg ins Wasser.",
        "In der Gegend gibt es Süßwasser, deshalb sammeln sich zeitweise Wespen und Bienen, vor allem im Sommer. Halten Sie Essen und süße Getränke abgedeckt. Für ein Essen in der Taverne nach dem Baden verbinden Sie den Ausflug mit Avgonyma, Anavatos oder Lithi.",
      ],
      faqTitle: "Elinta: häufige Fragen",
      faq: [
        { question: "Wie ist die Straße nach Elinta?", answer: "Bergig und kurvenreich. Das letzte Stück, etwa 1 Kilometer, ist schmal, teils Beton und teils Schotter, und verlangt Vorsicht. Vom Voulamandis House aus rechnen Sie mit 40–45 Minuten. Einen Bus gibt es nicht." },
        { question: "Gibt es Liegen, einen Kiosk oder eine Badeaufsicht?", answer: "Nein, nichts davon. Bringen Sie alles Nötige mit und nehmen Sie Ihren Müll wieder mit." },
        { question: "Gibt es Schatten?", answer: "Ein wenig, von einigen Tamarisken. Verlassen Sie sich nicht darauf und bringen Sie einen Schirm mit." },
        { question: "Gibt es in Elinta Wespen?", answer: "Zeitweise ja, auch Bienen, weil es in der Gegend Süßwasser gibt. Decken Sie Essen und Getränke ab. Wenn Sie auf Stiche allergisch reagieren, haben Sie Ihre Medikamente dabei oder wählen Sie einen anderen Strand." },
        { question: "Was gibt es in der Nähe zu sehen?", answer: "Die mittelalterlichen Dörfer Avgonyma, wo man auch essen kann, und Anavatos sowie Lithi mit seinen Fischtavernen." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Elinta",
      paragraphs: [
        "La strada è di montagna e piena di curve. L’ultimo chilometro circa è stretto, in parte in cemento e in parte sterrato, quindi guidate piano. In spiaggia non c’è nulla di attrezzato: portate acqua, cibo e ombrellone. Le scarpette da mare aiutano sulle pietre all’ingresso in acqua.",
        "In zona c’è acqua dolce e a volte si radunano vespe e api, soprattutto d’estate. Tenete coperti cibo e bevande dolci. Per mangiare in taverna dopo il bagno, abbinatela ad Avgonyma, Anavatos o Lithi.",
      ],
      faqTitle: "Elinta: domande frequenti",
      faq: [
        { question: "Com’è la strada per Elinta?", answer: "Di montagna e piena di curve. L’ultimo tratto, circa 1 chilometro, è stretto, in parte in cemento e in parte sterrato, e richiede attenzione. Da Voulamandis House calcolate 40–45 minuti. Non c’è autobus." },
        { question: "Ci sono lettini, un chiosco o il bagnino?", answer: "No, niente di tutto questo. Portate con voi il necessario e riportate via i rifiuti." },
        { question: "C’è ombra?", answer: "Poca, da qualche tamerice. Non fateci affidamento e portate un ombrellone." },
        { question: "Ci sono vespe a Elinta?", answer: "A volte sì, e anche api, perché in zona c’è acqua dolce. Tenete coperti cibo e bevande. Se siete allergici alle punture, portate con voi i farmaci o scegliete un’altra spiaggia." },
        { question: "Cosa c’è da vedere nei dintorni?", answer: "I villaggi medievali di Avgonyma, dove si può anche mangiare, e Anavatos, oltre a Lithi con le sue taverne di pesce." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Elinta",
      paragraphs: [
        "La carretera es de montaña y con curvas. El último kilómetro, más o menos, es estrecho, en parte de cemento y en parte de tierra, así que conduzca despacio. En la playa no hay nada organizado: lleve agua, comida y sombrilla. Los escarpines ayudan en las piedras al entrar al mar.",
        "En la zona hay agua dulce y a veces se juntan avispas y abejas, sobre todo en verano. Mantenga tapadas la comida y las bebidas dulces. Para comer en una taberna después del baño, combínela con Avgonyma, Anavatos o Lithi.",
      ],
      faqTitle: "Elinta: preguntas frecuentes",
      faq: [
        { question: "¿Cómo es la carretera a Elinta?", answer: "De montaña y con curvas. El último tramo, de 1 kilómetro aproximadamente, es estrecho, en parte de cemento y en parte de tierra, y exige cuidado. Desde Voulamandis House calcule 40–45 minutos. No hay autobús." },
        { question: "¿Hay tumbonas, quiosco o socorrista?", answer: "No, nada de eso. Lleve todo lo que necesite y recoja su basura al irse." },
        { question: "¿Hay sombra?", answer: "Poca, de algunos tarays. No cuente con ella y lleve sombrilla." },
        { question: "¿Hay avispas en Elinta?", answer: "A veces sí, y también abejas, porque hay agua dulce en la zona. Tape la comida y las bebidas. Si es alérgico a las picaduras, lleve su medicación o elija otra playa." },
        { question: "¿Qué más hay cerca?", answer: "Los pueblos medievales de Avgonyma, donde también se puede comer, y Anavatos, además de Lithi con sus tabernas de pescado." },
      ],
    },
    tr: {
      title: "Elinta’ya gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Yol dağlık ve virajlıdır. Yaklaşık son bir kilometre dardır; bir kısmı beton, bir kısmı topraktır, yavaş sürün. Plajda hiçbir düzenli hizmet yoktur: su, yiyecek ve şemsiye getirin. Denize girişteki taşlarda deniz ayakkabısı işe yarar.",
        "Bölgede tatlı su vardır ve özellikle yazın zaman zaman yaban arıları ile bal arıları toplanır. Yiyecekleri ve tatlı içecekleri kapalı tutun. Denizden sonra tavernada yemek için Avgonyma, Anavatos veya Lithi ile birleştirin.",
      ],
      faqTitle: "Elinta: sık sorulan sorular",
      faq: [
        { question: "Elinta yolu nasıl?", answer: "Dağlık ve virajlı. Yaklaşık 1 kilometrelik son bölüm dardır, bir kısmı beton, bir kısmı topraktır ve dikkat ister. Voulamandis House’tan 40–45 dakika hesaplayın. Otobüs yoktur." },
        { question: "Şezlong, büfe veya cankurtaran var mı?", answer: "Hayır, hiçbiri yok. İhtiyacınız olan her şeyi getirin ve çöpünüzü geri götürün." },
        { question: "Gölge var mı?", answer: "Birkaç ılgın ağacından az miktarda. Buna güvenmeyin, şemsiye getirin." },
        { question: "Elinta’da yaban arısı var mı?", answer: "Zaman zaman evet, bal arıları da olur, çünkü bölgede tatlı su vardır. Yiyecek ve içecekleri kapalı tutun. Arı sokmasına alerjiniz varsa ilacınızı yanınıza alın veya başka bir plaj seçin." },
        { question: "Yakında başka ne görülür?", answer: "Yemek de yiyebileceğiniz Avgonyma ile Anavatos orta çağ köyleri ve balık tavernalarıyla Lithi." },
      ],
    },
  },
  vroulidia: {
    el: {
      title: "Τι να ξέρετε πριν πάτε στα Βρουλίδια",
      paragraphs: [
        "Παρκάρετε ψηλά, δίπλα στην καντίνα, και κατεβαίνετε με μονοπάτι και σκαλιά. Η παραλία είναι μικρή, με χοντρή άμμο και ψιλό βότσαλο, κάτω από λευκά βράχια. Πάρτε μόνο όσα μπορείτε να ανεβάσετε μετά.",
        "Είναι από τις καλές επιλογές όταν φυσάει βοριάς. Με νότιο ή νοτιοδυτικό αέρα, όμως, το κύμα μπαίνει κατευθείαν μέσα. Συνήθως είναι ήσυχη, με περισσότερο κόσμο τα Σαββατοκύριακα.",
      ],
      faqTitle: "Βρουλίδια: συχνές ερωτήσεις",
      faq: [
        { question: "Πού παρκάρω και πώς κατεβαίνω;", answer: "Υπάρχει πάρκινγκ πάνω από την παραλία, δίπλα στην καντίνα. Από εκεί κατεβαίνετε με τα πόδια, από μονοπάτι και σκαλιά." },
        { question: "Έχει σκιά και ξαπλώστρες;", answer: "Φυσική σκιά έχει ελάχιστη και ξαπλώστρες μην περιμένετε. Πάρτε δική σας ομπρέλα." },
        { question: "Βρίσκω νερό και φαγητό;", answer: "Στη σεζόν η καντίνα έχει νερό, καφέ και κάτι πρόχειρο. Για κανονικό φαγητό πηγαίνετε στον Εμπορειό, που είναι κοντά. Εκτός σεζόν φέρτε τα δικά σας." },
        { question: "Είναι κατάλληλη για μικρά παιδιά ή για καρότσι;", answer: "Για καρότσι όχι, λόγω των σκαλιών. Με μικρά παιδιά θέλει προσοχή, γιατί δεν υπάρχει ναυαγοσώστης. Η Κώμη, με άμμο και ρηχά νερά, είναι πιο εύκολη." },
        { question: "Πάει λεωφορείο στα Βρουλίδια;", answer: "Όχι, χρειάζεστε δικό σας μέσο. Από το Voulamandis House είναι περίπου 30 χιλιόμετρα, 40 λεπτά με το αυτοκίνητο." },
      ],
    },
    en: {
      title: "What to know before you go to Vroulidia",
      paragraphs: [
        "You park above, next to the canteen, and walk down a path and steps. The beach is small, with coarse sand and fine pebbles beneath white cliffs. Take only what you are happy to carry back up.",
        "It is one of the good choices when the north wind blows. With a south or south-west wind, though, waves come straight in. It is usually quiet, with more people at weekends.",
      ],
      faqTitle: "Vroulidia: common questions",
      faq: [
        { question: "Where do I park, and how do I get down?", answer: "There is parking above the beach, next to the canteen. From there you walk down a path and steps." },
        { question: "Is there shade, and are there sunbeds?", answer: "There is very little natural shade, and do not expect sunbeds. Bring your own umbrella." },
        { question: "Can I get water and food?", answer: "In season the canteen has water, coffee and snacks. For a proper meal go to nearby Emporios. Out of season bring your own." },
        { question: "Is it suitable for small children or a pushchair?", answer: "Not for a pushchair, because of the steps. With small children take care, as there is no lifeguard. Komi, with its sand and shallow water, is easier." },
        { question: "Is there a bus to Vroulidia?", answer: "No, you need your own transport. It is about 30 kilometres from Voulamandis House, 40 minutes by car." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Vroulidia",
      paragraphs: [
        "On se gare en haut, près de la buvette, puis on descend par un sentier et des marches. La plage est petite, avec du sable grossier et de fins galets au pied de falaises blanches. N’emportez que ce que vous voudrez bien remonter.",
        "C’est un bon choix quand souffle le vent du nord. Par vent de sud ou de sud-ouest, en revanche, les vagues entrent directement. Elle est généralement tranquille, avec plus de monde le week-end.",
      ],
      faqTitle: "Vroulidia : questions fréquentes",
      faq: [
        { question: "Où se garer et comment descendre ?", answer: "Il y a un parking au-dessus de la plage, près de la buvette. De là, on descend à pied par un sentier et des marches." },
        { question: "Y a-t-il de l’ombre et des transats ?", answer: "L’ombre naturelle est très rare, et n’attendez pas de transats. Apportez votre parasol." },
        { question: "Trouve-t-on de l’eau et à manger ?", answer: "En saison, la buvette propose de l’eau, du café et de quoi grignoter. Pour un vrai repas, allez à Emporios, tout près. Hors saison, apportez le nécessaire." },
        { question: "Convient-elle aux jeunes enfants ou à une poussette ?", answer: "Pas à une poussette, à cause des marches. Avec de jeunes enfants, soyez prudents, car il n’y a pas de maître-nageur. Komi, avec son sable et son eau peu profonde, est plus facile." },
        { question: "Y a-t-il un bus pour Vroulidia ?", answer: "Non, il faut son propre véhicule. Depuis Voulamandis House, comptez environ 30 kilomètres, soit 40 minutes en voiture." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Vroulidia",
      paragraphs: [
        "Man parkt oben neben dem Kiosk und geht über einen Weg und Stufen hinunter. Der Strand ist klein, mit grobem Sand und feinen Kieseln unter weißen Felsen. Nehmen Sie nur mit, was Sie später auch wieder hinauftragen möchten.",
        "Bei Nordwind gehört er zu den guten Adressen. Bei Süd- oder Südwestwind laufen die Wellen dagegen direkt in die Bucht. Meist ist es ruhig, am Wochenende kommen mehr Leute.",
      ],
      faqTitle: "Vroulidia: häufige Fragen",
      faq: [
        { question: "Wo parke ich und wie komme ich hinunter?", answer: "Oberhalb des Strandes, neben dem Kiosk, gibt es Parkplätze. Von dort gehen Sie zu Fuß über einen Weg und Stufen hinunter." },
        { question: "Gibt es Schatten und Liegen?", answer: "Natürlichen Schatten gibt es kaum, und Liegen sollten Sie nicht erwarten. Bringen Sie einen eigenen Schirm mit." },
        { question: "Bekomme ich Wasser und Essen?", answer: "In der Saison hat der Kiosk Wasser, Kaffee und Snacks. Für eine richtige Mahlzeit fahren Sie ins nahe Emporios. Außerhalb der Saison bringen Sie alles selbst mit." },
        { question: "Eignet er sich für kleine Kinder oder einen Kinderwagen?", answer: "Für einen Kinderwagen nicht, wegen der Stufen. Mit kleinen Kindern ist Vorsicht geboten, denn es gibt keine Badeaufsicht. Komi mit Sand und flachem Wasser ist einfacher." },
        { question: "Fährt ein Bus nach Vroulidia?", answer: "Nein, Sie brauchen ein eigenes Fahrzeug. Vom Voulamandis House sind es etwa 30 Kilometer, 40 Minuten mit dem Auto." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare a Vroulidia",
      paragraphs: [
        "Si parcheggia in alto, accanto al chiosco, e si scende per un sentiero e dei gradini. La spiaggia è piccola, con sabbia grossa e ciottoli fini sotto scogliere bianche. Portate solo quello che avrete voglia di riportare su.",
        "È una delle scelte giuste quando soffia il vento da nord. Con vento da sud o sud-ovest, invece, le onde entrano direttamente. Di solito è tranquilla, con più gente nel fine settimana.",
      ],
      faqTitle: "Vroulidia: domande frequenti",
      faq: [
        { question: "Dove si parcheggia e come si scende?", answer: "C’è un parcheggio sopra la spiaggia, accanto al chiosco. Da lì si scende a piedi per un sentiero e dei gradini." },
        { question: "Ci sono ombra e lettini?", answer: "L’ombra naturale è pochissima e non aspettatevi lettini. Portate il vostro ombrellone." },
        { question: "Si trovano acqua e cibo?", answer: "In stagione il chiosco ha acqua, caffè e spuntini. Per un pasto vero andate alla vicina Emporios. Fuori stagione portate tutto con voi." },
        { question: "È adatta ai bambini piccoli o a un passeggino?", answer: "Al passeggino no, per via dei gradini. Con i bambini piccoli serve attenzione, perché non c’è il bagnino. Komi, con sabbia e acqua bassa, è più facile." },
        { question: "C’è un autobus per Vroulidia?", answer: "No, serve un mezzo proprio. Da Voulamandis House sono circa 30 chilometri, 40 minuti in auto." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Vroulidia",
      paragraphs: [
        "Se aparca arriba, junto al quiosco, y se baja por un sendero y escalones. La playa es pequeña, con arena gruesa y guijarros finos bajo acantilados blancos. Lleve solo lo que esté dispuesto a subir después.",
        "Es una de las buenas opciones cuando sopla viento del norte. Con viento del sur o del suroeste, en cambio, las olas entran directamente. Suele ser tranquila, con más gente los fines de semana.",
      ],
      faqTitle: "Vroulidia: preguntas frecuentes",
      faq: [
        { question: "¿Dónde se aparca y cómo se baja?", answer: "Hay aparcamiento encima de la playa, junto al quiosco. Desde allí se baja a pie por un sendero y escalones." },
        { question: "¿Hay sombra y tumbonas?", answer: "Hay muy poca sombra natural y no espere tumbonas. Lleve su propia sombrilla." },
        { question: "¿Se puede comprar agua y comida?", answer: "En temporada el quiosco tiene agua, café y algo de picar. Para una comida completa vaya a la cercana Emporios. Fuera de temporada, lleve lo suyo." },
        { question: "¿Es adecuada para niños pequeños o para un carrito?", answer: "Para un carrito no, por los escalones. Con niños pequeños hay que tener cuidado, porque no hay socorrista. Komi, con arena y aguas poco profundas, es más fácil." },
        { question: "¿Hay autobús a Vroulidia?", answer: "No, hace falta vehículo propio. Desde Voulamandis House hay unos 30 kilómetros, 40 minutos en coche." },
      ],
    },
    tr: {
      title: "Vroulidia’ya gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Aracı yukarıda, büfenin yanına park eder, patika ve basamaklarla aşağı inersiniz. Plaj küçüktür; beyaz kayalıkların altında iri kum ve ince çakıl vardır. Yalnızca geri çıkarmaktan üşenmeyeceğiniz kadar eşya alın.",
        "Kuzey rüzgârı estiğinde iyi seçeneklerden biridir. Güney veya güneybatı rüzgârında ise dalga doğrudan içeri girer. Genellikle sakindir, hafta sonları daha kalabalık olur.",
      ],
      faqTitle: "Vroulidia: sık sorulan sorular",
      faq: [
        { question: "Nereye park edilir, aşağıya nasıl inilir?", answer: "Plajın üst tarafında, büfenin yanında park yeri vardır. Oradan patika ve basamaklarla yürüyerek inersiniz." },
        { question: "Gölge ve şezlong var mı?", answer: "Doğal gölge çok azdır, şezlong da beklemeyin. Kendi şemsiyenizi getirin." },
        { question: "Su ve yiyecek bulunur mu?", answer: "Sezonda büfede su, kahve ve atıştırmalık vardır. Asıl yemek için yakındaki Emporios’a gidin. Sezon dışında yanınızda getirin." },
        { question: "Küçük çocuklara veya bebek arabasına uygun mu?", answer: "Basamaklar yüzünden bebek arabasına uygun değildir. Cankurtaran olmadığı için küçük çocuklarla dikkatli olun. Kumlu ve sığ Komi daha kolaydır." },
        { question: "Vroulidia’ya otobüs var mı?", answer: "Hayır, kendi aracınız gerekir. Voulamandis House’tan yaklaşık 30 kilometre, arabayla 40 dakikadır." },
      ],
    },
  },
  "agia-dynami": {
    el: {
      title: "Τι να ξέρετε πριν πάτε στην Αγία Δύναμη",
      paragraphs: [
        "Ο τελευταίος δρόμος προς την παραλία είναι χωματόδρομος, οπότε πηγαίνετε αργά. Η παραλία έχει άμμο με ψιλό βότσαλο και λίγα δέντρα, και από πάνω το εκκλησάκι που της έδωσε το όνομα. Οι θέσεις στη σκιά πιάνονται πρώτες.",
        "Στον ίδιο δρόμο είναι το σπήλαιο των Ολύμπων. Κάντε το σπήλαιο πριν ή μετά το μπάνιο και κλείστε τη μέρα με βόλτα στους Ολύμπους ή στα Μεστά. Δείτε πρώτα αν είναι ανοιχτό, γιατί λειτουργεί εποχικά.",
      ],
      faqTitle: "Αγία Δύναμη: συχνές ερωτήσεις",
      faq: [
        { question: "Πώς είναι ο δρόμος για την Αγία Δύναμη;", answer: "Πηγαίνετε με αυτοκίνητο μέσω Ολύμπων και ακολουθείτε τον δρόμο μετά το σπήλαιο. Το τελευταίο τμήμα είναι χωματόδρομος. Από το Voulamandis House υπολογίστε 35–40 λεπτά. Λεωφορείο δεν υπάρχει." },
        { question: "Έχει ξαπλώστρες ή καντίνα;", answer: "Συνήθως όχι, αν και αυτό μπορεί να αλλάζει από χρονιά σε χρονιά. Πάρτε νερό, φαγητό και ομπρέλα. Το πιο κοντινό σημείο για καφέ είναι το καφέ του σπηλαίου, όταν λειτουργεί." },
        { question: "Έχει σκιά;", answer: "Λίγη, από μερικά δέντρα. Πηγαίνετε νωρίς για να τη βρείτε ή φέρτε ομπρέλα." },
        { question: "Είναι κατάλληλη για παιδιά;", answer: "Έχει άμμο και στην αρχή τα νερά είναι σχετικά ρηχά. Δεν υπάρχει όμως ναυαγοσώστης ούτε τουαλέτα ή ντους, οπότε οργανωθείτε ανάλογα." },
        { question: "Πόσο απέχει το σπήλαιο των Ολύμπων;", answer: "Λιγότερο από 2 χιλιόμετρα από την παραλία. Είναι επισκέψιμο στη σεζόν. Ελέγξτε τις ώρες πριν ξεκινήσετε." },
      ],
    },
    en: {
      title: "What to know before you go to Agia Dynami",
      paragraphs: [
        "The final road to the beach is a dirt road, so take it slowly. The beach has sand with fine pebbles and a few trees, and above it stands the chapel that gave it its name. Places in the shade go first.",
        "The Olympoi cave is on the same road. See the cave before or after your swim and finish the day with a walk in Olympoi or Mesta. Check first that it is open, as it operates seasonally.",
      ],
      faqTitle: "Agia Dynami: common questions",
      faq: [
        { question: "What is the road to Agia Dynami like?", answer: "You drive via Olympoi and follow the road past the cave. The last section is a dirt road. Allow 35–40 minutes from Voulamandis House. There is no bus." },
        { question: "Are there sunbeds or a canteen?", answer: "Usually not, although this can change from year to year. Bring water, food and an umbrella. The nearest place for a coffee is the cave café, when it is open." },
        { question: "Is there shade?", answer: "A little, from a few trees. Go early to find a spot, or bring an umbrella." },
        { question: "Is it suitable for children?", answer: "It has sand, and the water is fairly shallow at first. There is no lifeguard, though, and no toilet or shower, so plan accordingly." },
        { question: "How far is the Olympoi cave?", answer: "Less than 2 kilometres from the beach. It can be visited in season. Check the opening hours before you set off." },
      ],
    },
    fr: {
      title: "À savoir avant d’aller à Agia Dynami",
      paragraphs: [
        "La dernière route vers la plage est en terre : roulez doucement. La plage mêle sable et fins galets, avec quelques arbres, et au-dessus se trouve la chapelle qui lui a donné son nom. Les places à l’ombre partent en premier.",
        "La grotte d’Olympoi est sur la même route. Visitez-la avant ou après la baignade, puis terminez la journée par une promenade à Olympoi ou à Mesta. Vérifiez d’abord qu’elle est ouverte, car elle fonctionne de façon saisonnière.",
      ],
      faqTitle: "Agia Dynami : questions fréquentes",
      faq: [
        { question: "Comment est la route vers Agia Dynami ?", answer: "On passe en voiture par Olympoi et on suit la route après la grotte. La dernière partie est en terre. Comptez 35 à 40 minutes depuis Voulamandis House. Il n’y a pas de bus." },
        { question: "Y a-t-il des transats ou une buvette ?", answer: "En général non, même si cela peut changer d’une année à l’autre. Apportez de l’eau, de quoi manger et un parasol. Le café le plus proche est celui de la grotte, quand il est ouvert." },
        { question: "Y a-t-il de l’ombre ?", answer: "Un peu, grâce à quelques arbres. Venez tôt pour en profiter ou apportez un parasol." },
        { question: "Convient-elle aux enfants ?", answer: "Il y a du sable et l’eau est assez peu profonde au début. En revanche, il n’y a ni maître-nageur, ni toilettes, ni douche : prévoyez en conséquence." },
        { question: "À quelle distance est la grotte d’Olympoi ?", answer: "À moins de 2 kilomètres de la plage. Elle se visite en saison. Vérifiez les horaires avant de partir." },
      ],
    },
    de: {
      title: "Gut zu wissen vor dem Besuch von Agia Dynami",
      paragraphs: [
        "Das letzte Stück zum Strand ist unbefestigt, fahren Sie also langsam. Der Strand besteht aus Sand mit feinen Kieseln und hat einige Bäume, darüber steht die Kapelle, die ihm den Namen gab. Die Plätze im Schatten sind zuerst weg.",
        "An derselben Straße liegt die Höhle von Olympoi. Besuchen Sie sie vor oder nach dem Baden und beenden Sie den Tag mit einem Spaziergang in Olympoi oder Mesta. Prüfen Sie vorher, ob sie geöffnet ist, denn sie ist nur saisonal zugänglich.",
      ],
      faqTitle: "Agia Dynami: häufige Fragen",
      faq: [
        { question: "Wie ist die Straße nach Agia Dynami?", answer: "Sie fahren über Olympoi und folgen der Straße hinter der Höhle. Das letzte Stück ist unbefestigt. Vom Voulamandis House aus rechnen Sie mit 35–40 Minuten. Einen Bus gibt es nicht." },
        { question: "Gibt es Liegen oder einen Kiosk?", answer: "Normalerweise nicht, das kann sich aber von Jahr zu Jahr ändern. Nehmen Sie Wasser, Essen und einen Schirm mit. Das nächste Café ist das an der Höhle, wenn es geöffnet hat." },
        { question: "Gibt es Schatten?", answer: "Ein wenig, von einigen Bäumen. Kommen Sie früh, um einen Platz zu finden, oder bringen Sie einen Schirm mit." },
        { question: "Eignet sich der Strand für Kinder?", answer: "Es gibt Sand, und das Wasser ist anfangs recht flach. Allerdings gibt es weder Badeaufsicht noch Toilette oder Dusche, planen Sie entsprechend." },
        { question: "Wie weit ist die Höhle von Olympoi?", answer: "Weniger als 2 Kilometer vom Strand. Sie ist in der Saison zu besichtigen. Prüfen Sie die Öffnungszeiten, bevor Sie losfahren." },
      ],
    },
    it: {
      title: "Cosa sapere prima di andare ad Agia Dynami",
      paragraphs: [
        "L’ultima strada verso la spiaggia è sterrata, quindi andate piano. La spiaggia è di sabbia con ciottoli fini e ha qualche albero; sopra si trova la cappella che le ha dato il nome. I posti all’ombra sono i primi a finire.",
        "Sulla stessa strada c’è la grotta di Olympoi. Visitatela prima o dopo il bagno e chiudete la giornata con una passeggiata a Olympoi o a Mesta. Controllate prima che sia aperta, perché l’apertura è stagionale.",
      ],
      faqTitle: "Agia Dynami: domande frequenti",
      faq: [
        { question: "Com’è la strada per Agia Dynami?", answer: "Si passa in auto da Olympoi e si segue la strada dopo la grotta. L’ultimo tratto è sterrato. Da Voulamandis House calcolate 35–40 minuti. Non c’è autobus." },
        { question: "Ci sono lettini o un chiosco?", answer: "Di solito no, anche se può cambiare di anno in anno. Portate acqua, cibo e ombrellone. Il caffè più vicino è quello della grotta, quando è aperto." },
        { question: "C’è ombra?", answer: "Poca, da qualche albero. Andate presto per trovarla o portate un ombrellone." },
        { question: "È adatta ai bambini?", answer: "Ha sabbia e all’inizio l’acqua è abbastanza bassa. Non ci sono però bagnino, servizi igienici né docce, quindi organizzatevi di conseguenza." },
        { question: "Quanto dista la grotta di Olympoi?", answer: "Meno di 2 chilometri dalla spiaggia. È visitabile in stagione. Controllate gli orari prima di partire." },
      ],
    },
    es: {
      title: "Qué saber antes de ir a Agia Dynami",
      paragraphs: [
        "El último camino hasta la playa es de tierra, así que vaya despacio. La playa es de arena con guijarros finos y tiene algunos árboles; encima está la capilla que le dio nombre. Los sitios a la sombra son los primeros en ocuparse.",
        "En la misma carretera está la cueva de Olympoi. Visítela antes o después del baño y termine el día con un paseo por Olympoi o Mesta. Compruebe antes que esté abierta, porque funciona por temporadas.",
      ],
      faqTitle: "Agia Dynami: preguntas frecuentes",
      faq: [
        { question: "¿Cómo es la carretera a Agia Dynami?", answer: "Se va en coche por Olympoi y se sigue la carretera pasada la cueva. El último tramo es de tierra. Desde Voulamandis House calcule 35–40 minutos. No hay autobús." },
        { question: "¿Hay tumbonas o quiosco?", answer: "Normalmente no, aunque puede cambiar de un año a otro. Lleve agua, comida y sombrilla. La cafetería más cercana es la de la cueva, cuando está abierta." },
        { question: "¿Hay sombra?", answer: "Poca, de algunos árboles. Vaya temprano para encontrarla o lleve sombrilla." },
        { question: "¿Es adecuada para niños?", answer: "Tiene arena y al principio el agua es bastante poco profunda. Pero no hay socorrista, ni aseo, ni ducha, así que organícese en consecuencia." },
        { question: "¿A qué distancia está la cueva de Olympoi?", answer: "A menos de 2 kilómetros de la playa. Se puede visitar en temporada. Consulte el horario antes de salir." },
      ],
    },
    tr: {
      title: "Agia Dynami’ye gitmeden önce bilmeniz gerekenler",
      paragraphs: [
        "Plaja giden son yol topraktır, yavaş gidin. Plajda ince çakıllı kum ve birkaç ağaç vardır; üst tarafında ise plaja adını veren şapel durur. Önce gölgedeki yerler dolar.",
        "Olympoi mağarası aynı yol üzerindedir. Mağarayı denizden önce veya sonra gezin, günü Olympoi ya da Mesta’da bir yürüyüşle bitirin. Sezonluk çalıştığı için önce açık olup olmadığına bakın.",
      ],
      faqTitle: "Agia Dynami: sık sorulan sorular",
      faq: [
        { question: "Agia Dynami yolu nasıl?", answer: "Arabayla Olympoi üzerinden gider, mağaradan sonra yolu takip edersiniz. Son bölüm toprak yoldur. Voulamandis House’tan 35–40 dakika hesaplayın. Otobüs yoktur." },
        { question: "Şezlong veya büfe var mı?", answer: "Genellikle yoktur, ancak bu yıldan yıla değişebilir. Su, yiyecek ve şemsiye getirin. En yakın kafe, açık olduğunda mağaranın kafesidir." },
        { question: "Gölge var mı?", answer: "Birkaç ağaçtan az miktarda. Yer bulmak için erken gidin veya şemsiye getirin." },
        { question: "Çocuklar için uygun mu?", answer: "Kumu vardır ve su başta oldukça sığdır. Ancak cankurtaran, tuvalet ve duş yoktur, buna göre hazırlanın." },
        { question: "Olympoi mağarası ne kadar uzakta?", answer: "Plaja 2 kilometreden az. Sezonda gezilebilir. Yola çıkmadan önce saatleri kontrol edin." },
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
