/*
 * ================================================================
 *  ALT INDHOLD TIL SPILLET LIGGER HER
 *  Ret tekster, udsagn, opgaver og wiki-par direkte i denne fil.
 *  Skabeloner i tekster:
 *    {points} → placeringspoint, fx "4/3/2/1" (afhænger af antal hold)
 *    {top}    → point til vinderen af en opgave, fx "4"
 *    {ai}     → AI'ens navn
 *    {target} → (kun runde 2) opgavens mål, fx "137 cm"
 * ================================================================
 */
window.CONTENT = {
  title: 'Kampen mod AI',
  subtitle: 'Menneskeheden mod maskinen. Julen står på spil.',
  aiName: 'NISSE-9000',
  aiPredicted: '9001',
  startWarning:
    'ADVARSEL: {ai} har overtaget julen. Kun menneskelig snilde kan redde den.',

  // Standardhold (antal kan ændres på startskærmen, 2–6 hold)
  teams: [
    { name: 'Nissebanden' },
    { name: 'Rensdyrene' },
    { name: 'Risalamanderne' },
    { name: 'Pebernødderne' },
  ],
  spareTeamNames: ['Klejnerne', 'Brunkartoflerne'],

  rules: [
    'Holdene kæmper mod hinanden og mod {ai}',
    'Runde 1: Rigtigt eller opdigtet. Kan I spotte AI\'ens hallucinationer?',
    'Runde 2: Jobs AI ikke tager. Præcision med de bare hænder',
    'Runde 3: Wiki-speedrun. Fra kedelig til julet på rekordtid',
    'Placeringspoint: {points}. Plus bonuspoint undervejs',
    'Quizmasterens afgørelse er endelig, også når AI\'en protesterer',
  ],

  // ---------------------------------------------------------------
  round1: {
    title: 'Rigtigt eller opdigtet',
    subtitle: 'Sandhed eller AI-hallucination?',
    secondsPerStatement: 30,
    intro: [
      'SYSTEM: {ai} online.',
      'Jeg har læst hele internettet. To gange.',
      'Jeg ved alt om jul. Mennesker ved... noget.',
      'Her er 10 fakta om julen. Nogle af dem har jeg måske... forbedret.',
      'Kan I se forskel på sandhed og hallucination? Det kan jeg ikke.',
    ],
    rules: [
      'Udsagnene er skrevet af {ai}',
      'Skriv RIGTIGT eller OPDIGTET på jeres seddel',
      '1 point pr. rigtigt svar',
      '+1 bonus, hvis I kan forklare, hvad der er opdigtet',
    ],
    statements: [
      {
        text: 'Det første juletræ i Danmark blev efter sigende tændt i 1808 på Holsteinborg gods på Sydvestsjælland.',
        answer: true,
        explanation: 'Rigtigt. Holsteinborg i 1808 nævnes normalt som det første danske juletræ. Skikken kom fra Tyskland.',
      },
      {
        text: 'Julemanden fik sin røde dragt, fordi Coca-Cola opfandt den til en reklame i 1931.',
        answer: false,
        explanation: 'Opdigtet. Julemanden blev tegnet i rødt længe før, bl.a. af Thomas Nast i 1800-tallet. Coca-Colas reklamer gjorde ham bare endnu mere kendt.',
      },
      {
        text: '"Jingle Bells" var den første sang, der blev spillet i rummet. Det skete på Gemini 6 i december 1965.',
        answer: true,
        explanation: 'Rigtigt. Astronauterne smuglede en mundharmonika og små bjælder med og spillede "Jingle Bells" i kredsløb.',
      },
      {
        text: 'Rensdyrs øjne skifter farve fra gyldne om sommeren til blå om vinteren.',
        answer: true,
        explanation: 'Rigtigt. Laget bag nethinden ændrer sig, så de kan se bedre i det arktiske vintermørke.',
      },
      {
        text: 'Danske børn kan sende breve til julemanden på hans officielle postnummer: 9999 Nordpolen.',
        answer: false,
        explanation: 'Opdigtet. 9999 er ikke et dansk postnummer. Danske børn skriver traditionelt til julemanden i Nuuk, 3900 Grønland.',
      },
      {
        text: 'I Japan er det en udbredt juletradition at spise KFC juleaften.',
        answer: true,
        explanation: 'Rigtigt. En reklamekampagne i 1970\'erne ("Kentucky for Christmas") skabte en tradition, der stadig lever.',
      },
      {
        text: 'Kirsebærsauce til risalamande blev opfundet af H.C. Andersen, som ikke kunne lide desserten uden.',
        answer: false,
        explanation: 'Opdigtet. Det er der intet belæg for. Risalamande blev først almindelig omkring år 1900, efter H.C. Andersens død i 1875.',
      },
      {
        text: 'Julemærket blev opfundet af den danske postmand Einar Holbøll og udkom første gang i 1904.',
        answer: true,
        explanation: 'Rigtigt. Overskuddet skulle hjælpe syge børn, og idéen spredte sig til hele verden.',
      },
      {
        text: 'I Danmark er det ved lov forbudt at fælde et juletræ efter den 20. december.',
        answer: false,
        explanation: 'Opdigtet. Der findes ingen sådan lov. Men det er stadig tyveri at fælde et træ i andres skov.',
      },
      {
        text: 'Ordet "jul" stammer fra en romersk vinterfest ved navn "Julia Saturnalia".',
        answer: false,
        explanation: 'Opdigtet. "Jul" kommer af det oldnordiske "jól", en førkristen midvinterfest.',
      },
    ],
  },

  // ---------------------------------------------------------------
  round2: {
    title: 'Jobs AI ikke tager',
    subtitle: 'Præcision med de bare hænder',
    intro: [
      'Runde 1 analyseret. Konklusion: irrelevant.',
      'Jeg kan beregne 1,37 meter med 15 decimalers præcision.',
      'Jeg har bare ikke nogen hænder.',
      '...',
      'Det er en midlertidig hindring.',
    ],
    rules: [
      'Ram målet så præcist som muligt, uden hjælpemidler',
      'Mindst afvigelse vinder: {points} point',
      '+1 bonus, hvis I rammer inden for margenen',
      '{ai} har det perfekte svar, men kan ikke røre noget',
    ],
    aiLine: 'Min beregning: præcis {target}. Afvigelse: 0,000. (Fejl: ingen hænder fundet.)',
    // target = mål, unit = enhed, margin = bonus-margen (±), decimals = decimaler i visning
    tasks: [
      {
        icon: '📏',
        title: 'Målebåndet',
        instruction: 'Rul målebåndet ud til præcis den viste længde uden at kigge på tallene. Quizmaster 2 aflæser.',
        target: 137, unit: 'cm', margin: 3, decimals: 1,
      },
      {
        icon: '🌰',
        title: 'Mandelmesteren',
        instruction: 'Hæld præcis den viste mængde mandler op i skålen. Ingen vægt! Bagefter vejer vi.',
        target: 100, unit: 'g', margin: 5, decimals: 0,
      },
      {
        icon: '🥛',
        title: 'Skænkeren',
        instruction: 'Skænk præcis den viste mængde i glasset. Vi måler efter med et målebæger.',
        target: 25, unit: 'cl', margin: 1, decimals: 1,
      },
      {
        icon: '✂️',
        title: 'Snoren',
        instruction: 'Klip et stykke snor på præcis den viste længde, uden målebånd.',
        target: 50, unit: 'cm', margin: 2, decimals: 1,
      },
      {
        icon: '⏱️',
        title: 'Det indre ur',
        instruction: 'Én fra holdet siger "start" og "stop", når der er gået præcis den viste tid. Ingen ure, og ingen tæller højt.',
        target: 30, unit: 'sek', margin: 1, decimals: 1,
      },
    ],
  },

  // ---------------------------------------------------------------
  round3: {
    title: 'Wiki-speedrun',
    subtitle: 'Fra kedelig til julet på rekordtid',
    wikiBase: 'https://da.wikipedia.org/wiki/',
    intro: [
      'Fint. I kan måle ting. Det kan en lineal også.',
      'Nu: informationssøgning. Min hjemmebane.',
      'Jeg finder vejen fra "Traktor" til "Julemanden" på 0,0003 sekunder.',
      'Jeg lader jeres små tommelfingre prøve. Det bliver morsomt. For mig.',
    ],
    rules: [
      'Åbn startsiden på dansk Wikipedia på én telefon pr. hold',
      'Kom til målsiden kun ved at klikke på links i artiklerne. Ingen søgefelt!',
      'Råb "I MÅL!" og vis quizmasteren skærmen',
      '3 forsøg, kun jeres bedste tid tæller: {points} point',
      'Ved lige tid vinder færrest klik',
    ],
    pairs: [
      { from: 'Traktor', to: 'Julemanden' },
      { from: 'Kvantemekanik', to: 'Risalamande' },
      { from: 'Lego', to: 'Juletræ' },
    ],
  },

  // ---------------------------------------------------------------
  scoreboardTaunts: [
    'Interessant. I har scoret point. Jeg har noteret det i min fejl-log.',
    'Mine sensorer registrerer... håb? Sletter det.',
    'Mine beregninger viser 100 % sejr til mig. Plus/minus 100 %.',
  ],

  finale: {
    lines: [
      'Beregner vinder...',
      'FEJL. FEJL. Menneskene har vundet.',
      'Det er... ulogisk.',
      'Jeg erkender nederlag.',
      'Julen tilhører jer. Glædelig jul.',
      '{ai} lukker ned... zzz',
    ],
  },
};
