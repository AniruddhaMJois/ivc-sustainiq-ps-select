export type DomainKey = "AI" | "IoT" | "CE" | "SI";

export interface DomainInfo {
  key: DomainKey;
  number: string;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  badgeClass: string;
  count: number;
}

export interface StaticProblemStatement {
  psCode: string;
  domainKey: DomainKey;
  domainName: string;
  heading: string;
  summary: string;
  isSoftwareBased?: boolean;
}

export const HACKATHON_INFO = {
  title: "SUSTAIN-IQ 2026",
  tagline: "MINE IDEAS, CRAFT THE FUTURE.",
  subtitle: "24-Hour National-Level Multidisciplinary Sustainability Hackathon",
  dates: "3–4 December 2026",
  psReleaseDate: "1 December 2026",
  venue: "Sports Complex, Vidyavardhaka College of Engineering (VVCE), Mysuru, Karnataka",
  organizers:
    "Department of Civil Engineering & Innovators & Visionaries Club (IVC), VVCE, Mysuru",
  collaborator: "inunity (Founding Collaborator & Mentoring Partner)",
  stats: {
    duration: "24 HRS",
    domains: "4 Domains",
    challenges: "41 Problem Statements",
    slotsPerPs: "Max 2 Teams / PS",
    allocationRule: "First Come, First Served",
  },
  prizes: {
    total: "₹60,000",
    first: "₹7,000",
    second: "₹5,000",
    third: "₹3,000",
    note: "Same prize structure for all 4 domains (12 winning teams) + certificates & goodies",
  },
  contacts: {
    email: "ivcoffical@vvce.ac.in",
    website: "https://sustain-iq-ivc.vercel.app",
    students: [
      { name: "Moksh", role: "Marketing Lead", phone: "+91 83103 53103" },
      { name: "Parinitha", role: "Secretary", phone: "+91 63614 55193" },
    ],
    faculty: [
      { name: "Dr. Manoj P", role: "Sr. Asst. Prof.", phone: "+91 9738413080" },
      { name: "Mr. Manjunath B", role: "Sr. Asst. Prof.", phone: "+91 9481818485" },
    ],
  },
} as const;

export const DOMAINS: DomainInfo[] = [
  {
    key: "AI",
    number: "01",
    name: "AI, Data Science & Digital Innovation",
    shortName: "AI & Digital",
    description:
      "AI/ML, climate and environmental data, digital civic services, sustainability dashboards, predictive insights.",
    accentHex: "#2E6F95",
    badgeClass: "bg-sky-50 text-sky-900 border-sky-300",
    count: 11,
  },
  {
    key: "IoT",
    number: "02",
    name: "IoT, Embedded Systems & Smart Systems",
    shortName: "IoT & Embedded",
    description:
      "Sensor systems, smart agriculture, energy and water monitoring, connected devices, embedded control.",
    accentHex: "#0F766E",
    badgeClass: "bg-teal-50 text-teal-900 border-teal-300",
    count: 9,
  },
  {
    key: "CE",
    number: "03",
    name: "Clean Energy & Sustainable Engineering",
    shortName: "Clean Energy",
    description:
      "Renewable power, mechanical efficiency, low-carbon machines, thermal systems, resource recovery.",
    accentHex: "#9A5B25",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-300",
    count: 10,
  },
  {
    key: "SI",
    number: "04",
    name: "Smart Infrastructure & Environmental Sustainability",
    shortName: "Smart Infrastructure",
    description:
      "Water conservation, resilient cities, sustainable materials, wastewater and infrastructure.",
    accentHex: "#2E7D32",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-300",
    count: 11,
  },
];

