export type Collaborator = {
  slug: string;
  name: string;
  role: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  excerpt?: string;
  aboutHeading?: string;
  about?: string[];
  workshops?: { title: string; description?: string }[];
  plans?: { title: string; description: string }[];
  plansIntro?: string;
  closing?: string;
};

export const collaborators: Collaborator[] = [
  // Vinka's full profile is preserved here. Other biographical text comes from
  // the existing frontend leader profiles; workshop descriptions come from workshops.ts.
  {
    slug: "jurica-sucur",
    name: "Jurica Šućur",
    role: "Escape Room",
    image: "/media/suradnici/jurica-sucur-escape-room.png",
    imageAlt: "Jurica Šućur",
    workshops: [{ title: "Escape Room", description: "Timsko rješavanje zagonetki, tragova i kreativnih izazova." }],
  },
  {
    slug: "marija-bonacic",
    name: "Marija Bonačić",
    role: "Njega lica i šminkanje",
    image: "/media/suradnici/marija-bonacic-sminkanje.png",
    imageAlt: "Marija Bonačić",
    excerpt: "Iskusna voditeljica radionice šminkanja i vlasnica uspješnog kozmetičkog salona.",
    about: ["Iskusna voditeljica radionice šminkanja i vlasnica uspješnog kozmetičkog salona. Živi svaki dan s ciljem da podijeli ljepotu i pozitivnu energiju."],
    workshops: [{ title: "Radionica šminkanja i njege lica", description: "Briga o sebi, njega kože i osnove šminkanja." }],
  },
  {
    slug: "marija-stamakovic",
    name: "Marija Stamaković",
    role: "Tjelesna aktivnost",
    image: "/media/suradnici/marija-stamakovic.png",
    imageAlt: "Marija Stamaković sa sudionicima Udruge Iskra svjetlosti",
    workshops: [{ title: "Tjelesna radionica (četvrtak)", description: "Vježbe pokreta, koordinacije i opće kondicije." }],
  },
  {
    slug: "lidija-radalj",
    name: "Lidija Radalj",
    role: "Izrada krunica",
    image: "/wp/2023/09/Lidija-Radalj.jpg",
    imageAlt: "Lidija Radalj",
    excerpt: "Voditeljica radionica izrade krunica.",
    about: ["Voditeljica radionica izrade krunica, prepoznaje važnost duhovnih pobjeda i inspirira druge. Pronašla je inspiraciju kroz volontiranje u udruzi."],
    workshops: [{ title: "Radionica izrade krunica", description: "Duhovna radionica izrade krunica u mirnom ozračju." }],
  },
  {
    slug: "tamara-podrug",
    name: "Tamara Podrug",
    role: "Posebni istraživači / Biblijska didaktika",
    image: "/media/suradnici/tamara-podrug-biblijska-didaktika.png",
    imageAlt: "Tamara Podrug",
    imagePosition: "center 15%",
    workshops: [
      { title: "Posebni istraživači", description: "Otkrivanje svijeta oko nas kroz istraživačke aktivnosti." },
      { title: "Biblijska didaktika", description: "Upoznavanje biblijskih tema kroz igru i razgovor." },
    ],
  },
  {
    slug: "gabriela",
    name: "Gabriela",
    role: "Tjelesna aktivnost, pokret i igra",
    image: "/media/suradnici/gabriela-trenerica.png",
    imageAlt: "Gabriela",
    imagePosition: "center 30%",
    workshops: [{ title: "Tjelesna radionica (ponedjeljak)", description: "Tjelovježba prilagođena sposobnostima svakog sudionika." }],
  },
  {
    slug: "goran-cvitan",
    name: "Goran Cvitan",
    role: "Sportske aktivnosti i izleti",
    workshops: [{ title: "Izleti s Goranom Cvitanom", description: "Zajednički izleti, nova iskustva i upoznavanje zanimljivih mjesta." }],
  },
  {
    slug: "marijana",
    name: "Marijana",
    role: "Posebni ekonomisti",
    image: "/media/suradnici/marijana-posebni-ekonomisti.png",
    imageAlt: "Marijana",
    imagePosition: "center 15%",
  },
  {
    slug: "sandra-sunko",
    name: "Sandra Sunko",
    role: "Razvoj ritma, sluha i vokalne tehnike",
    image: "/media/suradnici/sandra-sunko-glazbena-radionica.png",
    imageAlt: "Sandra Sunko",
    imagePosition: "center 20%",
    excerpt: "Iskusna glazbenica i stručnjak za glazboterapiju.",
    about: ["Iskusna glazbenica i stručnjak za glazboterapiju. Učiteljica i volonterka koja spaja taktove i napredak kroz zanimljive radionice."],
    workshops: [
      { title: "Glazbena radionica – vokalne tehnike", description: "Rad na disanju, intonaciji i pjevačkim tehnikama." },
      { title: "Mjuzikl „Klupko“", description: "Zajednički rad na autorskom mjuziklu „Klupko“." },
    ],
  },
  {
    slug: "boris-blazevic",
    name: "Boris Blažević",
    role: "Mali bend Iskra Svjetlosti",
    image: "/media/suradnici/boris-blazevic-mali-bend.png",
    imageAlt: "Boris Blažević",
    workshops: [{ title: "Glazbena radionica – Mali bend Iskra Svjetlosti", description: "Zajedničko sviranje i pripreme nastupa Malog benda." }],
  },
  {
    slug: "zeljana-lazeta",
    name: "Željana Lažeta",
    role: "Dramska radionica",
    image: "/media/suradnici/zeljana-lazeta-dramska-radionica.png",
    imageAlt: "Željana Lažeta",
    imagePosition: "center 20%",
    excerpt: "Iskusna učiteljica koja vodi dramsku sekciju.",
    about: ["Iskusna učiteljica, koristi svoje bogato iskustvo u vođenju dramske sekcije te nastavlja inspirirati i podržavati djecu putem kreativnih projekata."],
    workshops: [
      { title: "Dramske igre i vježbe", description: "Kroz mimiku, pokret i improvizaciju otkrivamo snagu scenskog izraza." },
      { title: "Biblijska didaktika", description: "Upoznavanje biblijskih tema kroz igru i razgovor." },
      { title: "Mjuzikl „Klupko“", description: "Zajednički rad na autorskom mjuziklu „Klupko“." },
    ],
  },
  {
    slug: "vinka-botica",
    name: "Vinka Botica",
    role: "Vanjska suradnica i volonterka",
    aboutHeading: "O suradnici",
    image: "/media/suradnici/vinka-botica-sivanje.png",
    imageAlt: "Vinka Botica",
    imagePosition: "center 20%",
    excerpt: "U Udruzi Iskra svjetlosti suradnica sam i volonterka.",
    about: [
      "Moje ime je Vinka Botica. Umirovljenica sam, odnosno, kako sama volim reći, sve što sam tijekom radnog vijeka bila danas je „bivše“. Bila sam nastavnica matematike i fizike te, dijelom, odgajateljica predškolske djece.",
      "U Udruzi Iskra svjetlosti suradnica sam i volonterka. Uključena sam u različite aktivnosti prema svojim mogućnostima i iskustvu, a posebno u dramsku radionicu te izradu kostima i kreativnih elemenata za predstave i druge programe.",
      "Kostime šivam i izrađujem prema potrebama pojedinih projekata, najčešće u vlastitom domu, u dogovoru s voditeljicom udruge.",
      "Do sada sam izradila kostime za predstavu „7 Darova Duha Svetoga“, dok sam za predstavu „Biraj“ izradila siluete i kostime te sudjelovala u pripremi vizualnog izgleda glumaca.",
    ],
    plans: [
      { title: "Catering u Vrtu Eden", description: "Izrada kostima i odjevnih elemenata za potrebe cateringa." },
      { title: "Inkluzivni mjuzikl „Klupko“", description: "Izrada i prilagodba kostima za sudionike mjuzikla." },
      { title: "Nova predstava povodom 10 godina rada Udruge Iskra svjetlosti", description: "Osmišljavanje i izrada kostima za novu predstavu povodom 10. obljetnice Udruge i otvaranja Edena." },
    ],
    plansIntro: "U sljedećoj godini sudjelujem u pripremi tri projekta:",
    closing: "Kroz ove projekte pružam podršku Udruzi svojim iskustvom u šivanju, izradi kostima i kreativnom radu.",
  },
];
