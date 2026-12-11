// Vocabulary for the site search: what people type (in several languages) → what the indicators are called.
//
// Every group says: "an indicator whose title contains one of the `t` phrases (and none of the `n` words)
// is also known under all the words in `w`". The engine attaches those words to the indicator when the
// index is loaded, so a query in French, Spanish or plain trader slang finds the German/English title.
// Phrases in `t` need all their words in the title; words are compared accent- and case-insensitively.

export const GROUPS = [
  { id: 'policy', cb: true,
    t: ['policy rate', 'leitzins', 'fed funds', 'federal funds'],
    w: `leitzins leitzinsen leitzinssatz zins zinsen zinssatz zinsniveau zinspolitik geldpolitik notenbank zentralbank zinsentscheid zinsentscheidung zinserhoehung zinssenkung
        interest rate interest rates key rate benchmark rate base rate refinancing rate central bank monetary policy rate hike rate cut overnight rate discount rate bank rate
        taux directeur taux interet taux banque centrale politique monetaire tipo de interes tipos de interes tasa de interes tasa de politica monetaria tasa de referencia banco central
        tasso di interesse tassi tasso ufficiale tasso di riferimento banca centrale politica monetaria taxa de juro taxa de juros taxa basica banco central rente rentetarief rentebeslutning
        faiz faiz orani merkez bankasi stopa procentowa stopy procentowe bank centralny politika pieniezna 金利 政策金利 利率 基准利率 ставка ключевая ставка процентная ставка` },
  { id: 'yield', t: ['yield', 'rendite'], n: ['curve', 'kurve', 'gap', 'differenz'],
    w: `rendite renditen anleihe anleihen staatsanleihe staatsanleihen bundesanleihe bund bundesanleihen zins zinsen kapitalmarkt kapitalmarktzins langfristiger zins
        yield yields bond bonds bond yield government bond treasury treasuries gilt gilts jgb btp oat bonos long term rate benchmark yield
        rendement obligation obligations emprunt etat rendimiento rendimientos bono bonos deuda soberana rendimento obrigacoes rendimenti titoli di stato obbligazioni
        rendement staatsobligatie tahvil getiri tahvil faizi rentownosc obligacje 利回り 国債 国债 收益率 доходность облигации` },
  { id: 'curve', t: ['yield curve', 'zinskurve'],
    w: `zinskurve renditekurve inverse inversion invertiert rezessionsindikator rezessionssignal rezession terminstruktur laufzeitenpraemie
        yield curve inverted inversion recession indicator recession signal term spread curve steepening flattening
        courbe des taux courbe curva de tipos curva de rendimientos curva dei rendimenti curva de juros` },
  { id: 'mortgage', t: ['mortgage', 'hypothek'],
    w: `hypothek hypothekenzins hypothekenzinsen hypothekarzins baufinanzierung bauzins bauzinsen immobilienkredit immobilienfinanzierung wohnbaukredit wohnungsbaukredit eigenheim
        mortgage rate mortgage rates home loan housing loan home loans fixed rate freddie mac 30 year fixed zins zinsen interest rate
        pret immobilier taux hypothecaire credit immobilier hipoteca tipo hipotecario tasas hipotecarias mutuo tasso mutuo mutui ipoteca hipoteca hypotheek hypotheekrente ipotek konut kredisi` },
  { id: 'inflation', t: ['inflation', 'cpi', 'hicp', 'hvpi'], n: ['expectation', 'erwartung', 'gap', 'differenz', 'core', 'kern'],
    w: `inflation inflationsrate teuerung teuerungsrate preissteigerung preissteigerungen preise preisniveau preisentwicklung verbraucherpreise verbraucherpreisindex konsumentenpreise lebenshaltungskosten geldentwertung preisanstieg
        consumer prices consumer price index cost of living price index prices price level price growth price pressure inflation rate headline inflation
        inflacion indice de precios precios ipc costo de vida inflazione prezzi prezzo prezzi al consumo carovita inflacao ipca precos custo de vida inflatie prijzen consumentenprijzen enflasyon tuketici fiyatlari
        inflacja ceny infla prix a la consommation indice des prix hausse des prix cout de la vie ipc ipch インフレ 物価 消費者物価 通胀 通货膨胀 物价 инфляция цены` },
  { id: 'core', t: ['core inflation', 'kerninflation', 'core cpi', 'cpi kern', 'core pce', 'kern pce', 'core ppi', 'ppi kern'],
    w: `kerninflation kernrate kernteuerung inflation ohne energie und nahrungsmittel ohne energie preise verbraucherpreise
        core inflation underlying inflation excluding food and energy ex food and energy sticky prices core rate prices inflation
        inflacion subyacente inflation sous jacente inflazione core inflazione di fondo inflacao subjacente コアcpi 核心通胀 базовая инфляция` },
  { id: 'pce', t: ['pce'], w: `personal consumption expenditures konsumausgaben privater konsum fed inflationsmass bevorzugtes inflationsmass inflation preise fed preferred inflation gauge consumption deflator konsumdeflator` },
  { id: 'ppi', t: ['ppi'],
    w: `erzeugerpreise erzeugerpreisindex produzentenpreise grosshandelspreise preise inflation
        producer prices producer price index wholesale prices input prices pipeline inflation prices prix a la production prix producteur precios de produccion precios al productor prezzi alla produzione prezzi produttore` },
  { id: 'inflexp', t: ['inflation expectation', 'inflationserwartung', 'price expectations', 'preiserwartungen', 'breakeven'],
    w: `inflationserwartung inflationserwartungen preiserwartungen erwartungen breakeven 5y5y marktbasierte inflationserwartung inflation
        inflation expectations expected inflation price expectations market expectations attentes d inflation anticipations expectativas de inflacion aspettative di inflazione aspettative` },
  { id: 'unemp', t: ['unemployment rate', 'arbeitslosenquote', 'unemployment'], n: ['gap'],
    w: `arbeitslosigkeit arbeitslosenquote arbeitslosenrate arbeitslosen arbeitslos erwerbslosigkeit erwerbslosenquote arbeitsmarkt jobs
        unemployment unemployment rate joblessness jobless labour market labor market unemployed
        chomage taux de chomage marche du travail demandeurs d emploi desempleo paro tasa de desempleo tasa de paro mercado laboral disoccupazione tasso di disoccupazione mercato del lavoro
        desemprego taxa de desemprego werkloosheid werkloosheidspercentage issizlik issizlik orani bezrobocie stopa bezrobocia 失業率 失業 失业率 失业 безработица уровень безработицы` },
  { id: 'claims', t: ['initial claims', 'erstantraege'],
    w: `erstantraege arbeitslosenhilfe arbeitslosenantraege arbeitslosengeld wochenzahlen woechentlich arbeitsmarkt entlassungen
        jobless claims initial jobless claims unemployment claims weekly claims unemployment benefits layoffs labour market labor market` },
  { id: 'emp', t: ['employment', 'beschaeftigung', 'nonfarm', 'payrolls', 'erwerbstaetigenquote'],
    w: `beschaeftigung beschaeftigte erwerbstaetige erwerbstaetigenquote arbeitsplaetze arbeitsmarkt arbeitsmarktbericht jobbericht jobs stellen stellenaufbau stellenzuwachs
        employment employed jobs report job report nonfarm payrolls non farm nfp payrolls labour market labor market job growth employment rate
        emploi emploi salarie marche du travail empleo ocupacion mercado laboral occupazione lavoro emprego werkgelegenheid arbeidsmarkt istihdam zatrudnienie 雇用 就业 занятость рынок труда` },
  { id: 'jolts', t: ['job openings', 'offene stellen'],
    w: `offene stellen stellenangebote freie stellen vakanzen arbeitsmarkt jolts job openings vacancies labour market labor market emplois vacants vacantes posti vacanti ofertas de empleo` },
  { id: 'wages', t: ['wage', 'lohn'],
    w: `lohn loehne lohnwachstum lohnentwicklung gehalt gehaelter einkommen verdienste stundenlohn tarifloehne arbeitsmarkt
        wages wage growth salaries salary earnings average hourly earnings pay income labour market labor market
        salaires salarios salari salario salarios salarios loonontwikkeling lonen maas ucret wynagrodzenia 賃金 工资 зарплата зарплаты` },
  { id: 'gdp', t: ['gdp', 'bip'],
    n: ['debt', 'schulden', 'credit', 'kredit', 'privatkredit', 'haushaltsschulden', 'bilanz', 'balance', 'sheet', 'zinslast', 'interest', 'haushaltssaldo', 'surplus', 'deficit', 'defizit', 'fed', 'ezb', 'ecb', 'boj'],
    w: `bip bruttoinlandsprodukt wirtschaftswachstum wachstum konjunktur wirtschaftsleistung volkswirtschaft wirtschaft rezession
        gdp gross domestic product economic growth growth economy output recession real gdp gdp growth
        pib produit interieur brut croissance croissance economique economie producto interno bruto crecimiento crecimiento economico economia prodotto interno lordo pil crescita
        produto interno bruto crescimento bruto binnenlands product bbp groei economische groei gsyih buyume pkb wzrost gospodarczy 国内総生産 国内生产总值 经济增长 ввп рост экономики` },
  { id: 'debt', t: ['debt', 'schulden'], n: ['household', 'haushaltsschulden', 'privat', 'private'],
    w: `staatsverschuldung staatsschulden schuldenquote schuldenstand verschuldung staatsverschuldung oeffentliche schulden haushalt schuldenberg
        public debt government debt national debt sovereign debt debt ratio debt to gdp debt burden fiscal
        dette publique dette deuda publica deuda soberana debito pubblico debito divida publica staatsschuld schuldquote devlet borcu dlug publiczny` },
  { id: 'hhdebt', t: ['household debt', 'haushaltsschulden'],
    w: `haushaltsschulden privatverschuldung privatschulden verbraucherschulden haushaltsverschuldung private haushalte kredite
        household debt consumer debt private debt households leverage dette des menages deuda de los hogares indebitamento delle famiglie` },
  { id: 'deficit', t: ['deficit', 'haushaltssaldo', 'surplus'],
    w: `haushaltsdefizit staatsdefizit defizit budgetdefizit haushaltssaldo ueberschuss staatshaushalt budget haushalt neuverschuldung staatsfinanzen fiskalpolitik
        budget deficit fiscal deficit fiscal balance budget balance government deficit public finances surplus fiscal policy
        deficit budgetaire deficit public deficit fiscal deficit publico disavanzo deficit orcamental begrotingstekort` },
  { id: 'interestburden', t: ['interest gdp', 'zinslast'],
    w: `zinslast zinsausgaben zinskosten schuldendienst staatsausgaben zinsen zinsbelastung interest burden interest expense debt service interest payments charge de la dette carga de intereses` },
  { id: 'cover', t: ['interest cover', 'zinsdeckung'],
    w: `zinsdeckung zinsdeckungsgrad schuldendienstquote schuldendienst interest coverage interest cover debt service ratio coverage ratio` },
  { id: 'credit', t: ['private credit', 'privatkredit'],
    w: `privatkredit kreditvergabe kreditvolumen bankkredite kredite kreditwachstum verschuldung private haushalte unternehmen
        private credit bank lending credit lending loans credit growth credit volume credit private credito privato credito crédito privado` },
  { id: 'delinq', t: ['delinquencies', 'ausfaelle'],
    w: `kreditausfaelle zahlungsausfaelle kreditkartenausfaelle zahlungsrueckstaende ausfallrate kreditkarte kreditkarten insolvenzen
        delinquencies card delinquencies credit card defaults loan defaults credit card arrears non performing loans npl overdue impayes morosidad` },
  { id: 'consumer', t: ['consumer confidence', 'verbrauchervertrauen', 'consumer sentiment', 'verbraucherstimmung'],
    w: `verbrauchervertrauen verbraucherstimmung konsumklima konsumentenvertrauen verbraucherklima stimmung konsumentenstimmung umfrage gfk michigan
        consumer confidence consumer sentiment consumer climate michigan sentiment umcsi survey sentiment
        confiance des consommateurs confianza del consumidor fiducia dei consumatori confianca do consumidor consumentenvertrouwen tuketici guveni zaufanie konsumentow 消費者信頼感 消費者信心 потребительское доверие` },
  { id: 'mfg', t: ['industrial confidence', 'industrievertrauen', 'manufacturing sentiment', 'industrie stimmung'],
    w: `industrievertrauen industrie stimmung industriestimmung einkaufsmanagerindex einkaufsmanager pmi ism ifo geschaeftsklima geschaeftsklimaindex produzierendes gewerbe fertigung unternehmensstimmung umfrage stimmung
        manufacturing sentiment manufacturing pmi industrial confidence business climate business confidence purchasing managers index empire state philly fed dallas fed regional fed surveys survey sentiment
        confiance industrie confianza industrial fiducia imprese industria industriel` },
  { id: 'svc', t: ['services confidence', 'dienstleistungsvertrauen', 'services sentiment', 'dienstleistungs stimmung'],
    w: `dienstleistungsvertrauen dienstleistungs stimmung dienstleistungssektor dienstleister dienstleistungen tertiaerer sektor einkaufsmanagerindex pmi stimmung umfrage
        services confidence services sentiment services pmi service sector ism services nmi survey sentiment secteur des services sector servicios settore servizi` },
  { id: 'constr', t: ['construction confidence', 'bauvertrauen', 'construction output', 'bauproduktion'],
    w: `bauvertrauen bauproduktion bauwirtschaft bausektor bau bauleistung bautaetigkeit baugewerbe konstruktion immobilien stimmung produktion
        construction confidence construction output construction sector building activity construction industry batiment construccion costruzioni` },
  { id: 'retailconf', t: ['retail confidence', 'einzelhandelsvertrauen'],
    w: `einzelhandelsvertrauen einzelhandel handel handelsvertrauen stimmung retail confidence retail sentiment retailers trade sentiment confiance commerce de detail` },
  { id: 'capu', t: ['capacity', 'kapazitaetsauslastung'],
    w: `auslastung kapazitaetsauslastung produktionskapazitaet industrieauslastung kapazitaeten capacity utilization capacity utilisation factory utilization slack tcu utilisation des capacites utilizacion de la capacidad utilizzo della capacita` },
  { id: 'hp', t: ['house prices', 'hauspreise', 'immobilienpreise', 'hpi'],
    w: `hauspreise immobilienpreise wohnungspreise haeuserpreise immobilien wohnimmobilien immobilienmarkt immobilienblase wohnen preise miete
        house prices home prices property prices real estate housing market house price index case shiller housing prices bubble
        prix de l immobilier prix immobiliers immobilier precios de vivienda precio de la vivienda vivienda prezzi immobiliari immobili precos imobiliarios huizenprijzen konut fiyatlari ceny nieruchomosci 住宅価格 房价 цены на жильё недвижимость` },
  { id: 'permits', t: ['permits', 'baugenehmigungen'],
    w: `baugenehmigungen baugenehmigung bewilligungen bauvorhaben wohnungsbau bautaetigkeit immobilien neubau building permits construction permits housing permits permis de construire permisos de construccion permessi di costruzione` },
  { id: 'starts', t: ['housing starts', 'baubeginne'],
    w: `baubeginne baubeginn wohnungsbau neubau neubauten bautaetigkeit immobilien housing starts new construction new homes building starts mises en chantier viviendas iniciadas avvii di costruzione` },
  { id: 'm2', t: ['m2', 'geldmenge', 'money supply'],
    w: `geldmenge geldmengenaggregat geldmenge m2 geldvolumen liquiditaet geld money supply money stock liquidity money masse monetaire oferta monetaria base monetaria massa monetaria` },
  { id: 'cbsheet', cb: true, t: ['balance sheet', 'bilanz'], n: ['leistungsbilanz'],
    w: `bilanz bilanzsumme notenbankbilanz zentralbankbilanz qe qt quantitative lockerung quantitative easing quantitative tightening geldpolitik liquiditaet anleihekaeufe notenbank zentralbank
        balance sheet central bank balance sheet quantitative easing quantitative tightening monetary policy asset purchases bond buying liquidity central bank assets
        bilan banque centrale balance banco central bilancio banca centrale` },
  { id: 'nfci', t: ['financial conditions', 'finanzierungsbedingungen'],
    w: `finanzierungsbedingungen finanzmarktbedingungen finanzielle bedingungen kreditbedingungen finanzstress nfci chicago fed liquiditaet risikoappetit
        financial conditions financial stress credit conditions chicago fed risk appetite liquidity conditions financieres condiciones financieras condizioni finanziarie` },
  { id: 'epu', t: ['policy uncertainty', 'politische unsicherheit'],
    w: `unsicherheit politische unsicherheit wirtschaftspolitische unsicherheit epu volatilitaet risiko geopolitik handelskrieg zoelle politik
        uncertainty policy uncertainty economic policy uncertainty epu risk geopolitical trade war tariffs politics incertitude incertidumbre incertezza` },
  { id: 'retail', t: ['retail sales', 'einzelhandel'], n: ['vertrauen', 'confidence'],
    w: `einzelhandel einzelhandelsumsatz einzelhandelsumsaetze handelsumsatz konsum konsumausgaben privater konsum umsatz verbraucher
        retail sales retail consumption consumer spending sales spending ventes au detail ventas minoristas vendite al dettaglio vendas a retalho detailhandel perakende satislar sprzedaz detaliczna 小売売上高 零售销售 розничные продажи` },
  { id: 'ip', t: ['industrial production', 'industrieproduktion'],
    w: `industrieproduktion industrielle produktion produktion produzierendes gewerbe industrie output fertigung
        industrial production manufacturing output production factory output industry production industrielle producción industrial produzione industriale producao industrial industriele productie sanayi uretimi produkcja przemyslowa 鉱工業生産 工业生产 промышленное производство` },
  { id: 'reer', t: ['real exchange rate', 'realer wechselkurs'],
    w: `realer wechselkurs wechselkurs waehrung handelsgewichtet wettbewerbsfaehigkeit aufwertung abwertung reer real effective exchange rate exchange rate currency competitiveness trade weighted taux de change reel tipo de cambio real cambio reale` },
  { id: 'ratediff', t: ['rate gap', 'rate differential', 'leitzinsdifferenz', 'zinsdifferenz'],
    w: `zinsdifferenz zinsunterschied zinsgefaelle leitzinsdifferenz zinsdifferential carry carry trade rate differential interest rate differential rate spread rate gap policy rate gap differentiel de taux diferencial de tipos differenziale dei tassi` },
  { id: 'yielddiff', t: ['yield gap', 'renditedifferenz'],
    w: `renditedifferenz renditeabstand zinsunterschied anleihenspread spread carry yield spread yield gap bond spread rendite anleihen` },
  { id: 'inflgap', t: ['inflation gap', 'inflationsdifferenz'],
    w: `inflationsdifferenz inflationsunterschied inflationsgefaelle inflation differential inflation gap inflationsdifferential differenzial de inflacion` },
  { id: 'unempgap', t: ['unemployment gap', 'arbeitsmarkt differenz'],
    w: `arbeitsmarkt differenz arbeitslosigkeit unterschied arbeitslosenquote unemployment gap unemployment differential labour market labor market` },
  { id: 'stocks', t: ['relative stock returns', 'relative aktienrendite'],
    w: `aktien aktienrendite aktienmarkt boerse aktienindex indizes performance outperformance stocks equities stock market equity returns indices shares` },
  { id: 'bop', t: ['current account', 'leistungsbilanz'],
    w: `leistungsbilanz zahlungsbilanz handelsbilanz aussenhandel aussenwirtschaft export exporte import importe handelsueberschuss handelsdefizit
        current account current account balance trade balance balance of payments exports imports trade surplus trade deficit balance courante balanza por cuenta corriente` },
  { id: 'spread', t: ['spread vs bunds', 'spread zu bunds'],
    w: `spread bund spread risikoaufschlag renditeaufschlag aufschlag bunds bundesanleihen rendite anleihen kreditrisiko eurokrise btp bund spread spread vs bunds yield spread risk premium sovereign spread` },
  { id: 'oil', t: ['oil price', 'oelpreis'],
    w: `oelpreis oel rohoel erdoel brent wti energie energiepreise rohstoffe rohstoff benzin oil oil price crude crude oil energy energy prices commodity commodities brent crude petrol petrole prix du petrole petroleo precio del petroleo petrolio 原油 石油 нефть цена нефти` },
  { id: 'iron', t: ['iron ore', 'eisenerzpreis'], w: `eisenerz eisenerzpreis eisen erz stahl rohstoffe metalle iron ore iron steel metals commodity commodities mineral de fer mineral de hierro minerale di ferro` },
  { id: 'coal', t: ['coal price', 'kohlepreis'], w: `kohle kohlepreis steinkohle energie rohstoffe coal coal price thermal coal newcastle energy commodity commodities charbon carbon carbone` },
];

