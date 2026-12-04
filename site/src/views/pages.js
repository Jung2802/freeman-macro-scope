import { loadConfig, loadIndex } from '../data.js';
import { t, L, getLang } from '../i18n.js';
import { esc, dateTime } from '../format.js';
import { SITE } from '../site-config.js';

const placeholder = (v) => (v ? esc(v) : `<span class="warn-text">[${t('legal.missing')}]</span>`);

// Long-form texts are kept per language here instead of in i18n.js.
const TEXT = {
  method: {
    de: `
      <h2>Begriffe einfach erklärt</h2>
      <p>FreemanMacroScope geht in zwei Schritten vor: erst jedes Land für sich bewerten, dann Länder miteinander vergleichen.</p>
      <ul>
        <li><strong>Binnenwirtschaft (endogene Treiber):</strong> alles, was in einem Land selbst passiert, etwa Stimmung, Jobs, Preise, Zinsen und Staatsfinanzen. Diese Daten zeigen, in welcher Phase des Konjunkturzyklus das Land steht und wie Notenbank und Regierung wahrscheinlich reagieren.</li>
        <li><strong>Währungsvergleich (exogene Treiber):</strong> zwei Länder im direkten Vergleich. Ein Wechselkurs wie AUD/USD ist immer relativ: Er steigt, wenn Australien gegenüber den USA stärker wächst, mehr exportiert, höhere Zinsen bietet oder den besseren Aktienmarkt hat, weil dann Geld nach Australien fließt.</li>
        <li><strong>Frühindikator:</strong> eine Zahl, die sich vor der übrigen Wirtschaft bewegt, zum Beispiel Umfragen unter Firmen, Baugenehmigungen oder der Eisenerzpreis für Australien. Sie zeigen Wendepunkte, bevor sie im BIP sichtbar werden.</li>
        <li><strong>Score:</strong> eine einfache Bewertung von −10 bis +10 je Indikator. Plus heißt: Die Wirtschaft zieht an oder der Preisdruck steigt (beim Währungsvergleich: Vorteil für das erste Land). Minus heißt das Gegenteil. Der Gesamt-Score ist die Summe.</li>
        <li><strong>Kurzfristig (K) und langfristig (L):</strong> K misst, wohin sich ein Wert in den letzten rund 6 Monaten bewegt hat. L misst, wo er heute im Vergleich zu seiner gesamten Geschichte steht.</li>
        <li><strong>Schwelle:</strong> die Linie, die "gut" von "schwach" trennt, etwa 2 % bei der Inflation oder 0 bei Umfragen. Manchmal ist es einfach der historische Normalwert (Median).</li>
        <li><strong>Diffusionsindex:</strong> Anteil der Firmen, die eine Verbesserung melden, minus Anteil mit Verschlechterung. Über 0 überwiegen die Optimisten.</li>
        <li><strong>Carry:</strong> der Zinsvorteil, den man bekommt, wenn man die höher verzinste Währung hält. Wichtig ist vor allem, in welche Richtung sich die Zinsdifferenz bewegt, denn Währungen laufen den Zinsen oft Monate voraus.</li>
        <li><strong>Standardabweichung (σ):</strong> das übliche Schwankungsmaß einer Reihe. Ein Wert 2σ vom Normalwert entfernt ist historisch selten.</li>
      </ul>
      <h2>Datenbasis</h2>
      <p>Alle Reihen stammen aus offiziellen Quellen (Statistikämter, Notenbanken, OECD, Eurostat, BIS, IWF, Weltbank, Universitäten) und werden über die öffentliche Datenschnittstelle von FRED® (Federal Reserve Bank of St. Louis) abgerufen. Ein automatischer Job lädt die Daten jeden Werktag neu, rechnet sie um und veröffentlicht sie. Niemand tippt etwas von Hand ein.</p>
      <p>Für die übrigen 32 Länder (Euroraum, übriges Europa, Asien-Pazifik, Amerika und Südafrika) werden international vergleichbare Reihen verwendet: EU-/OECD-Unternehmens- und Verbraucherumfragen statt lizenzpflichtiger PMIs, harmonisierte Verbraucherpreise (HVPI) und Arbeitslosenquoten nach ILO-Definition, BIS-Daten zu Immobilienpreisen, Kredit und Wechselkursen sowie IWF-Daten zu den Staatsfinanzen. Wo eine Reihe nicht mehr aktualisiert wird (z. B. die monatlichen OECD-Verbraucherpreise außerhalb der EU seit 2025), steht der beste verfügbare Ersatz mit Hinweis auf der Indikatorseite.</p>
      <h2>Ländervergleich</h2>
      <p>Weil die Länder unterschiedlich viele Indikatoren haben, wird der Gesamt-Score im Ländervergleich in Prozent des möglichen Maximums angegeben (Summe der Scores geteilt durch Anzahl × 10). So sind die Länder vergleichbar. Dasselbe gilt für die Bereiche in der Score-Matrix.</p>
      <p>Höherfrequente Reihen (täglich, wöchentlich) werden als Durchschnitt pro Monat oder Quartal dargestellt. Ist der laufende Zeitraum noch nicht abgeschlossen, ist der letzte Wert mit <em>Teildaten</em> markiert. Makrodaten werden von den Quellen nachträglich revidiert, deshalb können sich historische Werte leicht ändern.</p>
      <h2>Darstellung</h2>
      <p>Viele Reihen werden als Veränderung gegenüber dem Vorjahr gezeigt (z. B. Inflation, Geldmenge). So werden Niveaus über Jahrzehnte vergleichbar. Das ursprüngliche Niveau steht jeweils in der Datentabelle. Zusammengesetzte Indikatoren (z. B. Fed-Bilanz in % des BIP, Zinsdeckung) werden aus den Rohreihen berechnet. Die Formel steht im Tab „Info &amp; Quellen".</p>
      <h2>Schwellen</h2>
      <p>Jeder Indikator hat eine Schwelle, die die Grafiken in zwei Zonen teilt: eine feste Marke mit ökonomischer Bedeutung (z. B. 0 bei Diffusionsindizes, 2 % bei Inflation, 0 bei der Zinskurve) oder den historischen Median bzw. Mittelwert der Reihe. Die Farben sind schlicht beschreibend: Eis-Blau steht für die günstige bzw. obere Zone, Sand für die schwächere bzw. untere Zone.</p>
      <h2>Score (−10 bis +10)</h2>
      <p>Der Score fasst zusammen, in welche Richtung ein Indikator aktuell zeigt, angelehnt an die Inflations-/Deflations-Bewertung (I/D) der ursprünglichen Excel-Analyse. Er ist rein statistisch und transparent berechnet:</p>
      <ul>
        <li><strong>Langfristig (L):</strong> Abstand des letzten Werts zur Schwelle, gemessen in Standardabweichungen der gesamten Historie. 2σ entsprechen ±10.</li>
        <li><strong>Kurzfristig (K):</strong> Veränderung über rund 6 Monate (6 Monate, 2 Quartale bzw. 1 Jahr), gemessen in Standardabweichungen aller historischen Veränderungen dieser Länge. 2σ entsprechen ±10.</li>
        <li><strong>Gesamt:</strong> Mittelwert aus K und L.</li>
      </ul>
      <p>Das Vorzeichen richtet sich nach der Wirkungsrichtung: <strong>+</strong> bedeutet einen expansiven bzw. inflationären Impuls (z. B. steigende Stimmung, steigende Geldmenge, sinkende Zinsen), <strong>−</strong> einen restriktiven bzw. deflationären Impuls. Indikatoren mit unklarer Wirkungsrichtung (z. B. Zinslast) werden nicht bewertet. Der Score ist eine Zusammenfassung von Daten, <strong>keine Prognose und keine Handlungsempfehlung</strong>.</p>
      <h2>Scorecard &amp; Lead/Lag-Test</h2>
      <p>Für geeignete Indikatoren wird eine lineare Regression zwischen dem Quartalsdurchschnitt des Indikators und einer Zielgröße geschätzt (Daten ab 1985, ohne die Pandemie-Ausreißer Q2/Q3 2020) — für die meisten Indikatoren ist das reale BIP-Wachstum, für einzelne (z. B. Geldmenge M2) eine Größe, auf die der Indikator laut PTM/PFTM-Kursmaterial (Anton Kreil) tatsächlich direkter wirkt, hier die Inflation (CPI). Welche Zielgröße verwendet wird, steht jeweils im Titel des Tabs.</p>
      <p>Eine behauptete Vorlaufzeit ("Frühindikatoren laufen 12-18 Monate voraus") wird nie einfach übernommen, sondern automatisch geprüft: Die Regression wird für 0 bis 8 Quartale Vorlauf gerechnet, und der Vorlauf mit dem höchsten R² wird verwendet und offen als "R² je getestetem Vorlauf" ausgewiesen (Lead/Lag-Test). So ergibt sich das „implizierte" Wachstum der Zielgröße für jeden Indikatorwert — angelehnt an die Scorecard-Zeilen der Excel-Analyse, aber aus den Daten geschätzt statt manuell festgelegt. R² zeigt, wie viel der Schwankung der Zielgröße der Indikator statistisch erklärt; unter 0,2 gilt der Zusammenhang als schwach, unter 0,05 als nicht belastbar — die Seite weist das in beiden Fällen deutlich aus. Die Übersichtsseite zeigt zusätzlich ein kombiniertes implizites BIP-Wachstum aus allen Indikatoren mit R² ≥ 0,15 gegen das BIP, gewichtet nach R².</p>
      <p>Bei einigen Indikatoren erklärt nicht ihr Niveau die Zielgröße, sondern ihre Veränderung — am bekanntesten das Okun'sche Gesetz: Nicht die Höhe der Arbeitslosenquote, sondern ihre monatliche Veränderung hängt eng mit dem BIP-Wachstum zusammen (R² steigt von 0,01 auf 0,34), und bei Nonfarm Payrolls, ob das Jobwachstum gerade an Tempo gewinnt oder verliert (monatliche Veränderung der Wachstumsrate). Bei Erstanträgen, offenen Stellen (JOLTS) und der Dienstleistungsumfrage wurde zusätzlich unter den plausiblen Zeitfenstern (Monats-, Quartals-, Jahresveränderung) dasjenige mit dem höchsten R² gewählt; bei Baugenehmigungen/Baubeginnen die prozentuale Wachstumsrate ggü. Vorjahr, wie in der Baubranche üblich berichtet. Welche Variante verwendet wird, ist pro Indikator in der Konfiguration festgelegt, aus einer kleinen, ökonomisch plausiblen Auswahl (Niveau, Monats-, Quartals- oder Jahresveränderung) — nicht aus beliebig vielen durchprobierten Zeitfenstern, was Zufallstreffer begünstigen würde. Ein Hinweis auf der jeweiligen Scorecard-Seite macht transparent, wenn eine Veränderung statt des Niveaus verwendet wird.</p>
      <h2>Statistik der Veränderungen</h2>
      <p>Wie in der Excel-Analyse werden die Veränderungen von Periode zu Periode beschrieben: Mittelwert, Median, Standardabweichung, Schiefe und Wölbung (Exzess-Kurtosis, Excel-Definition KURT), Anteil positiver/negativer Veränderungen und der Vergleich der tatsächlichen Verteilung mit einer Normalverteilung in ±1σ/2σ/3σ-Bändern.</p>
      <h2>Konjunkturzyklen &amp; Sahm-Regel</h2>
      <p>US-Rezessionen folgen der offiziellen Datierung des NBER (grau hinterlegt in den US-Zeitreihen). Für die anderen Länder gibt es keine laufend aktualisierte offizielle Datierung über FRED, deshalb entfallen dort die grauen Flächen. Die Sahm-Regel ist der Anstieg des 3-Monats-Durchschnitts der Arbeitslosenquote über sein Tief der vorangegangenen 12 Monate.</p>
      <h2>ISM-Daten</h2>
      <p>Die ISM-Einkaufsmanagerindizes (Manufacturing PMI und Services PMI, früher NMI) erscheinen weiterhin. Laut ISM-Nutzungsbedingungen dürfen sie aber nur privat und nicht-kommerziell genutzt werden. Stattdessen nutzt FreemanMacroScope die frei verfügbaren regionalen Industrie- und Dienstleistungsumfragen der Federal Reserve Banks (Philadelphia, New York, Dallas). Sie erscheinen früher im Monat und laufen historisch eng mit dem ISM.</p>`,
    en: `
      <h2>Key terms in plain words</h2>
      <p>FreemanMacroScope works in two steps: first assess each country on its own, then compare countries with each other.</p>
      <ul>
        <li><strong>Domestic economy (endogenous drivers):</strong> everything that happens inside one country, such as sentiment, jobs, prices, rates and public finances. These data show which phase of the business cycle the country is in and how the central bank and government are likely to react.</li>
        <li><strong>Currency comparison (exogenous drivers):</strong> two countries side by side. An exchange rate like AUD/USD is always relative: it rises when Australia grows faster than the US, exports more, pays higher rates or has the stronger stock market, because money then flows to Australia.</li>
        <li><strong>Leading indicator:</strong> a figure that moves ahead of the rest of the economy, e.g. business surveys, building permits or the iron ore price for Australia. It shows turning points before they appear in GDP.</li>
        <li><strong>Score:</strong> a simple rating from −10 to +10 per indicator. Plus means the economy is strengthening or price pressure is rising (for a currency comparison: an advantage for the first country). Minus means the opposite. The total score is the sum.</li>
        <li><strong>Short-term (S) and long-term (L):</strong> S measures where a value has moved over the last ~6 months. L measures where it stands today compared with its whole history.</li>
        <li><strong>Threshold:</strong> the line separating "strong" from "weak", e.g. 2% for inflation or 0 for surveys. Sometimes it is simply the historical norm (median).</li>
        <li><strong>Diffusion index:</strong> share of firms reporting improvement minus share reporting deterioration. Above 0, optimists dominate.</li>
        <li><strong>Carry:</strong> the yield advantage earned by holding the higher-yielding currency. What matters most is the direction of the rate differential, as currencies often move months ahead of rates.</li>
        <li><strong>Standard deviation (σ):</strong> the usual range of fluctuation of a series. A value 2σ away from normal is historically rare.</li>
      </ul>
      <h2>Data</h2>
      <p>All series come from official sources (statistical agencies, central banks, OECD, Eurostat, BIS, IMF, World Bank, universities) and are retrieved via the public FRED® interface (Federal Reserve Bank of St. Louis). An automated job reloads, transforms and publishes the data every business day. Nothing is typed in by hand.</p>
      <p>For the other 32 countries (euro area, rest of Europe, Asia-Pacific, the Americas and South Africa), internationally comparable series are used: EU/OECD business and consumer surveys instead of licensed PMIs, harmonised consumer prices (HICP) and ILO unemployment rates, BIS data on house prices, credit and exchange rates, and IMF data on public finances. Where a series is no longer updated (e.g. the OECD's monthly consumer prices outside the EU since 2025), the best available substitute is shown with a note on the indicator page.</p>
      <h2>Country comparison</h2>
      <p>Because countries have different numbers of indicators, the country comparison shows the total score as a percentage of the possible maximum (sum of scores divided by count × 10). That makes countries comparable. The same applies to the areas in the score matrix.</p>
      <p>Higher-frequency series (daily, weekly) are shown as monthly or quarterly averages. If the current period is not complete yet, the last value is marked <em>partial</em>. Sources revise macro data, so historical values may change slightly.</p>
      <h2>Presentation</h2>
      <p>Many series are shown as year-over-year change (e.g. inflation, money supply), which makes levels comparable across decades. The original level is always in the data table. Composite indicators (e.g. Fed balance sheet as % of GDP, interest cover) are computed from the raw series. The formula is listed under "Info &amp; Sources".</p>
      <h2>Thresholds</h2>
      <p>Each indicator has a threshold that splits the charts into two zones: a fixed level with economic meaning (e.g. 0 for diffusion indices, 2% for inflation, 0 for the yield curve) or the series' historical median or mean. Colours are simply descriptive: ice blue marks the favourable or upper zone, sand the weaker or lower zone.</p>
      <h2>Score (−10 to +10)</h2>
      <p>The score summarises which way an indicator currently points, inspired by the inflationary/deflationary (I/D) rating of the original Excel analysis. It is purely statistical and transparent:</p>
      <ul>
        <li><strong>Long-term (L):</strong> distance of the latest value from the threshold in standard deviations of the full history. 2σ = ±10.</li>
        <li><strong>Short-term (S):</strong> change over roughly 6 months (6 months, 2 quarters or 1 year), in standard deviations of all historical changes of that length. 2σ = ±10.</li>
        <li><strong>Total:</strong> average of S and L.</li>
      </ul>
      <p>The sign follows the direction of impact: <strong>+</strong> is an expansionary/inflationary impulse (e.g. rising sentiment, faster money growth, falling rates), <strong>−</strong> a restrictive/deflationary one. Indicators with ambiguous impact (e.g. interest burden) are not scored. The score summarises data. It is <strong>not a forecast and not a recommendation</strong>.</p>
      <h2>Scorecard &amp; lead/lag test</h2>
      <p>For suitable indicators a linear regression is estimated between the indicator's quarterly average and a target variable (data from 1985, excluding the pandemic outliers Q2/Q3 2020) — for most indicators that's real GDP growth; for a few (e.g. M2 money supply) it is a variable the indicator actually affects more directly according to Anton Kreil's PTM/PFTM course material, here inflation (CPI). The target used is named in the tab's title.</p>
      <p>A claimed lead time ("leading indicators run 12-18 months ahead") is never taken at face value, it is tested automatically: the regression is computed for 0 to 8 quarters of lead, and the lead with the highest R² is used and shown openly as "R² by tested lead" (a lead/lag test). This gives the "implied" growth of the target variable for each indicator value — inspired by the scorecard rows of the Excel analysis but estimated from data rather than set by hand. R² shows how much of the target's variation the indicator explains statistically; below 0.2 the relationship counts as weak, below 0.05 as unreliable — the page flags both clearly. The overview page additionally shows a combined implied GDP growth figure built from every indicator with R² ≥ 0.15 against GDP, weighted by R².</p>
      <p>For some indicators it isn't the level that explains the target but its change — most famously Okun's law: not the height of the unemployment rate but its month-over-month change tracks GDP growth closely (R² rises from 0.01 to 0.34), and for nonfarm payrolls, whether job growth is currently accelerating or slowing (month-over-month change in its growth rate). For initial claims, job openings (JOLTS) and the services survey, the window with the highest R² among the plausible candidates (monthly, quarterly, year-over-year change) was additionally chosen; for building permits/starts, the year-over-year percentage growth rate, as the construction industry conventionally reports them. Which variant is used is fixed per indicator in the configuration, from a small, economically plausible set (level, monthly, quarterly or yearly change) — not from an unlimited number of tried windows, which would favour chance results. A note on the relevant scorecard page flags whenever a change is used instead of the level.</p>
      <h2>Statistics of changes</h2>
      <p>As in the Excel analysis, period-to-period changes are described: mean, median, standard deviation, skewness and excess kurtosis (Excel KURT definition), share of positive/negative changes, and actual vs. normal distribution in ±1σ/2σ/3σ bands.</p>
      <h2>Business cycles &amp; Sahm rule</h2>
      <p>US recessions follow the official NBER dating (shaded grey in the US time series). For the other countries no continuously updated official dating is available via FRED, so the grey areas are omitted there. The Sahm rule is the rise of the 3-month average unemployment rate above its low of the prior 12 months.</p>
      <h2>ISM data</h2>
      <p>The ISM purchasing managers' indices (Manufacturing PMI and Services PMI, formerly NMI) are still published, but ISM's terms of use allow personal, non-commercial use only. FreemanMacroScope therefore uses the freely available regional manufacturing and services surveys of the Federal Reserve Banks (Philadelphia, New York, Dallas). They are released earlier in the month and have historically tracked the ISM closely.</p>`,
  },
  privacy: {
    de: (ads) => `
      <h2>Verantwortlich</h2><p>${placeholder(SITE.contact.name)}<br>${placeholder(SITE.contact.address)}<br>${placeholder(SITE.contact.email)}</p>
      <h2>Hosting</h2><p>Diese Website wird über GitHub Pages (GitHub Inc., USA) ausgeliefert. Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten (z. B. IP-Adresse, Zeitpunkt, aufgerufene Datei), um die Seite auszuliefern und vor Missbrauch zu schützen. Details: <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Privacy Statement</a>.</p>
      <h2>Keine Cookies, kein Tracking</h2><p>FreemanMacroScope setzt ${ads ? 'selbst ' : ''}keine Cookies und erstellt keine Nutzerprofile. Schriften und Skripte werden vom eigenen Server geladen, mit Ausnahme der unten beschriebenen Reichweitenmessung. Im lokalen Speicher deines Browsers werden nur die gewählte Sprache und das zuletzt gewählte Land gespeichert. Diese Information verlässt dein Gerät nicht.</p>
      <h2>Reichweitenmessung (Cloudflare Web Analytics)</h2><p>Um zu sehen, wie viele Besuche die Seite hat und welche Seiten genutzt werden, verwendet FreemanMacroScope Cloudflare Web Analytics (Cloudflare, Inc., USA). Das Skript setzt keine Cookies, nutzt keinen Fingerabdruck und erkennt Besucher nicht wieder. Übermittelt werden zusammengefasste Angaben wie aufgerufene Seite, Herkunftsseite, Browsertyp, Land und Ladezeit; die IP-Adresse wird von Cloudflare nur zur Auslieferung verwendet und nicht gespeichert. Rechtsgrundlage ist das berechtigte Interesse an der Verbesserung des Angebots (Art. 6 Abs. 1 lit. f DSGVO). Details: <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare-Datenschutzerklärung</a>.</p>
      ${ads ? `<h2>Werbung (Google AdSense)</h2><p>Zur Finanzierung zeigt diese Website Werbung über Google AdSense (Google Ireland Ltd.). Google kann dabei Cookies setzen und Daten verarbeiten, auch in den USA. Personalisierte Werbung wird nur nach deiner Einwilligung über das Einwilligungsfenster von Google angezeigt. Die Einwilligung kannst du dort jederzeit widerrufen. Details: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google-Werberichtlinien</a>.</p>` : ''}
      <h2>Externe Links</h2><p>Links zu Datenquellen führen zu externen Websites, für deren Datenschutz die jeweiligen Betreiber verantwortlich sind.</p>
      <h2>Datenübermittlung in die USA</h2><p>GitHub und Cloudflare sind US-Unternehmen. Beide sind unter dem EU-US Data Privacy Framework und dem Swiss-U.S. Data Privacy Framework zertifiziert und verwenden zusätzlich die Standardvertragsklauseln der EU-Kommission.</p>
      <h2>Deine Rechte</h2><p>Du hast nach dem Schweizer Datenschutzgesetz (DSG) und, soweit anwendbar, der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Wende dich dazu an die oben genannte Adresse. Du kannst dich außerdem beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) oder bei einer Datenschutz-Aufsichtsbehörde in deinem Land beschweren.</p>`,
    en: (ads) => `
      <h2>Controller</h2><p>${placeholder(SITE.contact.name)}<br>${placeholder(SITE.contact.address)}<br>${placeholder(SITE.contact.email)}</p>
      <h2>Hosting</h2><p>This website is served via GitHub Pages (GitHub Inc., USA). When you visit, GitHub processes technically necessary connection data (e.g. IP address, time, requested file) to deliver the site and protect it from abuse. Details: <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Privacy Statement</a>.</p>
      <h2>No cookies, no tracking</h2><p>FreemanMacroScope ${ads ? 'itself ' : ''}sets no cookies and builds no user profiles. Fonts and scripts are served from our own server, except for the audience measurement described below. Only your language and last selected country are stored in your browser's local storage, and they never leave your device.</p>
      <h2>Audience measurement (Cloudflare Web Analytics)</h2><p>To see how many visits the site gets and which pages are used, FreemanMacroScope uses Cloudflare Web Analytics (Cloudflare, Inc., USA). The script sets no cookies, uses no fingerprinting and does not recognise returning visitors. It sends aggregated data such as page visited, referrer, browser type, country and load time; Cloudflare uses the IP address only to deliver the request and does not store it. Legal basis: legitimate interest in improving the site (Art. 6(1)(f) GDPR). Details: <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare privacy policy</a>.</p>
      ${ads ? `<h2>Advertising (Google AdSense)</h2><p>To fund the site, ads are shown via Google AdSense (Google Ireland Ltd.). Google may set cookies and process data, including in the USA. Personalised ads are only shown after you consent via Google's consent dialog, where you can withdraw consent at any time. Details: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google advertising policies</a>.</p>` : ''}
      <h2>External links</h2><p>Links to data sources lead to external websites whose operators are responsible for their privacy practices.</p>
      <h2>Transfers to the USA</h2><p>GitHub and Cloudflare are US companies. Both are certified under the EU-U.S. Data Privacy Framework and the Swiss-U.S. Data Privacy Framework and additionally use the European Commission's standard contractual clauses.</p>
      <h2>Your rights</h2><p>Under the Swiss Federal Act on Data Protection (FADP) and, where applicable, the GDPR you have the right to access, rectification, erasure, restriction of processing, data portability and to object. Contact the address above. You can also lodge a complaint with the Swiss Federal Data Protection and Information Commissioner (FDPIC) or a data protection authority in your country.</p>`,
  },
  disclaimer: {
    de: `
      <p><strong>FreemanMacroScope bietet ausschließlich allgemeine Wirtschaftsinformationen. Es handelt sich nicht um Anlageberatung, Finanzanalyse oder eine Aufforderung zum Kauf oder Verkauf von Finanzinstrumenten.</strong></p>
      <p>Alle Daten stammen von Dritten, werden automatisch verarbeitet und können verspätet, unvollständig, revidiert oder fehlerhaft sein. Scores, Schwellen und Regressionen sind statistische Beschreibungen vergangener Daten. Sie sind keine Prognosen. Vergangene Zusammenhänge gelten nicht zwingend für die Zukunft.</p>
      <p>Jede Anlageentscheidung triffst du selbst und auf eigenes Risiko. Für Verluste oder Schäden aus der Nutzung dieser Website wird keine Haftung übernommen, soweit gesetzlich zulässig. Bei Bedarf wende dich an eine zugelassene Finanzberatung.</p>
      <p>FRED® ist eine eingetragene Marke der Federal Reserve Bank of St. Louis. Die Nutzung der Daten bedeutet keine Billigung dieser Website durch die Federal Reserve Bank of St. Louis oder andere Datenanbieter.</p>`,
    en: `
      <p><strong>FreemanMacroScope provides general economic information only. It is not investment advice, financial analysis or a solicitation to buy or sell any financial instrument.</strong></p>
      <p>All data comes from third parties, is processed automatically and may be delayed, incomplete, revised or wrong. Scores, thresholds and regressions are statistical descriptions of past data, not forecasts. Past relationships do not necessarily hold in the future.</p>
      <p>You make every investment decision yourself and at your own risk. To the extent permitted by law, no liability is accepted for losses or damages arising from the use of this website. If needed, consult a licensed financial adviser.</p>
      <p>FRED® is a registered trademark of the Federal Reserve Bank of St. Louis. Use of the data does not imply endorsement of this website by the Federal Reserve Bank of St. Louis or any other data provider.</p>`,
  },
};

function page(title, html) {
  return `<article class="page"><h1>${title}</h1>${html}</article>`;
}

export async function renderPage(el, { name, country }) {
  const lang = getLang();
  if (name === 'methodik') {
    el.innerHTML = page(t('nav.method'), TEXT.method[lang]);
  } else if (name === 'disclaimer') {
    el.innerHTML = page(t('legal.disclaimer'), TEXT.disclaimer[lang]);
  } else if (name === 'datenschutz') {
    el.innerHTML = page(t('legal.privacy'), TEXT.privacy[lang](SITE.ads.enabled));
  } else if (name === 'impressum') {
    el.innerHTML = page(t('legal.imprint'), `
      <p>${placeholder(SITE.contact.name)}<br>${placeholder(SITE.contact.address)}<br>${t('legal.email')}: ${placeholder(SITE.contact.email)}${SITE.contact.phone ? `<br>${t('legal.phone')}: ${SITE.contact.phone}` : ''}</p>
      <p class="fine">${t('legal.imprintNote')}</p>
      <p><a href="#/disclaimer">${t('legal.disclaimer')} →</a></p>`);
  } else if (name === 'pro' && SITE.pro.enabled) {
    el.innerHTML = page('FreemanMacroScope Pro', `
      <p>${t('pro.text', { price: L(SITE.pro.price) })}</p>
      ${SITE.pro.checkoutUrl ? `<p><a class="btn primary" href="${esc(SITE.pro.checkoutUrl)}" target="_blank" rel="noopener">${t('pro.cta')}</a></p>` : ''}`);
  } else if (name === 'quellen') {
    const cfg = await loadConfig(country);
    const index = await loadIndex(country);
    el.innerHTML = page(t('nav.sources'), `
      <p>${t('src.intro')} ${t('ov.dataAsOf')} ${dateTime(index.fetchedAt)}.</p>
      ${cfg.categories.map((cat) => `
        <h2>${esc(L(cat.name))}</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>${t('tbl.indicator')}</th><th>${t('tbl.source')}</th><th>FRED</th><th>${t('info.license')}</th></tr></thead>
          <tbody>${cfg.indicators.filter((i) => i.category === cat.id).map((i) => `<tr>
            <td><a href="#/${country}/${i.id}">${esc(L(i.short))}</a></td>
            <td>${i.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('<br>')}${(i.citations || []).map((c) => `<br><small>${esc(c)}</small>`).join('')}</td>
            <td class="mono">${Object.values(i.inputs).map((x) => `<a href="https://fred.stlouisfed.org/series/${esc(x.fred)}" target="_blank" rel="noopener">${esc(x.fred)}</a>`).join('<br>')}</td>
            <td>${t('lic.' + (i.license || 'public'))}</td></tr>`).join('')}</tbody>
        </table></div>`).join('')}
      <h2>${t('src.notUsed')}</h2>
      <ul>${(cfg.disabled || []).map((x) => `<li><strong>${esc(x.name)}</strong> – ${esc(x.reason)}</li>`).join('')}</ul>
      ${cfg.recession ? `<h2>${t('src.recessions')}</h2>
      <p><a href="${esc(cfg.recession.source.url)}" target="_blank" rel="noopener">${esc(cfg.recession.source.name)}</a></p>` : ''}
      <p class="fine">${t('src.fred')}</p>`);
  } else {
    el.innerHTML = `<div class="empty">${t('err.notFound')}</div>`;
  }
  return () => {};
}
