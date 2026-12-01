/**
 * RAGAV SOLAR SYSTEMS — 3-MINUTE CLIENT CONFIGURATION
 * Zero hardcoded colors: every surface, accent, border, and ink token is injected into CSS variables.
 */
window.SITE_CONFIG = {
  brand: {
    name: "Ragav Solar Systems",
    shortName: "Ragav Solar",
    tagline: "TEDA & MNRE Empanelled Rooftop EPC",
    city: "Chennai • Coimbatore • Madurai",
    empanelmentId: "TEDA/EPC/2026/0418",
    phoneDisplay: "+91 93639 38054",
    phoneHref: "tel:+919363938054",
    whatsappNumber: "919363938054",
    email: "hello@ragavsolar.in",
    serviceAreas: "Chennai, Tambaram, OMR, Porur, Coimbatore, Madurai & Salem"
  },
  theme: {
    // Tri-Color Solar Palette: Warm Charcoal + Saffron + Ivory + Emerald (Zero AI-Slop Blue)
    primary: "#1C1917",       // Warm Stone-Black
    primarySoft: "#292524",   // Deep Espresso
    accent: "#C2410C",        // Solar Saffron (WCAG AA 5.18:1 on white)
    accentHover: "#9A3412",   // Deep Terracotta
    accentSoft: "#FFEDD5",    // Warm Saffron Tint
    success: "#15803D",       // Emerald Green (WCAG AA 5.13:1 on white)
    surface: "#FAF8F5",       // Warm Ivory
    card: "#FFFFFF",          // Crisp White
    text: "#1C1917",
    textMuted: "#57534E",
    border: "#E7E5E4"
  },
  pricing: {
    // Indicative ranges (subject to roof structure & brand)
    residentialPerKwMin: 56000,
    residentialPerKwMax: 64000,
    commercialPerKwMin: 46000,
    commercialPerKwMax: 52000,
    stateTopUpNote: "Plus up to ₹22,000 proposed TN State RTS top-up"
  },
  projects: [
    {
      title: "5 kW On-Grid Residential",
      location: "Tambaram, Chennai",
      beforeBill: "₹14,200",
      afterBill: "₹0",
      tag: "Bi-Monthly TNPDCL Bill",
      spec: "DCR Mono-PERC • Cyclone-Grade HDG",
      image: "assets/hero-solar-villa.jpg"
    },
    {
      title: "3 kW On-Grid Villa",
      location: "RS Puram, Coimbatore",
      beforeBill: "₹8,600",
      afterBill: "₹78,000",
      tag: "DBT Subsidy Credited",
      spec: "PM Surya Ghar • 14-Day Net Meter",
      image: "assets/hero-solar-villa.jpg"
    },
    {
      title: "25 kW Commercial Rooftop",
      location: "Ambattur Industrial Estate",
      beforeBill: "₹54,000",
      afterBill: "₹9,500",
      tag: "3.4-Year ROI + 40% AD",
      spec: "Accelerated Depreciation • Non-DCR",
      image: "assets/commercial-solar-array.jpg"
    },
    {
      title: "4 kW Hybrid + Lithium BESS",
      location: "OMR Navalur, Chennai",
      beforeBill: "₹11,400",
      afterBill: "₹450",
      tag: "24/7 Backup + Net Meter",
      spec: "Zero Diesel • Seamless Switchover",
      image: "assets/commercial-solar-array.jpg"
    }
  ]
};