// How a currency is called in everyday speech (added to every currency-pair indicator).
export const CURRENCIES = {
  EUR: 'euro eur europaeische waehrung',
  USD: 'usd dollar us dollar us-dollar amerikanischer dollar greenback buck',
  GBP: 'gbp pfund pound sterling british pound britisches pfund cable',
  JPY: 'jpy yen japanischer yen',
  CAD: 'cad kanadischer dollar canadian dollar loonie',
  AUD: 'aud australischer dollar australian dollar aussie',
  NZD: 'nzd neuseeland dollar new zealand dollar kiwi',
  CHF: 'chf franken schweizer franken swiss franc franc suisse',
  SEK: 'sek schwedische krone swedish krona krona kronor krone',
  NOK: 'nok norwegische krone norwegian krone krone',
  TRY: 'try tuerkische lira turkish lira lira',
  KRW: 'krw won suedkoreanischer won korean won',
  INR: 'inr rupie indische rupie indian rupee rupee',
  ILS: 'ils schekel israelischer schekel israeli shekel shekel',
  MXN: 'mxn peso mexikanischer peso mexican peso',
  BRL: 'brl real brasilianischer real brazilian real',
  CLP: 'clp chilenischer peso chilean peso peso',
  ZAR: 'zar rand suedafrikanischer rand south african rand rand',
  PLN: 'pln zloty polnischer zloty polish zloty',
  CZK: 'czk tschechische krone czech koruna koruna krone',
  HUF: 'huf forint ungarischer forint hungarian forint',
};

