/* ==========================================================================
   Fraud Shield – In-Browser Analyser Test Cases
   ========================================================================== */

(function () {
  var summaryEl = document.getElementById("test-summary");
  var tbodyEl = document.getElementById("test-results");

  var cases = [
    {
      name: "Sample 1: Police / CBI call scores >= 55 (high)",
      expected: "level === 'high' and score >= 55",
      run: function () {
        var r = FS_analyze(FS_SAMPLES[0].text);
        return {
          pass: r.level === "high" && r.score >= 55,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Sample 2: Bank KYC SMS scores >= 55 (high)",
      expected: "level === 'high' and score >= 55",
      run: function () {
        var r = FS_analyze(FS_SAMPLES[1].text);
        return {
          pass: r.level === "high" && r.score >= 55,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Sample 3: Courier parcel scores >= 55 (high)",
      expected: "level === 'high' and score >= 55",
      run: function () {
        var r = FS_analyze(FS_SAMPLES[2].text);
        return {
          pass: r.level === "high" && r.score >= 55,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Sample 4: Job or investment scores >= 55 (high)",
      expected: "level === 'high' and score >= 55",
      run: function () {
        var r = FS_analyze(FS_SAMPLES[3].text);
        return {
          pass: r.level === "high" && r.score >= 55,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Sample 5: Relative in trouble scores >= 55 (high)",
      expected: "level === 'high' and score >= 55",
      run: function () {
        var r = FS_analyze(FS_SAMPLES[4].text);
        return {
          pass: r.level === "high" && r.score >= 55,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Harmless lunch message is green (low)",
      expected: "level === 'low' and score < 25",
      run: function () {
        var r = FS_analyze("Hi, lunch at 1pm tomorrow?");
        return {
          pass: r.level === "low" && r.score < 25,
          actual: "level=" + r.level + ", score=" + r.score
        };
      }
    },
    {
      name: "Empty-ish whitespace message is green (low)",
      expected: "level === 'low', score === 0, hits === 0",
      run: function () {
        var r = FS_analyze("   \n\t   ");
        return {
          pass: r.level === "low" && r.score === 0 && r.hits.length === 0,
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Input with <script>alert(1)</script> does not break analysis",
      expected: "Completes cleanly without throwing and finds OTP signal",
      run: function () {
        var r = FS_analyze("<script>alert(1)</script> Please share your OTP right now.");
        return {
          pass: r && typeof r.score === "number" && r.hits.length >= 1 && r.level === "high",
          actual: "level=" + r.level + ", score=" + r.score + ", hits=" + r.hits.length
        };
      }
    },
    {
      name: "Very long input (10,000+ chars) completes and caps score <= 100",
      expected: "Completes quickly with score <= 100",
      run: function () {
        var filler = new Array(500).join("Hello how are you doing today. ");
        var longText = filler + "You are under digital arrest, call CBI and transfer money to RBI account.";
        var start = Date.now();
        var r = FS_analyze(longText);
        var elapsed = Date.now() - start;
        return {
          pass: longText.length >= 10000 && r.score <= 100 && r.level === "high" && elapsed < 1000,
          actual: "len=" + longText.length + ", score=" + r.score + ", ms=" + elapsed
        };
      }
    },
    {
      name: "Medium suspicion message lands in amber band (25 to 54)",
      expected: "level === 'medium' and 25 <= score <= 54",
      run: function () {
        var r = FS_analyze("Dear user, your KYC update is pending.");
        return {
          pass: r.level === "medium" && r.score >= 25 && r.score <= 54,
          actual: "level=" + r.level + ", score=" + r.score
        };
      }
    },
    {
      name: "3+ matched signals add +15 bonus",
      expected: "20 + 30 + 30 + 15 bonus = 95",
      run: function () {
        var r = FS_analyze("This is CBI. Do not tell your family. Act immediately.");
        return {
          pass: r.hits.length === 3 && r.score === 95,
          actual: "hits=" + r.hits.length + ", score=" + r.score
        };
      }
    },
    {
      name: "Digital arrest explanation states it does not exist in Indian law",
      expected: "Matched rule why mentions Indian law",
      run: function () {
        var r = FS_analyze("You are under digital arrest.");
        var hasPhrase = r.hits.some(function (h) {
          return h.why.toLowerCase().indexOf("does not exist in indian law") !== -1;
        });
        return {
          pass: hasPhrase && r.score === 45,
          actual: "hasPhrase=" + hasPhrase + ", score=" + r.score
        };
      }
    },
    {
      name: "Overlapping ranges are merged cleanly without overlap",
      expected: "Each range.start > previous range.end",
      run: function () {
        var r = FS_analyze("Your KYC update is pending and your account will be blocked right now. Share OTP.");
        var ordered = true;
        for (var i = 1; i < r.ranges.length; i++) {
          if (r.ranges[i].start <= r.ranges[i - 1].end) {
            ordered = false;
          }
        }
        return {
          pass: r.ranges.length >= 2 && ordered,
          actual: "ranges=" + r.ranges.length + ", nonOverlapping=" + ordered
        };
      }
    },
    {
      name: "At least 11 rules exist in FS_RULES",
      expected: "FS_RULES.length >= 11",
      run: function () {
        return {
          pass: Array.isArray(FS_RULES) && FS_RULES.length >= 11,
          actual: "rules=" + (FS_RULES ? FS_RULES.length : 0)
        };
      }
    },
    {
      name: "Audio MIME helper normalizes m4a and extensionless files",
      expected: "audio/x-m4a -> audio/mp4 and .mp3 -> audio/mpeg",
      run: function () {
        var m4a = FS_normalizeAudioMime({ type: "audio/x-m4a", name: "call.m4a" });
        var mp3 = FS_normalizeAudioMime({ type: "", name: "call.mp3" });
        return {
          pass: m4a === "audio/mp4" && mp3 === "audio/mpeg",
          actual: "m4a=" + m4a + ", mp3=" + mp3
        };
      }
    },
    {
      name: "AI audio analysis merges into same Fraud Shield warning levels",
      expected: "level matches score band (high >= 55, medium 25-54, low < 25) and merges reasons",
      run: function () {
        var transcript = "You are under digital arrest, stay on the video call.";
        var local = FS_analyze(transcript);
        var highMerged = FS_mergeAiAnalysis(transcript, {
          score: 82,
          level: "high",
          reasons: [{ label: "Caller voice urgency", why: "Caller threatened immediate police arrival." }],
          summary: "Likely a scam."
        }, local);
        var lowMerged = FS_mergeAiAnalysis("Hello, dinner at 8?", {
          score: 10,
          level: "low",
          reasons: [],
          summary: "No clear warning signs."
        }, FS_analyze("Hello, dinner at 8?"));
        return {
          pass: highMerged.level === "high" && highMerged.score === 82 && highMerged.hits.length === 2 && lowMerged.level === "low" && lowMerged.score === 10,
          actual: "high=" + highMerged.level + "(" + highMerged.score + ", hits=" + highMerged.hits.length + "), low=" + lowMerged.level + "(" + lowMerged.score + ")"
        };
      }
    },
    {
      name: "Grok backup AI helper and model constant are defined",
      expected: "FS_askGrok, FS_askTextAiWithFallback functions and FS_GROK_MODEL === 'grok-3'",
      run: function () {
        var hasGrok = typeof FS_askGrok === "function";
        var hasFallback = typeof FS_askTextAiWithFallback === "function";
        var modelOk = typeof FS_GROK_MODEL === "string" && FS_GROK_MODEL === "grok-3";
        return {
          pass: hasGrok && hasFallback && modelOk,
          actual: "hasGrok=" + hasGrok + ", hasFallback=" + hasFallback + ", model=" + FS_GROK_MODEL
        };
      }
    },
    {
      name: "Adaptive wizard branches to relevant follow-up questions per selection",
      expected: "Police -> police_q2, Bank -> bank_q2, Family -> family_q2, and all next pointers exist",
      run: function () {
        var opts = FS_WIZARD.start.options;
        var policeNext = opts[0].next;
        var bankNext = opts[1].next;
        var familyNext = opts[4].next;
        var allTargetsValid = true;
        var keys = Object.keys(FS_WIZARD);
        for (var i = 0; i < keys.length; i++) {
          var node = FS_WIZARD[keys[i]];
          for (var j = 0; j < node.options.length; j++) {
            var nextId = node.options[j].next;
            if (nextId !== null && !FS_WIZARD[nextId]) {
              allTargetsValid = false;
            }
          }
        }
        return {
          pass: policeNext === "police_q2" && bankNext === "bank_q2" && familyNext === "family_q2" && allTargetsValid,
          actual: "police=" + policeNext + ", bank=" + bankNext + ", family=" + familyNext + ", validTree=" + allTargetsValid
        };
      }
    },
    {
      name: "Guided wizard summary triggers expected high and low verdicts",
      expected: "Police+digital arrest+secret -> high; benign answers -> low",
      run: function () {
        var highText = FS_buildWizardText([
          FS_WIZARD.start.options[0],
          FS_WIZARD.police_q2.options[0],
          FS_WIZARD.police_q3.options[0]
        ]);
        var lowText = FS_buildWizardText([
          FS_WIZARD.start.options[5],
          FS_WIZARD.other_q2.options[1],
          FS_WIZARD.other_q3.options[2]
        ]);
        var rHigh = FS_analyze(highText);
        var rLow = FS_analyze(lowText);
        return {
          pass: rHigh.level === "high" && rHigh.score >= 55 && rLow.level === "low" && rLow.score < 25,
          actual: "high=" + rHigh.level + "(" + rHigh.score + "), low=" + rLow.level + "(" + rLow.score + ")"
        };
      }
    }
  ];

  var passedCount = 0;

  for (var i = 0; i < cases.length; i++) {
    var testCase = cases[i];
    var outcome;
    try {
      outcome = testCase.run();
    } catch (err) {
      outcome = {
        pass: false,
        actual: "Error: " + (err && err.message ? err.message : String(err))
      };
    }

    if (outcome.pass) {
      passedCount++;
    }

    var tr = document.createElement("tr");

    var tdNum = document.createElement("td");
    tdNum.textContent = String(i + 1);

    var tdName = document.createElement("td");
    tdName.textContent = testCase.name;

    var tdExpected = document.createElement("td");
    tdExpected.textContent = testCase.expected;

    var tdActual = document.createElement("td");
    tdActual.textContent = outcome.actual;

    var tdResult = document.createElement("td");
    var badge = document.createElement("span");
    badge.className = outcome.pass ? "test-pass" : "test-fail";
    badge.textContent = outcome.pass ? "PASS" : "FAIL";
    tdResult.appendChild(badge);

    tr.appendChild(tdNum);
    tr.appendChild(tdName);
    tr.appendChild(tdExpected);
    tr.appendChild(tdActual);
    tr.appendChild(tdResult);
    tbodyEl.appendChild(tr);
  }

  summaryEl.textContent = passedCount + " of " + cases.length + " passed";
})();
