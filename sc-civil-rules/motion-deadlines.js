(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotionDeadlines = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseYmd(ymd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
    if (!m) return null;
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  }

  function formatYmd(date) {
    const y = date.getUTCFullYear();
    const mo = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return y + '-' + mo + '-' + d;
  }

  function nthWeekday(year, monthIndex, weekday, n) {
    const first = new Date(Date.UTC(year, monthIndex, 1));
    const shift = (weekday - first.getUTCDay() + 7) % 7;
    return new Date(Date.UTC(year, monthIndex, 1 + shift + (n - 1) * 7));
  }

  function lastWeekday(year, monthIndex, weekday) {
    const last = new Date(Date.UTC(year, monthIndex + 1, 0));
    const back = (last.getUTCDay() - weekday + 7) % 7;
    return new Date(Date.UTC(year, monthIndex, last.getUTCDate() - back));
  }

  function holidaySet(year) {
    const set = {};
    const dates = [
      new Date(Date.UTC(year, 0, 1)),
      nthWeekday(year, 0, 1, 3),
      nthWeekday(year, 1, 1, 3),
      new Date(Date.UTC(year, 4, 10)),
      lastWeekday(year, 4, 1),
      new Date(Date.UTC(year, 5, 19)),
      new Date(Date.UTC(year, 6, 4)),
      nthWeekday(year, 8, 1, 1),
      new Date(Date.UTC(year, 10, 11)),
    ];
    const thanksgiving = nthWeekday(year, 10, 4, 4);
    dates.push(thanksgiving);
    const fridayAfter = new Date(thanksgiving.getTime());
    fridayAfter.setUTCDate(fridayAfter.getUTCDate() + 1);
    dates.push(fridayAfter);
    dates.push(new Date(Date.UTC(year, 11, 24)));
    dates.push(new Date(Date.UTC(year, 11, 25)));
    dates.push(new Date(Date.UTC(year, 11, 26)));
    dates.forEach(function (date) {
      set[formatYmd(date)] = true;
    });
    dates.forEach(function (date) {
      const day = date.getUTCDay();
      if (day !== 0 && day !== 6) return;
      const observed = new Date(date.getTime());
      if (day === 6) observed.setUTCDate(observed.getUTCDate() - 1);
      else observed.setUTCDate(observed.getUTCDate() + 1);
      while (set[formatYmd(observed)] || observed.getUTCDay() === 0 || observed.getUTCDay() === 6) {
        observed.setUTCDate(observed.getUTCDate() + 1);
      }
      set[formatYmd(observed)] = true;
    });
    return set;
  }

  function isNonBusiness(date) {
    const day = date.getUTCDay();
    if (day === 0 || day === 6) return true;
    const ymd = formatYmd(date);
    const year = date.getUTCFullYear();
    return !!(holidaySet(year)[ymd] || holidaySet(year + 1)[ymd]);
  }

  function nextBusiness(date) {
    const next = new Date(date.getTime());
    while (isNonBusiness(next)) next.setUTCDate(next.getUTCDate() + 1);
    return next;
  }

  function addPeriod(startYmd, spec) {
    const start = parseYmd(startYmd);
    if (!start) return null;
    const days = spec.days;
    if (days === 0) return formatYmd(nextBusiness(start));
    let remaining = days;
    const cursor = new Date(start.getTime());
    while (remaining > 0) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      if (spec.countMethod === 'under7' && isNonBusiness(cursor)) continue;
      remaining -= 1;
    }
    return formatYmd(nextBusiness(cursor));
  }

  function describeRequirement(rule) {
    if (rule.sameAs) return 'Same day as filing.';
    if (rule.countMethod === 'under7') {
      return rule.days + (rule.days === 1 ? ' day' : ' days') + ', skipping weekends and holidays.';
    }
    return rule.days + (rule.days === 1 ? ' calendar day.' : ' calendar days.');
  }

  function compute(deadlineRules, fields) {
    fields = fields || {};
    const start = fields.intendedFileDate;
    const computed = {};
    return deadlineRules.map(function (rule) {
      const requirement = describeRequirement(rule);
      const base = {
        id: rule.id,
        label: rule.label,
        days: rule.days,
        countMethod: rule.countMethod,
        requirement: requirement,
      };
      if (rule.sameAs && computed[rule.sameAs]) {
        computed[rule.id] = computed[rule.sameAs];
        return Object.assign({}, base, { date: computed[rule.sameAs], note: requirement });
      }
      if (!start) {
        return Object.assign({}, base, { date: null, note: 'Enter the date you will file.' });
      }
      const from = rule.id === 'file' ? start : (computed.file || start);
      const addDays = rule.id === 'file' ? 0 : rule.days;
      const date = addPeriod(from, { days: addDays, countMethod: rule.countMethod });
      computed[rule.id] = date;
      return Object.assign({}, base, { date: date, note: requirement });
    });
  }

  return { addPeriod, compute, isNonBusiness, describeRequirement };
}));