// Currency-pair indicators answer to all of these.
export const PAIR_WORDS = `wechselkurs wechselkurse devisen devisenkurs waehrung waehrungen waehrungspaar forex fx kurs
  exchange rate exchange rates currency currencies currency pair spot rate taux de change devise cambio tipo de cambio divisa valuta wisselkoers kur 外国為替 外汇 汇率 валюта курс`;

// Central banks (attached to the policy-rate and balance-sheet indicators of the country).
export const CENTRAL_BANKS = {
  us: 'fed federal reserve fomc', de: 'ezb ecb europaeische zentralbank bundesbank', fr: 'ezb ecb banque de france', it: 'ezb ecb banca d italia', es: 'ezb ecb banco de espana',
  nl: 'ezb ecb', be: 'ezb ecb', at: 'ezb ecb', pt: 'ezb ecb', ie: 'ezb ecb', fi: 'ezb ecb', gr: 'ezb ecb', sk: 'ezb ecb',
  gb: 'boe bank of england', ch: 'snb schweizerische nationalbank swiss national bank', se: 'riksbank', no: 'norges bank', dk: 'nationalbanken',
  pl: 'nbp', cz: 'cnb', hu: 'mnb', tr: 'tcmb tuerkische zentralbank', jp: 'boj bank of japan nippon ginko', kr: 'bok bank of korea', in: 'rbi reserve bank of india',
  il: 'bank of israel', ca: 'boc bank of canada', mx: 'banxico', br: 'bcb banco central do brasil selic', cl: 'bcch banco central de chile',
  au: 'rba reserve bank of australia', nz: 'rbnz reserve bank of new zealand', za: 'sarb south african reserve bank',
};

