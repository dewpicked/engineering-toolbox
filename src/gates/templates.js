export const templateVersion = '1.0.0';

const categories = {
  en: { mandate: 'Project and stakeholders', requirements: 'Requirements and evidence', solution: 'Solution and production', risk: 'Risks and commitments', delivery: 'Business and execution' },
  sv: { mandate: 'Projekt och intressenter', requirements: 'Krav och underlag', solution: 'Lösning och produktion', risk: 'Risker och åtaganden', delivery: 'Affär och genomförande' },
};

const detail = {
  en: {
    purpose: 'Use this criterion to test whether the intended commitment has a defensible basis.',
    guide: 'Name the source, version and conditions. Explain what it covers and where the evidence is limited.',
    consequences: 'If unresolved, describe what work, decision or commitment could be affected and how.',
    criticality: 'Assess in context. Identify any mandatory obligation and commitments that depend on this criterion.',
    document: 'An identifiable, versioned record of the evidence or decision.',
  },
  sv: {
    purpose: 'Använd frågan för att pröva om det föreslagna åtagandet har en rimlig grund.',
    guide: 'Ange källa, version och förutsättningar. Förklara vad underlaget täcker och var det är begränsat.',
    consequences: 'Beskriv vilket arbete, beslut eller åtagande en öppen fråga kan påverka och på vilket sätt.',
    criticality: 'Bedöm i projektets sammanhang. Identifiera bindande krav och vilka åtaganden som är beroende av frågan.',
    document: 'En identifierbar och versionshanterad redovisning av underlaget eller beslutet.',
  },
};

function item(id, category, methods, en, sv) {
  return { id, category, methods, en, sv };
}

