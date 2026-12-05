/* ==========================================================================
   Fraud Shield – Optional Gemini & Grok Backup AI + Call Audio Analysis
   API keys are kept strictly in memory by the caller and never stored/logged.
   ========================================================================== */

var FS_GEMINI_MODEL = "gemini-2.5-flash";
var FS_GROK_MODEL = "grok-3";
var FS_MAX_AUDIO_BYTES = 15 * 1024 * 1024;

function FS_buildGeminiUrl() {
  return "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(FS_GEMINI_MODEL) +
    ":generateContent";
}

function FS_buildTextPrompt(snippet) {
  return "You are helping an everyday, non-technical person decide if a strange call or message is a scam. " +
    "Answer in 3 short, plain sentences: " +
    "(1) whether this looks like a scam and why, " +
    "(2) the clearest warning sign or reason to be careful (never guarantee safety), and " +
    "(3) the single most important action to take right now. " +
    "Use simple everyday English with no markdown or bullet points.\n\n" +
    "Text to check:\n" +
    snippet;
}

function FS_extractGeminiText(data) {
  var candidates = data && data.candidates;
  if (!candidates || !candidates.length || !candidates[0].content || !candidates[0].content.parts) {
    throw new Error("Empty Gemini response");
  }

  var reply = candidates[0].content.parts
    .map(function (part) {
      return part && typeof part.text === "string" ? part.text : "";
    })
    .join(" ")
    .trim();

  if (!reply) {
    throw new Error("No text in Gemini response");
  }

  return reply;
}

function FS_askGemini(text, apiKey) {
  var key = typeof apiKey === "string" ? apiKey.trim() : "";
  var snippet = typeof text === "string" ? text.trim().slice(0, 2000) : "";

  if (!key || !snippet) {
    return Promise.reject(new Error("Missing API key or text"));
  }

  return fetch(FS_buildGeminiUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: FS_buildTextPrompt(snippet)
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 220
      }
    })
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Gemini API error: " + response.status);
    }
    return response.json();
  }).then(FS_extractGeminiText);
}

// Section 2: Grok (xAI) Text Second Opinion / Backup
function FS_askGrok(text, apiKey) {
  var key = typeof apiKey === "string" ? apiKey.trim() : "";
  var snippet = typeof text === "string" ? text.trim().slice(0, 2000) : "";

  if (!key || !snippet) {
    return Promise.reject(new Error("Missing Grok API key or text"));
  }

  return fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + key
    },
    body: JSON.stringify({
      model: FS_GROK_MODEL,
      messages: [
        {
          role: "system",
          content: "You give calm, plain-language scam advice in 3 short sentences with no markdown."
        },
        {
          role: "user",
          content: FS_buildTextPrompt(snippet)
        }
      ],
      temperature: 0.2,
      max_tokens: 220
    })
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Grok API error: " + response.status);
    }
    return response.json();
  }).then(function (data) {
    var choices = data && data.choices;
    var msg = choices && choices[0] && choices[0].message && choices[0].message.content;
    var reply = typeof msg === "string" ? msg.trim() : "";
    if (!reply) {
      throw new Error("Empty Grok response");
    }
    return reply;
  });
}

function FS_askTextAiWithFallback(text, geminiKey, grokKey) {
  var gKey = typeof geminiKey === "string" ? geminiKey.trim() : "";
  var xKey = typeof grokKey === "string" ? grokKey.trim() : "";

  if (gKey) {
    return FS_askGemini(text, gKey).then(function (reply) {
      return { provider: "gemini", reply: reply, fallbackUsed: false };
    }).catch(function (err) {
      if (xKey) {
        return FS_askGrok(text, xKey).then(function (reply) {
          return { provider: "grok", reply: reply, fallbackUsed: true };
        });
      }
      throw err;
    });
  }

  if (xKey) {
    return FS_askGrok(text, xKey).then(function (reply) {
      return { provider: "grok", reply: reply, fallbackUsed: false };
    });
  }

  return Promise.reject(new Error("No AI key provided"));
}

// Section 3: Audio Call Recording Normalization, Parsing, and Gemini Analysis
function FS_normalizeAudioMime(file) {
  var rawType = file && typeof file.type === "string" ? file.type.toLowerCase().trim() : "";
  var mimeMap = {
    "audio/x-m4a": "audio/mp4",
    "audio/m4a": "audio/mp4",
    "audio/mp3": "audio/mpeg",
    "audio/x-wav": "audio/wav",
    "audio/wave": "audio/wav"
  };

  if (rawType && mimeMap[rawType]) {
    return mimeMap[rawType];
  }
  if (rawType && rawType.indexOf("audio/") === 0) {
    return rawType;
  }

  var name = file && typeof file.name === "string" ? file.name.toLowerCase() : "";
  if (/\.mp3$/.test(name)) { return "audio/mpeg"; }
  if (/\.wav$/.test(name)) { return "audio/wav"; }
  if (/\.m4a$/.test(name)) { return "audio/mp4"; }
  if (/\.aac$/.test(name)) { return "audio/aac"; }
  if (/\.ogg$/.test(name)) { return "audio/ogg"; }
  if (/\.flac$/.test(name)) { return "audio/flac"; }
  if (/\.webm$/.test(name)) { return "audio/webm"; }
  return "audio/mpeg";
}