// Other names of a country (the German and English names come from countries.json).
export const COUNTRY_ALIASES = {
  us: 'usa u.s. america amerika vereinigte staaten vereinigten staaten amerikanisch american etats unis estados unidos stati uniti',
  de: 'deutschland deutsch deutsche german allemagne alemania germania alemanha duitsland niemcy almanya',
  fr: 'frankreich franzoesisch french france francia franca frankrijk francja fransa',
  it: 'italien italienisch italian italie italia itália italie italië wlochy',
  es: 'spanien spanisch spanish espagne espana españa spagna espanha spanje hiszpania ispanya',
  nl: 'niederlande holland dutch netherlands pays bas paises bajos paesi bassi nederland',
  be: 'belgien belgisch belgian belgique belgica belgio belgie',
  at: 'oesterreich österreich austrian autriche austria osterreich',
  pt: 'portugal portugiesisch portuguese',
  ie: 'irland irish ireland irlande irlanda',
  fi: 'finnland finnish finland finlande finlandia suomi',
  gr: 'griechenland greek greece grece grecia grecia',
  sk: 'slowakei slovak slovakia slovaquie eslovaquia slovacchia',
  gb: 'vereinigtes koenigreich grossbritannien england britain british uk u.k. gb royaume uni reino unido regno unito great britain britisch',
  ch: 'schweiz swiss suisse suiza svizzera zwitserland',
  se: 'schweden swedish suede suecia svezia zweden sverige',
  no: 'norwegen norwegian norvege noruega norvegia noorwegen norge',
  dk: 'daenemark danish danemark dinamarca danimarca denemarken danmark',
  pl: 'polen polish pologne polonia polska',
  cz: 'tschechien tschechische republik czech czech republic tchequie chequia cechia',
  hu: 'ungarn hungarian hongrie hungria ungheria magyarorszag',
  tr: 'tuerkei turkei turkey turkiye turquie turquia turchia turks turkish',
  jp: 'japanisch japanese japon japao giappone nippon nihon',
  kr: 'suedkorea korea south korea sudkorea coree du sud corea del sur corea del sud',
  in: 'indien indian inde bharat',
  il: 'israelisch israeli',
  ca: 'kanada canadian canada kanadisch',
  mx: 'mexiko mexican mexique mexico messico',
  br: 'brasilien brazilian bresil brasil brasile',
  cl: 'chilenisch chilean chili',
  au: 'australien australian australie australia',
  nz: 'neuseeland new zealand nouvelle zelande nueva zelanda nuova zelanda',
  za: 'suedafrika south africa sudafrika afrique du sud sudafrica africa do sul',
};

export const STOPWORDS = new Set(`der die das den dem des ein eine einer von vom zu zum zur im in am an auf fuer mit und oder bei nach ueber
  the a an of for and or in on at to by with from vs versus
  le la les un une du de des d l et ou en pour sur au aux
  el los las un una del y o por con para
  il lo gli i di da e per con
  em o os as um uma do da dos das e para
  het een van voor en met`.split(/\s+/));