const definitions = [
  {
    id: 'definition',
    en: ['Project Definition', 'Do we have a sufficiently defined and justified development project?'],
    sv: ['Projektdefinition', 'Är utvecklingsprojektet tillräckligt definierat och motiverat?'],
    items: [
      item('ambition','mandate',['ocmf-classification'],['What outcome is the project expected to achieve?','Agreed ambition describing the intended change for users and the business, with success signals.'],['Vilket resultat ska projektet åstadkomma?','Förankrad ambition som beskriver avsedd nytta för användare och affär samt hur framgång märks.']),
      item('user-need','mandate',['needs-analysis'],['Whose need justifies starting the project?','Need statement, originating observations and gaps in coverage.'],['Vems behov motiverar att projektet startas?','Behovsformulering, bakomliggande observationer och kända luckor.']),
      item('stakeholders','mandate',['stakeholder-analysis'],['Who uses, buys, pays for, supports or governs the product?','Stakeholder roles, affected groups and unresolved conflicts.'],['Vem använder, köper, betalar för, stödjer eller styr produkten?','Intressentroller, berörda grupper och olösta målkonflikter.']),
      item('scope','mandate',['ocmf-classification'],['Are scope boundaries and exclusions agreed?','Project Charter listing included markets, exclusions and how the mandate is changed.'],['Är omfattning och avgränsningar överenskomna?','Project Charter med marknader, avgränsningar och hur mandatet ändras.']),
      item('business','delivery',[],['What business assumptions justify initial investment?','Sales volume, selling price and opportunity assumptions with sources and ranges.'],['Vilka affärsantaganden motiverar den första investeringen?','Volym-, pris- och affärsantaganden med källor och intervall.']),
      item('target-cost','delivery',['design-to-cost'],['Is the target cost consistent with the commercial case?','Unit cost target, assumed volume, included costs and decision rationale.'],['Är målkostnaden förenlig med affärskalkylen?','Målkostnad per enhet, antagen volym, ingående kostnader och beslutsgrund.']),
      item('resources','delivery',[],['Are people, capacity and funding available for the next commitment?','Near-term resource plan with confirmed availability and contingency.'],['Finns personer, kapacitet och finansiering för nästa åtagande?','Resursplan för närmaste perioden med bekräftad tillgång och reserv.']),
      item('authority','mandate',[],['Who owns the mandate, technical recommendations and approvals?','Named roles, decision rights and escalation route.'],['Vem äger mandatet, teknikrekommendationerna och godkännandena?','Namngivna roller, beslutsmandat och väg för eskalering.']),
      item('constraints','requirements',['ocmf-classification'],['Which initial constraints have a substantiated source?','Constraint list distinguishing externally binding limits from provisional assumptions.'],['Vilka inledande begränsningar har en styrkt källa?','Lista som skiljer bindande gränser från preliminära antaganden.']),
      item('risks','risk',['assumption-mapping'],['Which uncertainties could overturn the mandate or business case?','Initial risk and assumption register with consequences, owners and investigation priorities.'],['Vilka osäkerheter kan omkullkasta mandatet eller affärskalkylen?','Inledande risk- och antaganderegister med konsekvenser, ägare och prioriterade utredningar.']),
      item('learning','requirements',['killer-experiments'],['What must we learn before making the next decision?','Knowledge objectives, how each will be investigated, and the decision each supports.'],['Vad behöver vi lära oss inför nästa beslut?','Kunskapsmål, hur de undersöks och vilket beslut de ska stödja.']),
      item('roadmap','delivery',[],['Does the roadmap reflect the technical dependencies and uncertainty?','Near-term plan and later milestone ranges with explicit dependencies and assumptions.'],['Speglar översiktsplanen tekniska beroenden och osäkerheter?','Plan för närmaste perioden och intervall för senare milstolpar med uttalade beroenden och antaganden.']),
    ],
  },
  {
    id: 'concept',
    en: ['Concept Selection', 'Do we have sufficient knowledge to make the intended concept commitment?'],
    sv: ['Konceptval', 'Har vi tillräcklig kunskap för det planerade konceptåtagandet?'],
    items: [
      item('need-coverage','mandate',['needs-analysis','user-scenarios'],['Do representative needs and use situations justify the proposed concept scope?','User and scenario evidence defining operating conditions and exclusions.'],['Motiverar representativa behov och användningsfall konceptets omfattning?','Användarunderlag och scenarier som beskriver användningsförhållanden och avgränsningar.']),
      item('criteria','requirements',['requirements-development','requirements-prioritisation'],['Are binding criteria distinguished from preferences and provisional targets?','Traceable concept criteria, rationale for thresholds and proposed verification methods.'],['Är bindande kriterier skilda från önskemål och preliminära målvärden?','Spårbara konceptkriterier, motiverade gränsvärden och föreslagna verifieringsmetoder.']),
      item('functions','solution',['functional-analysis'],['Are the essential functions and system boundaries understood?','Function model showing flows, external interfaces and functions each concept must fulfil.'],['Är huvudfunktionerna och systemgränserna förstådda?','Funktionsmodell med flöden, gränssnitt och funktioner som varje koncept måste uppfylla.']),
      item('alternatives','solution',['morphological-matrix'],['Were meaningfully different working principles considered?','Comparable concept descriptions and rationale for excluded families.'],['Har verkligt olika verkningsprinciper övervägts?','Jämförbara konceptbeskrivningar och motivering för bortvalda lösningsfamiljer.']),
      item('feasibility','requirements',['killer-experiments'],['Does concept evidence cover the conditions that could make the principle infeasible?','Focused trials, models or calculations with assumptions, boundaries and results.'],['Täcker konceptunderlaget de förhållanden som kan fälla verkningsprincipen?','Riktade prov, modeller eller beräkningar med antaganden, gränser och resultat.']),
      item('assumptions','risk',['assumption-mapping'],['Which weakly supported assumptions could change the selection?','Ranked assumptions with evidence strength and planned challenge tests.'],['Vilka svagt underbyggda antaganden kan ändra valet?','Prioriterade antaganden med underlagets styrka och planerade sätt att pröva dem.']),
      item('risk','risk',['assumption-mapping'],['Have consequential technical and downstream risks been understood and communicated?','Risk scenarios, affected activities, recipients, ownership and proposed restrictions.'],['Är väsentliga tekniska risker och följdrisker förstådda och kommunicerade?','Riskscenarier, berörda aktiviteter, mottagare, ansvar och föreslagna begränsningar.']),
      item('cost','delivery',['value-engineering','design-to-cost'],['Are the concept-level cost drivers and estimate bounds credible?','Ranged estimates with assumptions about volume, purchased parts and assembly.'],['Är konceptets kostnadsdrivare och kalkylens intervall trovärdiga?','Kalkylintervall med antaganden om volym, inköpsdelar och montering.']),
      item('manufacture','solution',['dfma'],['Have manufacturing and assembly checked feasibility at concept level?','Review of plausible processes, interfaces and assembly sequence, with issues to investigate.'],['Har produktionen granskat tillverknings- och monteringsbarheten på konceptnivå?','Granskning av tänkbara processer, gränssnitt och monteringsföljd med öppna frågor.']),
      item('rationale','mandate',['pugh-matrix'],['Can the team explain the selection, screening results and sensitivity?','Criteria, comparison against a baseline, unknowns and evidence that could reverse the ranking.'],['Kan gruppen förklara valet, utsållningen och hur känsligt valet är?','Kriterier, jämförelse mot referens, öppna frågor och underlag som kan ändra rangordningen.']),
      item('next-work','delivery',[],['Can the next activities be resourced and scoped credibly?','Plan for further engineering and verification, with resources, dependencies and learning goals.'],['Kan nästa aktiviteter avgränsas och resurssättas trovärdigt?','Plan för fortsatt konstruktion och verifiering med resurser, beroenden och kunskapsmål.']),
      item('restrictions','risk',[],['Which commitments depend on evidence that is still outstanding?','Explicit limits on release, tooling or purchasing, with authority and review triggers.'],['Vilka åtaganden beror på underlag som fortfarande saknas?','Tydliga gränser för frisläppning, produktionsverktyg eller inköp med beslutsmandat och uppföljningsvillkor.']),
    ],
  },
  {
    id: 'freeze',
    en: ['Design Freeze', 'Is the design sufficiently defined and supported for the proposed baseline and subsequent commitments?'],
    sv: ['Design Freeze', 'Är konstruktionen tillräckligt definierad och underbyggd för baslinjen och de planerade åtagandena?'],
    items: [
      item('allocation','requirements',['requirements-development'],['Are requirements allocated to design elements and verifiable against the baseline?','Traceability from needs through requirements to owners, interfaces and planned verification.'],['Är kraven fördelade på konstruktionsdelar och verifierbara mot baslinjen?','Spårbarhet från behov via krav till ansvariga, gränssnitt och planerad verifiering.']),
      item('definition','solution',[],['Is the proposed design definition complete enough for the intended release?','Identified drawings, models, bills of material and revision status.'],['Är konstruktionsunderlaget tillräckligt komplett för den avsedda frisläppningen?','Identifierade ritningar, modeller, stycklistor och revisionsstatus.']),
      item('interfaces','solution',[],['Are physical and functional interfaces agreed with affected teams?','Interface definitions, limit conditions and recorded reviews by both sides.'],['Är fysiska och funktionella gränssnitt förankrade hos berörda grupper?','Gränssnittsdefinitioner, gränsfall och dokumenterad granskning från båda sidor.']),
      item('materials','solution',[],['Can specified materials and treatments support the operating conditions?','Material requirements and substantiation for lifecycle, compatibility and supply assumptions.'],['Klarar angivna material och ytbehandlingar avsedda driftförhållanden?','Materialkrav och underlag för livslängd, kompatibilitet och leverantörsantaganden.']),
      item('tolerance','solution',['dfma'],['Are functional tolerances supported by stack-ups and process capability assumptions?','Tolerance analysis for critical paths and evidence supporting manufacturing assumptions.'],['Stöds funktionstoleranserna av toleranskedjor och antaganden om processduglighet?','Toleransanalys för kritiska kedjor och underlag för tillverkningsantagandena.']),
      item('assembly','solution',['dfma'],['Can the intended processes produce and assemble the defined design?','Production and assembly review covering access, process sequence and inspection.'],['Kan planerade processer tillverka och montera den definierade konstruktionen?','Produktions- och monteringsgranskning av åtkomst, processföljd och kontroll.']),
      item('design-risk','risk',['assumption-mapping'],['Are design risks addressed to the level required for the proposed commitments?','Design risk treatments, residual exposure, mandatory obligations and verification actions.'],['Är konstruktionsriskerna hanterade för de föreslagna åtagandena?','Riskåtgärder, kvarstående exponering, bindande krav och verifieringsåtgärder.']),
      item('estimate','delivery',['design-to-cost','value-engineering'],['Does the estimate reflect the defined design and sourcing assumptions?','Costed bill of material, process assumptions, supplier input and open cost drivers.'],['Speglar kalkylen konstruktionen och inköpsantagandena?','Kostnadssatt stycklista, processantaganden, leverantörsunderlag och öppna kostnadsfrågor.']),
      item('configuration','solution',[],['Can the proposed baseline be identified and changed in a controlled way?','Baseline reference, revision index and agreed change and approval procedure.'],['Kan baslinjen identifieras och ändras under kontrollerade former?','Baslinjereferens, revisionsförteckning och överenskommet ändrings- och godkännandeförfarande.']),
      item('verification-plan','requirements',['requirements-development'],['Are verification methods, configurations and acceptance criteria ready for execution?','Verification plan with representative articles, coverage, criteria and facility capacity.'],['Är verifieringsmetoder, provkonfigurationer och acceptanskriterier klara att använda?','Verifieringsplan med representativa provobjekt, täckning, kriterier och provkapacitet.']),
      item('changes','risk',[],['Which outstanding changes could invalidate the baseline or downstream commitments?','Open change requests with impact, approvals needed and release boundaries.'],['Vilka öppna ändringar kan påverka baslinjen eller senare åtaganden?','Ändringsärenden med konsekvens, nödvändiga godkännanden och gränser för frisläppning.']),
      item('capacity','delivery',[],['Are test and supplier resources aligned with the proposed design commitments?','Agreed test slots, supplier dependencies and contingencies if key inputs slip.'],['Stämmer prov- och leverantörsresurserna med konstruktionsåtagandena?','Överenskomna provtider, leverantörsberoenden och reservplaner vid förseningar.']),
    ],
  },
  {
    id: 'evidence',
    en: ['Verification & Validation Review', 'Does the available evidence support the intended conclusions about product requirements and user needs?'],
    sv: ['Verifierings- och valideringsgranskning', 'Stöder underlaget de avsedda slutsatserna om produktkrav och användarbehov?'],
    items: [
      item('verify','requirements',['requirements-development'],['Has each relevant specified requirement been verified or explicitly dispositioned?','Requirement-to-result coverage with reviewed outcomes and gaps.'],['Har varje relevant specificerat krav verifierats eller fått ett uttryckligt ställningstagande?','Spårning från krav till granskade resultat och luckor.']),
      item('validate','mandate',['needs-analysis','user-scenarios'],['Does validation represent intended users, uses and conditions?','User study or operational evaluation linking observed outcomes to actual needs.'],['Representerar valideringen avsedda användare, användningar och förhållanden?','Användarstudie eller utvärdering i drift som kopplar observerade resultat till faktiska behov.']),
      item('methods','requirements',[],['Are the methods suitable, repeatable and sensitive enough for the claim?','Method rationale, limitations, instrument checks and measurement uncertainty.'],['Är metoderna lämpliga, repeterbara och tillräckligt känsliga för slutsatsen?','Metodmotivering, begränsningar, instrumentkontroller och mätosäkerhet.']),
      item('acceptance','requirements',['requirements-development'],['Were acceptance criteria established before results were interpreted?','Controlled criteria with approved handling of changes and borderline readings.'],['Fastställdes acceptanskriterierna innan resultaten tolkades?','Styrda kriterier med överenskommen hantering av ändringar och gränsfall.']),
      item('results','requirements',[],['Can results and conclusions be traced to credible records?','Reviewed test results, raw-data references and justification for conclusions.'],['Kan resultat och slutsatser spåras till tillförlitliga underlag?','Granskade provresultat, referenser till rådata och motiverade slutsatser.']),
      item('deviation','risk',[],['Were deviations and anomalies investigated for their effect on validity?','Deviation log, root-cause findings where relevant, and retest or disposition records.'],['Har avvikelser och oväntade resultat utretts utifrån deras påverkan på giltigheten?','Avvikelselogg, relevanta orsaksutredningar och beslut om omprov eller annan hantering.']),
      item('articles','solution',[],['Do tested configurations represent what the decision covers?','Test article identification, differences from baseline and justification for applicability.'],['Motsvarar provade konfigurationer det som beslutet omfattar?','Identifikation av provobjekt, avvikelser från baslinjen och motivering av överförbarhet.']),
      item('residual','risk',[],['Has remaining exposure been reassessed against the new evidence?','Updated risk and obligation records, remaining restrictions and authorised disposition where appropriate.'],['Har kvarstående exponering omprövats med det nya underlaget?','Uppdaterade risker och skyldigheter, kvarstående begränsningar och behörigt ställningstagande där det är relevant.']),
      item('unresolved','risk',[],['Which unresolved requirements restrict a specific decision or release?','Open requirement dispositions with owner, consequences, action and decision boundary.'],['Vilka öppna krav begränsar ett visst beslut eller en frisläppning?','Hantering av öppna krav med ägare, konsekvenser, åtgärd och beslutsgräns.']),
      item('scope','mandate',[],['Is the evidence sufficient for the exact decision being requested?','Defined claim and use boundaries, evidence limits and excluded configurations.'],['Räcker underlaget för exakt det beslut som efterfrågas?','Definierat påstående och användningsgränser, underlagets begränsningar och undantagna konfigurationer.']),
      item('changes','solution',[],['Were changes since testing assessed for regression or revalidation?','Change history with affected requirements, justified evidence reuse and repeat tests.'],['Har ändringar efter provning bedömts för omprov eller ny validering?','Ändringshistorik med berörda krav, motiverad återanvändning av underlag och omprov.']),
      item('review','delivery',[],['Is additional investigation planned around decisions it could change?','Prioritised evidence actions with responsibilities, resources and trigger dates.'],['Är ytterligare utredningar planerade utifrån vilka beslut de kan påverka?','Prioriterade underlagsåtgärder med ansvarsroller, resurser och tidpunkter för uppföljning.']),
    ],
  },
  {
    id: 'launch',
    en: ['Launch Readiness', 'Are the product, production system and relevant organisational functions sufficiently prepared for the intended launch or release?'],
    sv: ['Lanseringsberedskap', 'Är produkten, produktionssystemet och berörda funktioner tillräckligt förberedda för avsedd lansering eller frisläppning?'],
    items: [
      item('release','requirements',[],['Is the release baseline supported and approved for the exact market and configuration?','Release scope, traceable evidence and outstanding authorisations.'],['Är frisläppningsbaslinjen underbyggd och godkänd för rätt marknad och konfiguration?','Frisläppningens omfattning, spårbart underlag och återstående godkännanden.']),
      item('production','solution',['dfma'],['Can production meet the intended demand and repeat the agreed process?','Pilot build, capacity and yield results, with remaining ramp-up constraints.'],['Kan produktionen möta planerad efterfrågan med en repeterbar process?','Resultat från pilotproduktion, kapacitet och utbyte samt återstående begränsningar i upptrappningen.']),
      item('transfer','solution',[],['Has design transfer been verified with production and quality?','Controlled drawings, process and work instructions, tooling and approved transfer record.'],['Har överlämningen av konstruktionen granskats med produktion och kvalitet?','Styrda ritningar, process- och arbetsinstruktioner, verktyg och godkänt överlämningsunderlag.']),
      item('suppliers','delivery',[],['Are critical suppliers and purchased parts ready at the intended volume?','Qualification status, supply capacity, approved parts and contingency arrangements.'],['Är kritiska leverantörer och inköpsdelar redo för avsedd volym?','Kvalificeringsstatus, leveranskapacitet, godkända delar och reservlösningar.']),
      item('process','solution',[],['Are critical process parameters measured and controlled?','Process control plan, capability evidence and escalation limits.'],['Mäts och styrs kritiska processparametrar?','Processtyrningsplan, duglighetsunderlag och gränser för eskalering.']),
      item('quality','risk',[],['Can quality controls detect, contain and trace significant nonconformities?','Inspection and traceability records, containment procedure and ownership.'],['Kan kvalitetskontrollerna upptäcka, avgränsa och spåra väsentliga avvikelser?','Kontroll- och spårbarhetsunderlag, rutin för avgränsning och utsedd ansvarig.']),
      item('documentation','mandate',['user-scenarios'],['Are user, installer and service documents aligned with the released product?','Reviewed instructions, labels and version and language coverage for intended markets.'],['Stämmer användar-, monterings- och serviceunderlagen med den frisläppta produkten?','Granskade instruktioner och märkningar samt versions- och språktäckning för marknaderna.']),
      item('obligations','risk',[],['Have applicable regulatory, market and organisational release conditions been met?','Obligation register with evidence and documented approvals by the relevant authority.'],['Är tillämpliga krav för regelverk, marknad och intern frisläppning uppfyllda?','Förteckning över skyldigheter med underlag och dokumenterade godkännanden från behörig instans.']),
      item('support','delivery',[],['Can service and support handle foreseeable launch needs?','Service instructions, spares, training and complaint or incident routing.'],['Kan service och support hantera förutsebara behov vid lansering?','Serviceinstruktioner, reservdelar, utbildning och vägar för klagomål eller incidenter.']),
      item('open-issues','risk',[],['Are remaining open issues visible with authorised restrictions and follow-up?','Issue register with owners, impact, communication, acceptance and review triggers.'],['Är kvarstående ärenden synliga med behörigt beslut om begränsningar och uppföljning?','Ärenderegister med ägare, påverkan, kommunikation, acceptans och villkor för uppföljning.']),
      item('approvals','mandate',[],['Who has signed the required distinct release approvals?','Approval matrix with scope, date, authority and decision references.'],['Vem har lämnat respektive nödvändigt godkännande för frisläppning?','Godkännandematris med omfattning, datum, beslutsmandat och beslutsreferenser.']),
      item('monitoring','delivery',[],['Is early field and production feedback tied to a response plan?','Named owners, monitoring triggers, reporting cadence and actions if assumptions fail.'],['Är tidig återkoppling från fält och produktion kopplad till en åtgärdsplan?','Ansvariga, gränser för uppföljning, rapportintervall och åtgärder om antaganden inte stämmer.']),
    ],
  },
];

