/** Question-led guides at /guides/<slug>. Every factual claim here links to a source or comes from the service catalogue. */
export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideText {
  title: string;
  metaTitle: string;
  description: string;
  /** The direct answer, shown first. */
  answer: string;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  note?: string;
}

export interface Guide {
  slug: string;
  dateModified: string;
  /** Service pages this guide links to, and which link back to it. */
  serviceSlugs: string[];
  keywordsDe: string[];
  sources: { label: string; url: string }[];
  de: GuideText;
  en: GuideText;
}

export const GUIDES: Guide[] = [
  {
    slug: "fotoshooting-genehmigung-berlin",
    dateModified: "2026-11-01",
    serviceSlugs: ["outdoor-fotoshooting-berlin", "paarshooting-berlin", "familienshooting-berlin"],
    keywordsDe: ["Fotoshooting Berlin Genehmigung", "Fotografieren Park Berlin erlaubt", "Fotoshooting Tempelhofer Feld Genehmigung", "Drehgenehmigung Foto Berlin Grünanlage"],
    sources: [
      { label: "Bezirksamt Mitte: Film- und Fotoaufnahmen", url: "https://www.berlin.de/ba-mitte/politik-und-verwaltung/aemter/strassen-und-gruenflaechenamt/strassenverwaltung/film-und-fotoaufnahmen-935041.php" },
      { label: "Grün Berlin: Anfragen und Genehmigungen", url: "https://gruen-berlin.de/en/service/enquiries-and-permits" },
      { label: "Britzer Garten: Foto- und Filmaufnahmen", url: "https://www.britzergarten.de/en/plan-your-visit/contact-inquiries/photo-or-film-recordings/" },
      { label: "Tempelhofer Feld: Foto- und Filmaufnahmen", url: "https://www.tempelhoferfeld.de/service-infos/kontakt-anfragen/foto-und-filmaufnahmen/" },
      { label: "BGH, Urteil vom 17.12.2010, V ZR 45/10", url: "https://rewis.io/urteile/urteil/5gl-16-12-2010-v-zr-4510/" },
    ],
    de: {
      title: "Braucht man in Berlin eine Genehmigung für ein Fotoshooting?",
      metaTitle: "Fotoshooting in Berlin: Wann braucht man eine Genehmigung?",
      description: "Straße, Bezirkspark, Tempelhofer Feld oder Schlosspark: Was die offiziellen Berliner Stellen zu Genehmigungen für Fotoshootings sagen und wo die Regeln offen bleiben.",
      answer: "Das hängt vom Ort und vom Zweck ab. Für private Aufnahmen auf öffentlichen Straßen in Mitte und in den Parks von Grün Berlin wie dem Britzer Garten nennen die Stellen keine Genehmigungspflicht, für kommerzielle Aufnahmen schon. In den Grünanlagen des Bezirks Mitte verlangt das Bezirksamt für Foto- und Filmdreharbeiten eine Ausnahmegenehmigung. Es gibt keine einheitliche Regel für ganz Berlin, also fragt im Zweifel die zuständige Stelle.",
      sections: [
        {
          heading: "Was die Stellen für einzelne Orte sagen",
          paragraphs: ["Berlin hat mehrere Zuständige. Darum gilt für jeden Ort das, was die jeweilige Stelle schreibt:"],
          bullets: [
            "Öffentliche Straßen in Mitte: Aufnahmen für private Zwecke sind laut Bezirksamt genehmigungsfrei. Gewerbliche Aufnahmen brauchen eine Sondernutzungserlaubnis.",
            "Grünanlagen in Mitte: Für Foto- und Filmdreharbeiten nennt das Bezirksamt eine Ausnahmegenehmigung nach § 6 Abs. 5 Grünanlagengesetz. Werbeaufnahmen für Unternehmen und Produkte sind grundsätzlich nicht genehmigungsfähig. Bearbeitungszeit: ca. 10–14 Werktage.",
            "Britzer Garten (Grün Berlin): Private Aufnahmen brauchen keine Genehmigung. Kommerzielle Aufnahmen brauchen eine Motivvereinbarung mit Grün Berlin.",
            "Tempelhofer Feld (Grün Berlin): Kommerzielle Aufnahmen brauchen eine Genehmigung von Grün Berlin, die gewerbliche Verwendung zusätzlich eine Motivvereinbarung. Zu privaten Aufnahmen sagt die Seite nichts.",
            "Park am Gleisdreieck und Mauerpark: Grün Berlin verweist Anfragen an die jeweils zuständigen Bezirksämter.",
            "Schlossgärten der Stiftung Preußische Schlösser und Gärten: Der BGH hat 2010 entschieden, dass die Stiftung Fotos ihrer Schlösser und Gärten zu gewerblichen Zwecken nicht unentgeltlich gestatten muss. Sie kann dafür also ein Entgelt verlangen.",
          ],
        },
        {
          heading: "Der Graubereich: privates Shooting mit bezahltem Fotografen",
          paragraphs: [
            "Genau hier schweigen die offiziellen Seiten. Keine der oben genannten Stellen sagt ausdrücklich, ob ein privates Paar- oder Familienshooting als privat gilt, sobald ein Fotograf dafür bezahlt wird. Wer euch pauschal etwas anderes verspricht, kann sich dafür nicht auf diese Seiten stützen.",
            "Die Antragsformulare fragen nach Zweck, Ort, Personenzahl, Dauer und Aufbauten. Das zeigt, worauf die Stellen schauen. Ein Spaziergang zu zweit ist etwas anderes als ein Team mit Licht und Requisiten. Eine rechtliche Abgrenzung ist das aber nicht. Eine verbindliche Antwort gibt nur die zuständige Stelle.",
          ],
        },
        {
          heading: "So klärt ihr es vor dem Termin",
          paragraphs: ["Das braucht ihr, bevor ihr eine Stelle anschreibt:"],
          bullets: [
            "Den genauen Ort: Er entscheidet, ob Bezirksamt, Grün Berlin oder die Schlösserstiftung zuständig ist.",
            "Den Zweck: privat, oder sollen die Bilder gewerblich genutzt werden, etwa für Werbung?",
            "Personenzahl, Dauer und Aufbauten wie Stativ, Licht oder Deko.",
            "Genug Vorlauf: In Mitte rechnet das Bezirksamt mit ca. 10–14 Werktagen Bearbeitung.",
          ],
        },
      ],
      faq: [
        { q: "Was kostet eine Genehmigung in Mitte?", a: "Das Bezirksamt Mitte nennt eine Verwaltungsgebühr von mindestens 60 Euro und eine Erlaubnisgebühr von 65 Euro pro Kalendertag, Fläche und Ort. Prüft die aktuellen Beträge direkt beim Amt." },
        { q: "Gilt die Regel für Mitte auch für den Tiergarten?", a: "Der Tiergarten liegt im Bezirk Mitte, die Seite des Bezirksamts nennt ihn aber nicht einzeln. Fragt deshalb direkt beim Straßen- und Grünflächenamt Mitte nach." },
        { q: "Dürfen wir Bilder aus dem Shooting auf Instagram posten?", a: "Die genannten Seiten behandeln private Social-Media-Posts nicht. Kommerzielle Veröffentlichungen brauchen bei Grün Berlin eine Erlaubnis. Plant ihr eine Werbenutzung, klärt das vorher." },
      ],
      note: "Diese Seite fasst öffentliche Angaben der genannten Stellen zusammen (Stand: November 2026) und ist keine Rechtsberatung.",
    },
    en: {
      title: "Do you need a permit for a photoshoot in Berlin?",
      metaTitle: "Photoshoot in Berlin: when do you need a permit?",
      description: "Street, district park, Tempelhofer Feld or palace garden: what Berlin's official bodies say about photoshoot permits, and where the rules leave questions open.",
      answer: "It depends on the place and the purpose. For private photos on public streets in Mitte and in Grün Berlin parks such as Britzer Garten, the authorities name no permit requirement; for commercial shoots they do. In Mitte's public green spaces, the district office requires an exception permit for photo and film shoots. No single rule covers all of Berlin, so if in doubt ask the responsible office.",
      sections: [
        {
          heading: "What the authorities say about specific places",
          paragraphs: ["Berlin has several responsible bodies, so what counts is what each one states for its own area:"],
          bullets: [
            "Public streets in Mitte: the district office says photos for private purposes need no permit. Commercial shoots need a special-use permit.",
            "Green spaces in Mitte: for photo and film shoots the district office names an exception permit under section 6(5) of the Green Spaces Act. Advertising for companies and products is generally not approved. Processing takes about 10–14 working days.",
            "Britzer Garten (Grün Berlin): private photos need no permit. Commercial shoots need a location agreement with Grün Berlin.",
            "Tempelhofer Feld (Grün Berlin): commercial shoots need a Grün Berlin permit, and commercial use also needs a location agreement. The page does not cover private photos.",
            "Park am Gleisdreieck and Mauerpark: Grün Berlin refers requests to the responsible district offices.",
            "Gardens of the Prussian Palaces and Gardens Foundation: in 2010 Germany's Federal Court of Justice ruled that the foundation does not have to allow commercial photos of its palaces and gardens free of charge. It can therefore ask for a fee.",
          ],
        },
        {
          heading: "The grey area: a private shoot with a paid photographer",
          paragraphs: [
            "This is exactly where the official pages are silent. None of the bodies above says outright whether a private couple or family shoot still counts as private once a photographer is paid for it. Anyone promising you a blanket answer can't base it on these pages.",
            "The application forms ask about purpose, location, number of people, duration and set-up, which shows what the authorities look at. A walk with two people is different from a crew with lights and props, but that is no legal test. Only the responsible office can give you a binding answer.",
          ],
        },
        {
          heading: "How to settle it before the date",
          paragraphs: ["Have this ready before you contact an office:"],
          bullets: [
            "The exact location: it decides whether the district office, Grün Berlin or the palace foundation is responsible.",
            "The purpose: private, or will the images be used commercially, for example in advertising?",
            "Number of people, duration and any set-up such as a tripod, lights or decoration.",
            "Enough lead time: Mitte's district office quotes about 10–14 working days for processing.",
          ],
        },
      ],
      faq: [
        { q: "How much does a permit cost in Mitte?", a: "Mitte's district office lists an administrative fee of at least 60 euros and a permit fee of 65 euros per calendar day, area and location. Check current amounts with the office." },
        { q: "Does the Mitte rule apply to Tiergarten?", a: "Tiergarten is in the Mitte district, but the office's page does not name it individually. Ask the Mitte roads and green spaces office directly." },
        { q: "Can we post photos from the shoot on Instagram?", a: "The pages above don't cover private social media posts. Commercial publication needs permission at Grün Berlin, so if you plan advertising use, settle it first." },
      ],
      note: "This page summarises public information from the bodies named (as of November 2026) and is not legal advice.",
    },
  },
  {
    slug: "fotoshooting-regen-berlin",
    dateModified: "2026-11-01",
    serviceSlugs: ["outdoor-fotoshooting-berlin", "paarshooting-berlin", "jahrestag-fotoshooting-berlin"],
    keywordsDe: ["Fotoshooting bei Regen Berlin", "Fotoshooting schlechtes Wetter Berlin", "Paarshooting Regen", "Fotoshooting Winter Berlin überdacht"],
    sources: [],
    de: {
      title: "Fotoshooting bei Regen in Berlin: verschieben oder durchziehen?",
      metaTitle: "Fotoshooting bei Regen in Berlin: verschieben oder durchziehen?",
      description: "Regen am Shooting-Tag in Berlin: wann sich Verschieben lohnt, wann Regenfotos besser wirken, welche überdachten Orte in Frage kommen und was ihr anzieht.",
      answer: "Leichter Regen und ein grauer Himmel sind kein Grund abzusagen: Die Wolken machen das Licht weich, und nasse Straßen spiegeln. Bei Starkregen, Sturm oder wenn ihr euch unwohl fühlt, verschiebt lieber. Bei unseren Outdoor-Shootings verschieben wir bei schlechtem Wetter kostenlos oder weichen an überdachte Orte aus.",
      sections: [
        {
          heading: "So entscheidet ihr am Tag selbst",
          paragraphs: ["Schaut am Vorabend und am Morgen auf den Stundenwert der Wetter-App, nicht auf das Symbol für den ganzen Tag. Dann helfen drei Fragen:"],
          bullets: [
            "Regnet es dauerhaft oder nur schauerweise? Bei Schauern lässt sich der Termin oft um eine Stunde schieben.",
            "Wie wichtig ist der Ort? Wer genau den Sonnenuntergang über dem Tempelhofer Feld will, wartet besser auf einen anderen Tag.",
            "Ist ein Datum fest, etwa ein Jahrestag oder ein Antrag? Dann bleibt ihr beim Termin und wechselt den Ort.",
          ],
        },
        {
          heading: "Was bei Regen sogar besser wirkt",
          paragraphs: ["Ein bedeckter Himmel wirkt wie ein riesiger Lichtformer: keine harten Schatten, keine zusammengekniffenen Augen. Dazu kommen Motive, die es bei Sonne nicht gibt:"],
          bullets: [
            "Ein gemeinsamer Schirm zwingt euch nah zusammen, und das ergibt von selbst Nähe im Bild.",
            "Pfützen und nasses Pflaster spiegeln Straßenlaternen und Leuchtschilder, besonders zur blauen Stunde.",
            "Ein Lachen, weil es plötzlich schüttet, lässt sich kaum stellen.",
          ],
        },
        {
          heading: "Überdachte Orte in Berlin",
          paragraphs: ["Für einen trockenen Plan B eignen sich Orte mit Dach und seitlichem Tageslicht. Prüft bei jedem Ort die Regeln, denn Bahnhöfe, Markthallen und Museen haben eigene Hausrechte."],
          bullets: [
            "Der Bogengang der Oberbaumbrücke zwischen Friedrichshain und Kreuzberg.",
            "Die Kolonnaden an der Alten Nationalgalerie auf der Museumsinsel.",
            "Hauseingänge, Durchgänge und Innenhöfe im eigenen Kiez, sofern der Zugang erlaubt ist.",
            "Euer Zuhause: Bei einem Paarshooting ist ein gemütlicher Abend zu Hause ohnehin eine schöne Option.",
          ],
        },
        {
          heading: "Was ihr bei Regen anzieht",
          paragraphs: ["Nimmt die Kleidung Nässe auf, sieht man das auf dem Foto. Diese Punkte helfen:"],
          bullets: [
            "Ein Mantel oder eine Jacke, die ihr auch offen tragen wollt: Sie ist auf vielen Bildern zu sehen.",
            "Dunkles, einfarbiges Material, auf dem Wasserflecken weniger auffallen.",
            "Feste Schuhe und ein Handtuch sowie trockene Socken in der Tasche.",
            "Ein großer, schlichter Schirm ohne auffälliges Logo.",
          ],
        },
      ],
      faq: [
        { q: "Kostet das Verschieben bei schlechtem Wetter extra?", a: "Bei unseren Outdoor-Shootings nicht: Wir verschieben kostenlos oder weichen an überdachte Orte aus. Andere Anbieter regeln das unterschiedlich, fragt also vor der Buchung." },
        { q: "Wie spät können wir wegen des Wetters entscheiden?", a: "Sprecht das bei der Planung ab und bleibt am Shooting-Tag per WhatsApp in Kontakt." },
      ],
    },
    en: {
      title: "Photoshoot in the rain in Berlin: reschedule or go ahead?",
      metaTitle: "Rain on your Berlin photoshoot day: reschedule or go ahead?",
      description: "Rain on shoot day in Berlin: when to reschedule, when rain photos look better, which covered spots to consider and what to wear.",
      answer: "Light rain and grey skies are no reason to cancel: clouds soften the light and wet streets give you reflections. In heavy rain, storms or if you just feel uncomfortable, reschedule. For our outdoor shoots, we reschedule free of charge in bad weather or move to covered spots.",
      sections: [
        {
          heading: "How to decide on the day",
          paragraphs: ["Check the hourly forecast the evening before and that morning, not the single symbol for the whole day. Then ask yourselves three questions:"],
          bullets: [
            "Is it steady rain or passing showers? With showers, moving the time by an hour often works.",
            "How much does the place matter? If you want that exact sunset over Tempelhofer Feld, wait for another day.",
            "Is the date fixed, like an anniversary or a proposal? Then keep the date and change the place.",
          ],
        },
        {
          heading: "What actually looks better in the rain",
          paragraphs: ["An overcast sky works like one huge light modifier: no harsh shadows, no squinting. You also get things sunshine can't give you:"],
          bullets: [
            "Sharing an umbrella pulls you close together, and that closeness shows in the picture.",
            "Puddles and wet pavement reflect street lights and neon signs, especially at blue hour.",
            "Laughing because it suddenly pours is almost impossible to stage.",
          ],
        },
        {
          heading: "Covered spots in Berlin",
          paragraphs: ["For a dry plan B, look for places with a roof and daylight from the side. Check the rules for each one, because stations, market halls and museums set their own house rules."],
          bullets: [
            "The arched walkway of the Oberbaum Bridge between Friedrichshain and Kreuzberg.",
            "The colonnades by the Alte Nationalgalerie on Museum Island.",
            "Doorways, passages and courtyards in your own neighbourhood, where access is allowed.",
            "Your own home: for a couple shoot, a cosy evening in is a lovely option anyway.",
          ],
        },
        {
          heading: "What to wear in the rain",
          paragraphs: ["If fabric soaks up water, it shows in the photo. These points help:"],
          bullets: [
            "A coat or jacket you're happy to wear open: it will be in a lot of the pictures.",
            "Dark, solid colours, where water marks show less.",
            "Sturdy shoes, plus a towel and dry socks in the bag.",
            "A large, plain umbrella with no loud logo.",
          ],
        },
      ],
      faq: [
        { q: "Does rescheduling for bad weather cost extra?", a: "Not for our outdoor shoots: we reschedule free of charge or move to covered spots. Other providers handle this differently, so ask before you book." },
        { q: "How late can we decide because of the weather?", a: "Agree this while planning and stay in touch on WhatsApp on the day." },
      ],
    },
  },
  {
    slug: "kindergeburtstag-fotos-andere-kinder",
    dateModified: "2026-11-01",
    serviceSlugs: ["kindergeburtstag-fotograf-berlin", "geburtstag-fotograf-berlin"],
    keywordsDe: ["Kindergeburtstag Fotos andere Kinder", "Fotos fremder Kinder Einwilligung", "Kindergeburtstag Fotos WhatsApp Gruppe erlaubt", "Kinderfotos veröffentlichen Einwilligung Eltern"],
    sources: [
      { label: "R+V: Kinderfotos veröffentlichen", url: "https://www.ruv.de/ratgeber/eltern-kind/erziehung-entwicklung/kinderfotos-veroeffentlichung" },
      { label: "Datenschutzzentrum: Fotografie in KiTas", url: "https://www.datenschutzzentrum.de/uploads/kita/veroeffentlichungen/Fotografie-in-KiTas.pdf" },
      { label: "Dr. Datenschutz: OLG Düsseldorf, 1 UF 74/21", url: "https://www.dr-datenschutz.de/olg-duesseldorf-einwilligung-beider-eltern-bei-kinderfotos-im-netz/" },
      { label: "LfD Niedersachsen: Veröffentlichung von Fotos im Internet", url: "https://lfd.niedersachsen.de/download/58107/Veroeffentlichung_von_Fotos_im_Internet.pdf" },
    ],
    de: {
      title: "Kindergeburtstag: Darf ich Fotos mit anderen Kindern teilen?",
      metaTitle: "Kindergeburtstag: Fotos mit anderen Kindern teilen – was gilt?",
      description: "Fotos vom Kindergeburtstag posten oder in die WhatsApp-Gruppe schicken: Wann ihr die anderen Eltern fragen solltet und wie das unkompliziert klappt.",
      answer: "Fotografieren ist das eine, Weitergeben das andere. Sind andere Kinder klar erkennbar, holt vor dem Teilen die Zustimmung ihrer Eltern ein, vor allem vor einer Veröffentlichung im Internet. Am einfachsten fragt ihr schon mit der Einladung.",
      sections: [
        {
          heading: "Was die Quellen sagen",
          paragraphs: ["Eine eigene Gerichtsentscheidung genau zu Kindergeburtstagsfotos haben wir nicht gefunden. Die Regeln ergeben sich aus diesen Punkten:"],
          bullets: [
            "§ 22 Kunsturhebergesetz: Bildnisse dürfen grundsätzlich nur mit Einwilligung der abgebildeten Person verbreitet oder öffentlich gezeigt werden.",
            "Bei Kindern entscheiden die Eltern. Ob Jugendliche zwischen 12 und 18 selbst entscheiden können, ist laut R+V im Zweifel eine Frage für das Gericht.",
            "Messenger: Das Datenschutzzentrum Schleswig-Holstein wertet für Kitas schon die Verteilung von Bildern an Eltern als Verbreitung, die ein ausdrückliches Einverständnis braucht. Das ist auf einen privaten Geburtstag nicht direkt übertragbar, zeigt aber, wie streng die Sicht sein kann.",
            "Beide Eltern: Das OLG Düsseldorf entschied 2021 (1 UF 74/21), dass Kinderfotos in sozialen Medien die Zustimmung beider sorgeberechtigten Eltern brauchen, auch wenn sie getrennt leben.",
          ],
        },
        {
          heading: "So klärt ihr es ganz unkompliziert",
          paragraphs: ["Ein Satz in der Einladung erspart später viele Nachfragen:"],
          bullets: [
            "Schreibt in die Einladung, dass fotografiert wird und wo die Bilder landen, zum Beispiel: nur per privatem Link an die Eltern der Gäste.",
            "Bittet um kurze Rückmeldung per Nachricht, damit ihr die Antwort schriftlich habt.",
            "Merkt euch, wer nicht möchte, und sagt es allen, die an dem Tag fotografieren.",
            "Bei Unsicherheit postet ihr nur Bilder eures eigenen Kindes oder Details wie Kuchen und Deko.",
          ],
        },
        {
          heading: "Wenn ein Fotograf dabei ist",
          paragraphs: ["Klärt mit dem Fotografen oder der Fotografin vorab zwei Dinge: wer die Galerie bekommt und ob Bilder im Portfolio oder auf Social Media erscheinen sollen. Unsere Bilder liefern wir als private Online-Galerie. Sprecht uns an, wenn einzelne Kinder nicht fotografiert werden sollen, dann planen wir das mit ein."],
        },
      ],
      faq: [
        { q: "Reicht es, wenn ein Elternteil zustimmt?", a: "Für ein Foto in sozialen Medien hat das OLG Düsseldorf die Zustimmung beider sorgeberechtigten Eltern verlangt. Fragt im Zweifel beide." },
        { q: "Was tun, wenn Eltern nicht antworten?", a: "Wertet Schweigen nicht als Ja. Teilt die Fotos, auf denen ihr Kind erkennbar ist, dann nicht." },
      ],
      note: "Diese Seite ist keine Rechtsberatung. Die zitierten Ratgeber sind teils auf andere Fälle bezogen, und das Verhältnis von Kunsturhebergesetz und DSGVO wird nicht einheitlich beurteilt. Für eine verbindliche Auskunft fragt eine Anwältin oder einen Anwalt.",
    },
    en: {
      title: "Kids' birthday party: can I share photos with other children in them?",
      metaTitle: "Kids' party photos with other children: what applies in Germany?",
      description: "Posting kids' party photos or sending them to a WhatsApp group in Germany: when to ask the other parents, and an easy way to do it.",
      answer: "Taking a photo is one thing, passing it on is another. If other children are clearly recognisable, get their parents' consent before sharing, especially before publishing online. The easiest moment to ask is with the invitation.",
      sections: [
        {
          heading: "What the sources say",
          paragraphs: ["We did not find a court ruling specifically on kids' party photos. The rules come from these points:"],
          bullets: [
            "Section 22 of Germany's Art Copyright Act (KUG): images of a person may generally only be distributed or shown publicly with that person's consent.",
            "For children, the parents decide. Whether teenagers aged 12 to 18 can decide for themselves is, according to insurer R+V, ultimately a question for a court.",
            "Messengers: Schleswig-Holstein's data protection centre treats even handing images to parents in a nursery as distribution that needs express consent. That doesn't transfer directly to a private birthday, but it shows how strict the view can be.",
            "Both parents: in 2021 the Düsseldorf Higher Regional Court (1 UF 74/21) ruled that children's photos on social media need the consent of both parents with custody, even if they live apart.",
          ],
        },
        {
          heading: "An easy way to settle it",
          paragraphs: ["One sentence in the invitation saves a lot of questions later:"],
          bullets: [
            "Say in the invitation that photos will be taken and where they will go, for example: only by private link to the guests' parents.",
            "Ask for a short reply by message, so you have the answer in writing.",
            "Keep track of who says no, and tell everyone taking photos that day.",
            "If unsure, post only pictures of your own child, or details like the cake and decorations.",
          ],
        },
        {
          heading: "If a photographer is there",
          paragraphs: ["Settle two things with the photographer beforehand: who gets the gallery, and whether any images should appear in a portfolio or on social media. We deliver our images as a private online gallery. Tell us if certain children shouldn't be photographed, and we'll plan for that."],
        },
      ],
      faq: [
        { q: "Is one parent's consent enough?", a: "For a photo on social media, the Düsseldorf court required consent from both parents with custody. If in doubt, ask both." },
        { q: "What if parents don't reply?", a: "Don't treat silence as a yes. Don't share the photos in which their child is recognisable." },
      ],
      note: "This page is not legal advice. Some of the guidance cited relates to other situations, and how the Art Copyright Act and the GDPR fit together is not settled. For a binding answer, ask a lawyer.",
    },
  },
];

export function getGuide(slug: string) {
  return GUIDES.find((g) => g.slug === slug);
}