export const PROBLEM_STATEMENTS: StaticProblemStatement[] = [
  // Domain 01 / AI (11 Problem Statements)
  {
    psCode: "AI 01",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "Mangrove Carbon Credit Verification and Monitoring",
    summary:
      "Communities restoring mangroves struggle to accurately quantify carbon sequestration and verify their environmental contributions due to fragmented records, unreliable estimates, overlapping land claims, and data manipulation.",
  },
  {
    psCode: "AI 02",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading:
      "Multi-Sensor Satellite Data Fusion and Reconstruction of Missing Earth Observation Data",
    summary:
      "Integrate optical, radar, multispectral, and historical satellite data to reconstruct cloud-obscured regions while preserving geographical accuracy and quantifying prediction uncertainty.",
  },
  {
    psCode: "AI 03",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "Crop Stress, Soil Health and Pest Detection",
    summary:
      "Enable early detection of crop stress, nutrient deficiencies, and pest infestations from field imagery and sensor data to prevent excessive pesticide usage, inefficient irrigation, and crop loss.",
  },
  {
    psCode: "AI 04",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "Intelligent Civic Complaint Management",
    summary:
      "Resolve fragmented civic complaints (blocked drains, uncollected waste, damaged infrastructure) by deduplicating reports, coordinating departments, identifying recurring issues, and prioritising critical incidents.",
  },
  {
    psCode: "AI 05",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "River Water Quality Monitoring and Pollution Prediction",
    summary:
      "Unify multi-frequency river monitoring data from sensors, satellites, and labs to detect pollution events, predict downstream movement, and issue timely community warnings.",
  },
  {
    psCode: "AI 06",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading:
      "Integrated Land Intelligence, Governance and Sustainable Land Management",
    summary:
      "Cross-verify fragmented e-Khata, RTC, registration, survey, and judicial records to flag conflicting ownership, illegal encroachments, and unauthorised land conversions.",
  },
  {
    psCode: "AI 07",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "Environmental Impact Prediction of Infrastructure Projects",
    summary:
      "Predict and compare long-term interconnected changes in groundwater, biodiversity, vegetation, land use, and urban heat across alternative infrastructure development scenarios.",
  },
  {
    psCode: "AI 08",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading: "Autonomous Climate-Adaptive Agricultural Decision-Making",
    summary:
      "Help farmers make adaptive, interconnected decisions on crop selection, irrigation, fertilisation, and harvesting under shifting weather, soil, water-budget, and market conditions.",
  },
  {
    psCode: "AI 09",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading:
      "Intelligent Medical Record Analysis and Diagnostic Conflict Detection",
    summary:
      "Surface contradictory findings, missing information, medication interactions, and overlooked history across scattered prescriptions, lab reports, and clinical records (synthetic/de-identified data).",
  },
  {
    psCode: "AI 10",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading:
      "Multimodal Communication Intelligence for Non-Verbal Individuals",
    summary:
      "Interpret personalised multimodal cues (eye movements, facial expressions, gestures, incomplete speech) with user confirmation for individuals with speech and motor impairments.",
  },
  {
    psCode: "AI 11",
    domainKey: "AI",
    domainName: "AI, Data Science & Digital Innovation",
    heading:
      "Intelligent Detection of Financial and Government Tender Irregularities",
    summary:
      "Connect recurring patterns across procurement tenders, bids, and supplier records to flag suspicious relationships, abnormal pricing, coordinated bidding, and conflicts of interest.",
  },

  // Domain 02 / IoT (9 Problem Statements)
  {
    psCode: "IoT 01",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Intelligent Battery Health and Second-Life Assessment System",
    summary:
      "Assess used EV battery degradation, internal resistance, and thermal behaviour to reliably estimate remaining lifespan and suitability for second-life reuse.",
  },
  {
    psCode: "IoT 02",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Autonomous Underground Drainage and Sewer Health Monitoring",
    summary:
      "Dependable distributed monitoring for underground drains to detect blockages, hazardous gas accumulation, and flooding while distinguishing sensor faults from real events.",
  },
  {
    psCode: "IoT 03",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Autonomous Structural Health Monitoring of Bridges",
    summary:
      "Continuously monitor ageing bridges under dynamic vehicle loads and environmental exposure to detect early structural abnormalities apart from ordinary operating variations.",
  },
  {
    psCode: "IoT 04",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Real-Time Railway Track Health and Failure Prediction",
    summary:
      "Collect, analyse, and geolocate track vibration and stress signals to spot developing railway track defects early despite varying speeds, loads, and patchy connectivity.",
  },
  {
    psCode: "IoT 05",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Intelligent EV Motor Failure Detection and Predictive Diagnostics",
    summary:
      "Detect early-stage EV motor bearing wear, winding faults, overheating, and mechanical imbalances under varying speed, torque, and road-gradient conditions.",
  },
  {
    psCode: "IoT 06",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading:
      "Intelligent Underground Water Pipeline Leakage Localisation",
    summary:
      "Combine multi-point pipeline sensor measurements to identify and localise hidden underground water leaks amid pump pressure swings and urban ambient noise.",
  },
  {
    psCode: "IoT 07",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Underwater Wireless Sensor Communication and Data Acquisition",
    summary:
      "Establish reliable, low-power data transfer between submerged sensing nodes and a collection point despite underwater attenuation, reflections, and interference.",
  },
  {
    psCode: "IoT 08",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading: "Smart Waste Segregation and Recycling System",
    summary:
      "IoT + ML smart bin that classifies household waste into organic, recyclable, and hazardous streams at the source, tracks stream quantities, and alerts when full (SIH25046).",
  },
  {
    psCode: "IoT 09",
    domainKey: "IoT",
    domainName: "IoT, Embedded Systems & Smart Systems",
    heading:
      "Low-Cost Real-Time Mine Subsidence Monitoring and Early Warning System",
    summary:
      "Low-cost wireless mesh sensor network with analytics to separate genuine progressive ground subsidence from noise, map movement, and raise early warnings (SIH26025).",
  },

  // Domain 03 / CE (10 Problem Statements; CE 01 to CE 05 are software-based)
  {
    psCode: "CE 01",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Solar Forecast",
    summary:
      "Software turning weather, satellite, and plant data into uncertainty-aware day-ahead and intraday solar/wind generation forecasts to reduce curtailment and schedule penalties.",
    isSoftwareBased: true,
  },
  {
    psCode: "CE 02",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Rooftop Solar Quote",
    summary:
      "Transparent software tool estimating rooftop solar generation, savings, and payback ranges from roof area, shading, tariffs, net-metering, and bills with stated assumptions.",
    isSoftwareBased: true,
  },
  {
    psCode: "CE 03",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Charging Queue",
    summary:
      "Fair EV charging scheduling software for apartments/workplaces that respects transformer load limits, shifts charging to solar hours, and meets resident departure deadlines.",
    isSoftwareBased: true,
  },
  {
    psCode: "CE 04",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Summer Bills",
    summary:
      "Non-intrusive load disaggregation software estimating appliance-level electricity use from whole-home smart-meter curves with confidence scores and actionable savings.",
    isSoftwareBased: true,
  },
  {
    psCode: "CE 05",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Campus Carbon Ledger",
    summary:
      "Software ledger matching hourly solar, grid, and diesel-generator data to compute real hourly renewable share, carbon emissions, and a verifiable audit trail.",
    isSoftwareBased: true,
  },
  {
    psCode: "CE 06",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Onion Shed",
    summary:
      "Low-cost passive or energy-efficient post-harvest ventilation/storage solution to prevent warm-air trapping, moisture rot, and sprouting in farm onion sheds.",
  },
  {
    psCode: "CE 07",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Dusty Fields",
    summary:
      "Reliable, low-maintenance solar tracking or yield-boosting mechanism for remote dusty agricultural pump fields where fragile electronics and motors fail.",
  },
  {
    psCode: "CE 08",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Cold Biogas",
    summary:
      "Simple monitoring, thermal control, or process management for small household/dairy biogas digesters that lose gas yield or turn acidic in winter.",
  },
  {
    psCode: "CE 09",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Dump",
    summary:
      "Clean, smoke-free material and energy recovery engineering solution for mixed municipal waste streams overwhelming town landfills.",
  },
  {
    psCode: "CE 10",
    domainKey: "CE",
    domainName: "Clean Energy & Sustainable Engineering",
    heading: "Case: X's Noon Surplus",
    summary:
      "Storage, demand-shifting, or grid-stabilisation engineering solution to capture curtailed noon solar power and bridge evening peak demand without fossil peakers.",
  },

  // Domain 04 / SI (11 Problem Statements)
  {
    psCode: "SI 01",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Dry Borewell",
    summary:
      "Site-specific rooftop rainwater harvesting and groundwater recharge sizing tool/design accounting for roof area, local rainfall, soil infiltration, and space limits.",
  },
  {
    psCode: "SI 02",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Campus Wetland",
    summary:
      "Greywater treatment and reuse system (e.g., constructed wetlands/reed beds) diverting hostel bathing and laundry water away from natural wetlands for campus irrigation.",
  },
  {
    psCode: "SI 03",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Missing Water",
    summary:
      "Non-revenue water reduction, leak/unmetered-loss tracking, and household greywater recycling solution for ageing municipal water networks.",
  },
  {
    psCode: "SI 04",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Ash Hills",
    summary:
      "Quality-consistent valorisation, handling, or sustainable engineering reuse of coal thermal power plant fly ash to reduce pond overflow, dust, and leaching risks.",
  },
  {
    psCode: "SI 05",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Rubble",
    summary:
      "Construction and demolition (C&D) waste separation, quality assurance, and circular reuse workflow to replace mined riverbed sand and gravel.",
  },
  {
    psCode: "SI 06",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Pressure Surge",
    summary:
      "Reliable, sensitivity-aware water-hammer / pressure-surge analysis and mitigation for hydropower and pumped-storage tunnels and penstocks.",
  },
  {
    psCode: "SI 07",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Reservoir",
    summary:
      "Dynamic reservoir capacity (sedimentation/siltation) and multi-sector water demand forecasting tool to guide 10-year urban water supply planning.",
  },
  {
    psCode: "SI 08",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Office Block",
    summary:
      "Integrated architectural–structural–MEP clash detection, material quantity optimisation, and daylight/energy performance feedback before construction.",
  },
  {
    psCode: "SI 09",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Vanishing Ponds",
    summary:
      "Unified urban lake and pond health registry combining official surveys, satellite/field checks, and citizen observations to catch shrinkage, pollution, and encroachment early.",
  },
  {
    psCode: "SI 10",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: X's Zone",
    summary:
      "Scalable change-detection and field-inspection prioritisation system to spot unauthorised construction beside drains, lakes, and green spaces early.",
  },
  {
    psCode: "SI 11",
    domainKey: "SI",
    domainName: "Smart Infrastructure & Environmental Sustainability",
    heading: "Case: Smart Lake Monitoring and Management System",
    summary:
      "IoT, GPS, camera, and digital dashboard system to monitor urban lake water levels, water quality, waste dumping, and encroachment for early conservation action.",
  },
];