const stageGuidance = [
  {
    en: ['A versioned mandate, planning record or source note at project-definition level.', 'Establish a basis for funding the investigation. Record provisional assumptions with owners.', 'Check whether the gap could invalidate the business case or prevent the first work from being authorised.'],
    sv: ['Versionshanterat mandat, planeringsunderlag eller källnotering för projektdefinitionen.', 'Skapa en grund för att finansiera undersökningen. Dokumentera preliminära antaganden med ägare.', 'Pröva om luckan kan omkullkasta affärskalkylen eller hindra klartecken till det första arbetet.'],
  },
  {
    en: ['An identifiable concept-stage record, sketch, model, trade-off study or planned investigation.', 'Establish which concepts justify the intended next investment. State where the trial or estimate stops applying.', 'Identify what could overturn the comparison or prevent commitment to a specific solution or supplier.'],
    sv: ['Identifierbart konceptunderlag, exempelvis skiss, modell, avvägning eller planerad undersökning.', 'Bedöm vilka koncept som motiverar nästa investering. Ange var provet eller kalkylen slutar gälla.', 'Identifiera vad som kan ändra jämförelsen eller hindra ett visst lösnings- eller leverantörsåtagande.'],
  },
  {
    en: ['A controlled definition or reviewed record referenced to the proposed design baseline.', 'Establish which subsequent work can rely on the proposed baseline. Consider interfaces, release scope and change control.', 'Check exposure to costly baseline changes, tooling rework or invalidated test configurations.'],
    sv: ['Styrt konstruktionsunderlag eller granskat dokument kopplat till föreslagen baslinje.', 'Fastställ vilket senare arbete som kan utgå från baslinjen. Beakta gränssnitt, frisläppning och ändringsstyrning.', 'Pröva risken för kostsamma baslinjeändringar, verktygsomarbete eller provkonfigurationer som blir ogiltiga.'],
  },
  {
    en: ['A traceable and reviewed evidence record with the tested configuration and any deviations.', 'Check that the evidence supports the specific claim about requirements or user needs.', 'Identify claims or releases the evidence cannot support and what a false conclusion would affect.'],
    sv: ['Spårbart och granskat provunderlag med provad konfiguration och eventuella avvikelser.', 'Pröva om underlaget stöder den avsedda slutsatsen om krav eller användarbehov.', 'Identifiera vilka slutsatser eller frisläppningar underlaget inte stöder och vad en felaktig slutsats skulle påverka.'],
  },
  {
    en: ['A current release, production or organisational readiness record for the intended market and configuration.', 'Establish whether the product and organisation can execute the proposed release within approved boundaries.', 'Check restrictions on release, supply continuity, quality, market obligations and response capability.'],
    sv: ['Aktuellt underlag om frisläppning, produktionsberedskap eller organisation för rätt marknad och konfiguration.', 'Pröva om produkten och organisationen kan genomföra den avsedda lanseringen inom godkända gränser.', 'Granska begränsningar för frisläppning, försörjning, kvalitet, marknadskrav och förmåga att hantera avvikelser.'],
  },
];

function itemGuidance(entry, index, language) {
  const [document, purpose, consequences] = stageGuidance[index][language];
  return { ...detail[language], category: categories[language][entry.category], document, purpose, consequences };
}

export const gates = definitions.map((gate, index) => ({
  ...gate, number: index + 1,
  items: gate.items.map(entry => ({
    ...entry, id: gate.id + '-' + entry.id, gate: gate.id,
    guidance: Object.fromEntries(['en', 'sv'].map(language => [language, itemGuidance(entry, index, language)])),
  })),
}));

export function localItem(entry, language) {
  const [question, evidence] = entry[language];
  const guidance = entry.guidance?.[language] ?? { ...detail[language], category: categories[language][entry.category] };
  return { ...guidance, question, evidence };
}
