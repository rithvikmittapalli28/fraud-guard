/* ==========================================================================
   Fraud Shield – Text Analyser (global FS_analyze)
   Returns { hits, ranges, score, level }
   ========================================================================== */

function FS_analyze(text) {
  var input = typeof text === "string" ? text : "";
  var rules = typeof FS_RULES !== "undefined" && Array.isArray(FS_RULES) ? FS_RULES : [];

  if (input.trim().length === 0) {
    return {
      hits: [],
      ranges: [],
      score: 0,
      level: "low"
    };
  }

  var hits = [];
  var rawRanges = [];
  var rawScore = 0;

  // Section 1: Match each rule and collect hit metadata + character ranges
  for (var i = 0; i < rules.length; i++) {
    var rule = rules[i];
    var isRegExp = rule && Object.prototype.toString.call(rule.regex) === "[object RegExp]";
    if (!isRegExp) {
      continue;
    }

    var flags = rule.regex.flags.indexOf("g") !== -1 ? rule.regex.flags : rule.regex.flags + "g";
    var matcher = new RegExp(rule.regex.source, flags);
    var matchedForRule = false;
    var firstMatch = "";
    var match;

    while ((match = matcher.exec(input)) !== null) {
      if (match[0].length === 0) {
        matcher.lastIndex++;
        continue;
      }

      if (!matchedForRule) {
        matchedForRule = true;
        firstMatch = match[0];
      }

      rawRanges.push({
        start: match.index,
        end: match.index + match[0].length,
        labels: [rule.label]
      });
    }

    if (matchedForRule) {
      hits.push({
        label: rule.label,
        weight: rule.weight,
        why: rule.why,
        match: firstMatch
      });
      rawScore += rule.weight;
    }
  }

  // Section 2: Multi-signal bonus (+15 if 3 or more distinct signals match), capped at 100
  if (hits.length >= 3) {
    rawScore += 15;
  }
  var score = Math.min(100, rawScore);

  // Section 3: Sort and merge overlapping match ranges for safe highlighting
  rawRanges.sort(function (a, b) {
    if (a.start !== b.start) {
      return a.start - b.start;
    }
    return b.end - a.end;
  });

  var mergedRanges = [];
  for (var j = 0; j < rawRanges.length; j++) {
    var current = rawRanges[j];
    if (mergedRanges.length === 0) {
      mergedRanges.push({
        start: current.start,
        end: current.end,
        labels: current.labels.slice()
      });
    } else {
      var prev = mergedRanges[mergedRanges.length - 1];
      if (current.start <= prev.end) {
        if (current.end > prev.end) {
          prev.end = current.end;
        }
        if (prev.labels.indexOf(current.labels[0]) === -1) {
          prev.labels.push(current.labels[0]);
        }
      } else {
        mergedRanges.push({
          start: current.start,
          end: current.end,
          labels: current.labels.slice()
        });
      }
    }
  }

  // Section 4: Determine verdict level
  var level = "low";
  if (score >= 55) {
    level = "high";
  } else if (score >= 25) {
    level = "medium";
  }

  return {
    hits: hits,
    ranges: mergedRanges,
    score: score,
    level: level
  };
}
