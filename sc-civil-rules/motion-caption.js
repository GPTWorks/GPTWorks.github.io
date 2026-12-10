(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionCaption = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const GREENVILLE_CAPTION = Object.freeze({
    state: 'STATE OF SOUTH CAROLINA',
    county: 'COUNTY OF GREENVILLE',
    court: 'COURT OF COMMON PLEAS',
    circuit: 'THIRTEENTH JUDICIAL CIRCUIT',
  });

  function captionLines() {
    return [
      GREENVILLE_CAPTION.state,
      GREENVILLE_CAPTION.county,
      GREENVILLE_CAPTION.court,
      GREENVILLE_CAPTION.circuit,
    ];
  }

  function courtLine() {
    return 'IN THE COURT OF COMMON PLEAS';
  }

  function circuitLine() {
    return 'THIRTEENTH JUDICIAL CIRCUIT';
  }

  return { GREENVILLE_CAPTION, captionLines, courtLine, circuitLine };
}));