// NJROTC Uniform Regulations, Ranks & Exact Inch Measurements
const NJROTC_SPECS = {
  ranks: [
    { code: "E-1", title: "E-1 — Cadet Seaman Recruit (No Device)" },
    { code: "E-2", title: "E-2 — Cadet Seaman Apprentice (2 Bars)", default: true },
    { code: "E-3", title: "E-3 — Cadet Seaman (3 Bars)" },
    { code: "E-4", title: "E-4 — Cadet Petty Officer 3rd Class (1 Chevron)" },
    { code: "E-5", title: "E-5 — Cadet Petty Officer 2nd Class (2 Chevrons)" },
    { code: "E-6", title: "E-6 — Cadet Petty Officer 1st Class (3 Chevrons)" },
    { code: "E-7", title: "E-7 — Cadet Chief Petty Officer (Anchor)" },
    { code: "E-8", title: "E-8 — Cadet Senior Chief Petty Officer (Anchor + 1 Star)" },
    { code: "E-9", title: "E-9 — Cadet Master Chief Petty Officer (Anchor + 2 Stars)" },
    { code: "O-1", title: "O-1 — Cadet Ensign (1 Gold Bar)" },
    { code: "O-2", title: "O-2 — Cadet Lieutenant Junior Grade (2 Gold Bars)" },
    { code: "O-3", title: "O-3 — Cadet Lieutenant (3 Gold Bars)" },
    { code: "O-4", title: "O-4 — Cadet Lieutenant Commander (4 Gold Bars)" },
    { code: "O-5", title: "O-5 — Cadet Commander (5 Gold Bars)" },
    { code: "O-6", title: "O-6 — Cadet Captain (6 Gold Bars)" }
  ],

  items: {
    jbar: {
      side: "WEARER'S RIGHT COLLAR",
      mode: "collar",
      text: "Point camera at your <strong>Right Collar Triangle</strong>. Drag the 3 green dots onto the collar tip and edges. Outline shows exact <strong>1-7/8\"</strong> bisected J-Bar position."
    },
    rank: {
      side: "WEARER'S LEFT COLLAR",
      mode: "collar",
      text: "Point camera at your <strong>Left Collar Triangle</strong>. Drag the 3 green dots onto the collar tip and edges. Outline shows exact <strong>1-7/8\"</strong> bisected rank placement."
    },
    ribbons: {
      side: "WEARER'S LEFT POCKET",
      mode: "pocket",
      text: "Point camera at your <strong>Left Breast Pocket</strong>. Drag the 2 green dots onto the left & right corners of the top pocket seam. Outline sits centered <strong>1/4\"</strong> above the seam."
    },
    nametag: {
      side: "WEARER'S RIGHT POCKET",
      mode: "pocket",
      text: "Point camera at your <strong>Right Breast Pocket</strong>. Drag the 2 green dots onto the left & right corners of the top pocket seam. Outline sits centered <strong>1/4\"</strong> above the seam."
    }
  },

  // Standard physical dimensions in inches
  dimensions: {
    collarEdgeVisibleIn: 3.2,
    collarOffsetFromTipIn: 1.875, // 1-7/8"
    jbarWidthIn: 1.15,
    jbarHeightIn: 0.35,
    rankBoxIn: 0.85,
    pocketWidthIn: 4.75,
    pocketGapAboveIn: 0.25,       // 1/4"
    nameTagWidthIn: 3.25,
    nameTagHeightIn: 0.625,
    ribbonWidthIn: 1.375,         // 1-3/8"
    ribbonHeightIn: 0.375         // 3/8"
  }
};