function FS_fileToBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () {
      var result = typeof reader.result === "string" ? reader.result : "";
      var commaIndex = result.indexOf(",");
      if (commaIndex === -1) {
        reject(new Error("Could not read audio file"));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = function () {
      reject(new Error("Could not read audio file"));
    };
    reader.readAsDataURL(file);
  });
}

function FS_scoreToLevel(score) {
  if (score >= 55) { return "high"; }
  if (score >= 25) { return "medium"; }
  return "low";
}

function FS_parseAudioAnalysis(rawText) {
  var cleaned = String(rawText || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  var parsed = JSON.parse(cleaned);
  var rawScore = Number(parsed && parsed.score);
  if (isNaN(rawScore)) {
    if (parsed && parsed.level === "high") { rawScore = 75; }
    else if (parsed && parsed.level === "medium") { rawScore = 40; }
    else { rawScore = 10; }
  }
  var score = Math.max(0, Math.min(100, Math.round(rawScore)));
  var level = FS_scoreToLevel(score);

  var transcript = parsed && typeof parsed.transcript === "string" ? parsed.transcript.trim() : "";
  var summary = parsed && typeof parsed.summary === "string" ? parsed.summary.trim() : "";
  var rawReasons = parsed && Array.isArray(parsed.reasons) ? parsed.reasons : [];
  var reasons = [];

  for (var i = 0; i < rawReasons.length; i++) {
    var item = rawReasons[i];
    if (item && typeof item.label === "string" && item.label.trim()) {
      reasons.push({
        label: item.label.trim(),
        why: typeof item.why === "string" ? item.why.trim() : ""
      });
    }
  }

  return {
    transcript: transcript,
    score: score,
    level: level,
    reasons: reasons,
    summary: summary
  };
}

function FS_mergeAiAnalysis(transcript, aiData, localResult) {
  var local = localResult || { hits: [], ranges: [], score: 0, level: "low" };
  var aiScore = aiData && typeof aiData.score === "number" ? aiData.score : 0;
  var score = Math.max(0, Math.min(100, Math.max(local.score, Math.round(aiScore))));
  var level = FS_scoreToLevel(score);

  var mergedHits = local.hits.slice();
  var seenLabels = {};
  for (var i = 0; i < mergedHits.length; i++) {
    seenLabels[mergedHits[i].label.toLowerCase()] = true;
  }

  var aiReasons = aiData && Array.isArray(aiData.reasons) ? aiData.reasons : [];
  for (var j = 0; j < aiReasons.length; j++) {
    var reason = aiReasons[j];
    var key = reason.label.toLowerCase();
    if (!seenLabels[key]) {
      seenLabels[key] = true;
      mergedHits.push({
        label: reason.label,
        weight: 0,
        why: reason.why || "Detected by AI audio analysis of the call recording.",
        match: ""
      });
    }
  }

  return {
    transcript: transcript,
    hits: mergedHits,
    ranges: local.ranges || [],
    score: score,
    level: level,
    summary: aiData && aiData.summary ? aiData.summary : ""
  };
}

function FS_analyzeAudioWithGemini(file, apiKey) {
  var key = typeof apiKey === "string" ? apiKey.trim() : "";
  if (!key || !file) {
    return Promise.reject(new Error("Missing API key or audio file"));
  }
  if (file.size > FS_MAX_AUDIO_BYTES) {
    return Promise.reject(new Error("Audio file is larger than 15 MB"));
  }

  var mimeType = FS_normalizeAudioMime(file);
  var audioPrompt =
    "Listen carefully to this phone call recording and evaluate whether it is a scam " +
    "(such as fake police/CBI/ED/customs/TRAI, 'digital arrest' video call threats, secrecy demands, " +
    "bank KYC/SIM block scams, courier parcel drug threats, pay-first job/investment scams, " +
    "OTP/PIN/Aadhaar requests, or AI voice-cloned relative emergencies). " +
    "Return ONLY valid JSON with these exact keys:\n" +
    "- transcript: clear verbatim transcript of what was spoken in English (translate to English if spoken in another language)\n" +
    "- score: integer 0 to 100 (55-100 = high risk / Very likely a scam, 25-54 = medium / Suspicious, 0-24 = low / No clear warning signs found)\n" +
    "- level: 'high', 'medium', or 'low' matching the score band\n" +
    "- reasons: array of objects with 'label' (short plain warning title) and 'why' (one simple sentence explaining the trick for an elderly listener; if digital arrest is mentioned, state that 'digital arrest' does not exist in Indian law)\n" +
    "- summary: 3 short plain sentences stating whether the call looks like a scam, the clearest sign heard, and the single most important action right now (never guarantee safety).";

  return FS_fileToBase64(file).then(function (base64Audio) {
    return fetch(FS_buildGeminiUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: audioPrompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Audio
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 900,
          responseMimeType: "application/json"
        }
      })
    });
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("Gemini audio API error: " + response.status);
    }
    return response.json();
  }).then(FS_extractGeminiText).then(FS_parseAudioAnalysis);
}
