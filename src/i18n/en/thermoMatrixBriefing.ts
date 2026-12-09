import type { ThermoMatrixBriefingTranslations } from '../types';

export const thermoMatrixBriefingEn: ThermoMatrixBriefingTranslations = {
  thermo: {
    title: 'Thermodynamics & Reaction Explorer',
    subtitle:
      'Exact NIST Shomate and JANAF graphite thermodynamics from 350 °C to 850 °C: reaction enthalpies, ΔG°(T) crossovers, equilibrium yields, and kinetics vs. coking risk.',
    controls: {
      modeLabel: 'Reaction View',
      modeOverall: 'Overall Reaction',
      modeSubreactions: 'Sub-Reactions',
      plotModeLabel: 'Chart Mode',
      plotFate: 'Carbon Equilibrium Fate',
      plotGibbs: 'ΔG°(T) Crossover Curves',
      pressureLabel: 'Reactor Pressure',
      pressure1Bar: '1 bar',
      pressure5Bar: '5 bar',
      equilibriumModeLabel: 'Equilibrium Model',
      eqBoschSelective: 'Bosch Selective (excl. CH₄)',
      eqFullCho: 'Full C-H-O (incl. CH₄)',
      eqSBosch: '2-Stage s-Bosch (RWGS 800 °C + CFR)',
      tempLabel: 'Reaction Temperature',
      jump400Label: '400 °C (Sabatier Regime)',
      jump580Label: '580 °C (Bosch Window)',
      jump760Label: '760 °C (RWGS Regime)',
    },
    equations: {
      overallTitle: 'Overall Bosch Reaction',
      overallGasLabel: 'With Steam H₂O(g)',
      overallLiquidLabel: 'With Condensed H₂O(l)',
      overallGasEq: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
      overallLiquidEq: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(l)',
      overallNote:
        'Exothermic (ΔH°₂₉₈ = -90.1 kJ/mol steam, or -178.2 kJ/mol with condensation). Hess law check: ΔH°(RWGS) + ΔH°(CO Hydrogenation) = ΔH°(Bosch).',
      subReactionsTitle: 'Sub-Reactions & Competing Pathways',
      hessCheckLabel: 'Hess Law Consistency',
      hessCheckNote: 'RWGS (+41.2) + CO Hydrogenation (-131.3) = -90.1 kJ/mol (identical to 2 × RWGS + Boudouard).',
      reactions: {
        boschGas: {
          name: 'Overall Bosch Reaction',
          equation: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -90.1 kJ/mol',
          tag: 'Overall',
          note: 'ΔG°(T) turns positive above ~631 °C (1 bar), requiring kinetic balance inside the 500–700 °C window.',
        },
        rwgs: {
          name: 'Reverse Water-Gas Shift (RWGS)',
          equation: 'CO₂(g) + H₂(g) ⇌ CO(g) + H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = +41.2 kJ/mol',
          tag: 'Endothermic · Stage 1',
          note: 'Dominates above 700 °C (ΔG° = 0 near 823 °C); generates CO cleanly without coking for s-Bosch stage 2.',
        },
        coHyd: {
          name: 'CO Hydrogenation / Reduction',
          equation: 'CO(g) + H₂(g) ⇌ C(s) + H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -131.3 kJ/mol',
          tag: 'Exothermic · Stage 2',
          note: 'Primary carbon-forming step in the s-Bosch CFR (~550 °C); ΔG° crossover near 674 °C.',
        },
        boudouard: {
          name: 'Boudouard Equilibrium',
          equation: '2 CO(g) ⇌ C(s) + CO₂(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -172.5 kJ/mol',
          tag: 'Exothermic · C Limit',
          note: 'Thermodynamic carbon-deposition boundary (ΔG° = 0 near 701 °C at 1 bar).',
        },
        sabatier: {
          name: 'Sabatier Side Reaction (Methanation)',
          equation: 'CO₂(g) + 4 H₂(g) ⇌ CH₄(g) + 2 H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -165.0 kJ/mol',
          tag: 'Competing < 550 °C',
          note: 'Favored in unconstrained C-H-O equilibrium below ~589 °C; suppressed via Fe/Co selectivity and s-Bosch.',
        },
      },
    },
    chart: {
      fateTitle: 'Equilibrium Carbon Distribution (350–850 °C)',
      gibbsTitle: 'Standard Gibbs Free Energy ΔG°(T) (1 bar)',
      xAxisLabel: 'Temperature (°C)',
      yAxisPctLabel: 'Carbon Fraction (%)',
      yAxisGibbsLabel: 'ΔG°(T) (kJ/mol)',
      kineticsStripTitle: 'Reaction Kinetics vs. Coking Risk (Fe/Co/Ni Catalyst)',
      cSolidSeries: 'Solid Carbon C(s)',
      ch4Series: 'Methane CH₄ (Sabatier)',
      coSeries: 'Carbon Monoxide CO (RWGS)',
      kineticsSeries: 'Reaction Kinetics',
      cokingRiskSeries: 'Coking Risk (Catalyst Encapsulation)',
      zeroLineLabel: 'ΔG° = 0',
      optimalWindowLabel: 'Bosch Window (500–700 °C)',
      sabatierZoneLabel: 'Sabatier / Kinetic Limit',
      rwgsZoneLabel: 'RWGS / Gasification',
      crossoverLabel: 'Crossover',
    },
    regimes: {
      'sabatier-kinetic-limit': {
        badge: 'Sabatier Competition & Kinetic Limit (< 490 °C)',
        summary:
          'High C(s) yield is thermodynamically allowed, but Fe/Co kinetics are sluggish and CH₄ methanation competes heavily.',
      },
      'bosch-window': {
        badge: 'Optimal Bosch Operating Window (500–700 °C)',
        summary:
          'Viable reaction kinetics coincide with active carbon deposition, accompanied by elevated catalyst coking risk.',
      },
      'rwgs-gasification': {
        badge: 'RWGS Dominance / Zero C(s) Deposition (> 700 °C)',
        summary:
          'Above the Boudouard carbon boundary, endothermic RWGS produces CO cleanly — ideal as coke-free s-Bosch Stage 1.',
      },
    },
    catalysts: {
      title: 'Catalyst Systems & Selectivity Control',
      sBoschAdvantageTitle: 'Why Two-Stage s-Bosch? (NASA & Industrial Adaptation)',
      sBoschAdvantageBody:
        'Decoupling RWGS (800 °C) with interstage H₂O knockout (35 °C) shifts Stage-2 CFR (550 °C) equilibrium strongly toward C(s) while slashing recycle gas flow.',
      items: {
        fe: {
          symbol: 'Fe',
          name: 'Iron (Fe / Fe₃C)',
          role: 'Industrial baseline; favors CO hydrogenation/Boudouard over CH₄ and enables low-cost replaceable cartridges.',
          limitation: 'Prone to Fe₃C carbide formation, filament coking, and metal dusting.',
        },
        ni: {
          symbol: 'Ni',
          name: 'Nickel (Ni)',
          role: 'High intrinsic activity for C-H/C-O cleavage and RWGS starting around 450 °C.',
          limitation: 'Strongly promotes unwanted CH₄ methanation below 550 °C; ultra-sensitive to sulfur.',
        },
        co: {
          symbol: 'Co',
          name: 'Cobalt (Co)',
          role: 'High CO hydrogenation activity across intermediate Bosch temperatures (500–600 °C).',
          limitation: 'Higher material cost and similar susceptibility to H₂S and encapsulation.',
        },
        ru: {
          symbol: 'Ru',
          name: 'Ruthenium (Ru)',
          role: 'High-activity promoter (used in NASA s-Bosch RWGS stages) for rapid conversion.',
          limitation: 'Precious metal cost limits deployment to Stage-1 RWGS promoters.',
        },
      },
    },
    readouts: {
      tempLabel: 'Temperature',
      dGLabel: 'ΔG°(T) Bosch',
      dHLabel: 'ΔH°(T) Bosch',
      logKpLabel: 'log₁₀(Kp)',
      cYieldLabel: 'C(s) Yield',
      ch4Label: 'CH₄ Fraction',
      coLabel: 'CO Fraction',
      kineticsLabel: 'Kinetics Index',
      cokingLabel: 'Coking Risk',
    },
  },
  comparison: {
    title: 'Interactive Technology Comparison Matrix',
    subtitle:
      'Structured engineering benchmark: On-Plant Bosch conversion vs. classical CCS (pipeline & geological storage) vs. Sabatier methanation (CO₂ → CH₄).',
    filters: {
      categoryLabel: 'Filter Criteria',
      all: 'All Criteria',
      permanence: 'Permanence & Infrastructure',
      energy: 'Energy & Water',
      process: 'Catalysis & Integration',
      economics: 'Valorization & TRL',
      scenarioLabel: 'Decision Scenario',
    },
    scenarios: {
      balanced: {
        label: 'Balanced Engineering Overview',
        takeaway:
          'Bosch pairs permanent solid sequestration with pipeline-free on-plant operation — contingent on < ~185 g CO₂e/kWh power and coking control.',
      },
      'no-pipeline': {
        label: 'Inland Plant Without CO₂ Pipeline',
        takeaway:
          'Without pipeline or port trunklines, classical CCS is blocked; Bosch converts emissions on-site into solid, transportable carbon.',
      },
      'surplus-power': {
        label: 'Surplus Renewable Power (PPA)',
        takeaway:
          'Bosch halves green H₂ demand vs. Sabatier (91.6 vs. 183.2 kg/t CO₂) and avoids cyclic CO₂ re-emission.',
      },
      'permanent-sink': {
        label: 'Maximum Sink Permanence',
        takeaway:
          'Only solid carbon (Bosch) and deep geological storage (CCS) secure >1,000-yr permanence; synthetic CH₄ re-emits CO₂ on use.',
      },
    },
    columns: {
      criterion: 'Evaluation Criterion',
      bosch: 'On-Plant Bosch (C(s))',
      ccs: 'Classical CCS (Pipeline)',
      sabatier: 'Sabatier (CO₂ → CH₄)',
      notesLabel: 'Engineering Takeaway',
    },
    rows: {
      'storage-permanence': {
        category: 'permanence',
        criterion: 'Storage Permanence & Leakage Risk',
        bosch: '>1,000 yrs · inert solid carbon C(s)',
        ccs: '>1,000 yrs · geological (with MMV)',
        sabatier: '< 1 yr · re-emitted upon combustion',
        detailNote: 'Solid carbon requires no pressurized gas caverns or multi-century subsurface monitoring.',
      },
      'pipeline-dependency': {
        category: 'permanence',
        criterion: 'Pipeline & Transport Dependency',
        bosch: 'Zero CO₂ pipeline needed (on-plant)',
        ccs: 'Requires 110-bar CO₂ pipeline / hub',
        sabatier: 'Uses existing natural gas grid',
        detailNote: 'Decisive for inland cement, foundry, biogas, and SME sites lacking trunkline access.',
      },
      'h2-electricity-demand': {
        category: 'energy',
        criterion: 'H₂ & Electrical Energy Demand',
        bosch: '91.6 kg H₂/t · ~5.2–5.4 MWh/t CO₂',
        ccs: '0 kg H₂/t · ~0.25–0.45 MWh/t CO₂',
        sabatier: '183.2 kg H₂/t · ~9.6–10.5 MWh/t CO₂',
        detailNote: 'Bosch abatement hinges on low-carbon power strictly below ~185 g CO₂e/kWh.',
      },
      'water-balance': {
        category: 'energy',
        criterion: 'On-Site Water Balance',
        bosch: 'Closed loop (~95% H₂O recovered)',
        ccs: 'Net cooling water loss (~0.8–1.5 m³/t)',
        sabatier: '50% H₂O return (net water sink)',
        detailNote: 'Bosch steam condensation supplies nearly all electrolyzer feedwater.',
      },
      'catalyst-process-challenges': {
        category: 'process',
        criterion: 'Catalyst & Process Challenges',
        bosch: 'Coking / Fe₃C dusting · S < 1 ppmv',
        ccs: 'Amine degradation & corrosion (mature)',
        sabatier: 'Exotherm hotspots · S < 0.1 ppmv',
        detailNote: 'Coking demands fluidized beds, replaceable cartridges, or two-stage s-Bosch.',
      },
      'thermal-integration': {
        category: 'process',
        criterion: 'Thermal On-Plant Integration',
        bosch: '-90.1 / -178.2 kJ/mol feeds capture HX',
        ccs: 'Pure heat sink (~3.5 GJ_th/t CO₂)',
        sabatier: '-165.0 kJ/mol exportable steam',
        detailNote: 'Exothermic off-heat offsets upstream amine desorption steam duty.',
      },
      'product-valorization': {
        category: 'economics',
        criterion: 'Product Value & Revenue',
        bosch: '272.9 kg C(s)/t (€50–3,800/t C)',
        ccs: 'Pure cost center (€60–130/t CO₂)',
        sabatier: '364.5 kg CH₄/t (e-methane revenue)',
        detailNote: 'Higher carbon grades (carbon black / graphite) explicitly require Fe post-purification.',
      },
      'trl-modularity': {
        category: 'economics',
        criterion: 'Technology Readiness (TRL) & Modularity',
        bosch: 'TRL 4–6 · modular 40-ft containers',
        ccs: 'TRL 8–9 · large scale, slow permitting',
        sabatier: 'TRL 7–8 · MW commercial pilots',
        detailNote: 'NASA s-Bosch heritage is now scaling toward modular industrial point sources.',
      },
    },
  },
  briefing: {
    title: 'Concept Briefing & Engineering Reality',
    subtitle:
      'Audience-tailored engineering assessment for plant operators, process engineers, and investors — transparent, rigorous, and free of greenwashing.',
    disclaimerTitle: 'Disclosure: Technical Reference Concept (CARBOLITH)',
    disclaimerBody:
      'CARBOLITH is an independent technical reference concept with zero affiliation to commercial brands. No fabricated client logos or fake certificates are used; every sizing and cost figure is presented as a verifiable engineering model.',
    audiences: {
      operators: {
        tabLabel: 'Plant Operators',
        headline: 'On-Plant Decarbonization Without CO₂ Pipelines',
        summary:
          'For cement, steel, biogas, and SME CHP sites, CARBOLITH captures point-source CO₂ on-site and converts it into compact, easily handled solid carbon.',
        points: [
          'No dependency on national CO₂ trunklines — capture and conversion occur directly at the stack.',
          'Minimal net freshwater draw thanks to ~95% closed-loop recovery of Bosch reaction water.',
          'Predictable modular footprint using 40-ft ISO containers (~45 m²/unit incl. maintenance aisle).',
          'Reactor and condenser heat integration offsets upstream amine reboiler steam consumption.',
        ],
      },
      engineers: {
        tabLabel: 'Process Engineers',
        headline: 'Thermodynamic Envelope, Kinetics & s-Bosch Solution',
        summary:
          'Bosch conversion balances thermodynamics (< ~631 °C at 1 bar), reaction kinetics (> ~500 °C), and carbon-induced catalyst deactivation.',
        points: [
          'Two-stage s-Bosch (RWGS at 800 °C → H₂O knockout at 35 °C → CFR at 550 °C) cuts gas recycle ratio from ~10:1 to ~2.5:1.',
          'Catalyst encapsulation (coking) is managed via fluidized beds or replaceable iron catalyst cartridges.',
          'Upstream polishing (< 0.1–1 ppmv S and < 10 ppmv O₂) prevents irreversible Fe/Ni/Ru catalyst poisoning.',
          'High-temperature internals require metal-dusting resistant alloys such as Inconel 600/625 and Alloy 800H.',
        ],
      },
      investors: {
        tabLabel: 'Investors & Researchers',
        headline: 'Honest Energy Balance & Realistic Carbon Economics',
        summary:
          'Solid carbon conversion is energy-intensive: green electricity cost and carbon intensity determine both climate benefit and OPEX.',
        points: [
          'PEM H₂ electrolysis dominates power demand (~4.6–5.0 MWh/t CO₂; ~5.2–5.4 MWh/t total plant load).',
          'Net CO₂ reduction occurs only below ~185 g CO₂e/kWh; fossil-heavy grids make the process net CO₂-emitting.',
          'Dry solid storage or concrete/asphalt filler (€50–150/t C) requires minimal post-processing.',
          'High-value carbon black or battery anode graphite revenues require explicit acid/thermal purification of Fe fines.',
        ],
      },
    },
    honestySectionTitle: 'Engineering Honesty: Four Core Technical Constraints',
    honestyCards: {
      coking: {
        title: 'Catalyst Deactivation (Coking)',
        metric: '1–5 wt% Fe fines in raw C(s)',
        problem:
          'Deposited carbon grows as filaments or shells on Fe/Ni active sites, rapidly encapsulating fixed catalyst pellets.',
        mitigation:
          'Fluidized-bed operation, replaceable iron cartridges, and decoupled two-stage s-Bosch reactors.',
      },
      electricity: {
        title: 'High Green Electricity Intensity',
        metric: '~5.2–5.4 MWh_el/t CO₂ · Break-even ~185 g/kWh',
        problem:
          'Producing 91.6 kg H₂/t CO₂ at 50–55 kWh/kg demands ~4.6–5.0 MWh; grid power >185 g CO₂e/kWh reverses net abatement.',
        mitigation:
          'Direct coupling to surplus wind/solar PPAs (< €50/MWh) rather than fossil-backed grid power.',
      },
      purity: {
        title: 'Strict Flue Gas & Feed Purity',
        metric: 'S < 0.1–1 ppmv · O₂ < 10 ppmv',
        problem:
          'Industrial exhaust gases carry SO₂, H₂S, particulates, and residual O₂ that poison catalysts and threaten reactor safety.',
        mitigation:
          'Multi-step upstream gas polishing (U-100): ceramic filters, FGD scrubber, ZnO/carbon guard, and DeOxo unit.',
      },
      carbonQuality: {
        title: 'Carbon Purity & Market Realism',
        metric: '€50–150/t (raw) vs. >€1,000/t (purified)',
        problem:
          'Raw Bosch output is a mixture of amorphous carbon, filamentous structures, and catalyst attrition.',
        mitigation:
          'Conservative baseline uses vault storage or construction filler; premium tiers account explicitly for purification.',
      },
    },
    referenceModelTitle: 'Transparent Boundaries of the Reference Model',
    referenceModelPoints: [
      'Modular 40-ft container count scales from 2.2 MW PEM units and 45 m²/unit site allocation including service access.',
      'All equilibrium and ΔG°(T) curves compute directly from NIST Shomate and JANAF graphite polynomials without curve-fitting shortcuts.',
      'No hidden subsidy math: EU-ETS credits in the economics corridor strictly vanish whenever net CO₂ abatement is zero or negative.',
    ],
  },
};
