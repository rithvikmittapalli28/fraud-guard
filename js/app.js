/* ==========================================================================
   Fraud Shield – UI Wiring, Accessibility Helpers, Audio & AI Fallback
   ========================================================================== */

(function () {
  var AI_ERROR_MSG = "The AI check did not work (key or network). The result above still stands.";
  var AUDIO_ERROR_MSG = "The AI call-recording check did not work (key, quota, file format, or network). If you can, type or speak what the caller said above and check offline.";

  var largeTextBtn = document.getElementById("large-text-btn");
  var form = document.getElementById("scam-form");
  var inputEl = document.getElementById("scam-input");
  var pasteBtn = document.getElementById("paste-btn");
  var micBtn = document.getElementById("mic-btn");
  var clearBtn = document.getElementById("clear-btn");
  var helperNote = document.getElementById("helper-note");
  var checkBtn = document.getElementById("check-btn");
  var errorEl = document.getElementById("input-error");

  var wizardProgress = document.getElementById("wizard-progress");
  var wizardQuestionEl = document.getElementById("wizard-question");
  var wizardOptionsEl = document.getElementById("wizard-options");
  var wizardBackBtn = document.getElementById("wizard-back-btn");
  var wizardSkipBtn = document.getElementById("wizard-skip-btn");
  var wizardRestartBtn = document.getElementById("wizard-restart-btn");
  var sampleButtons = document.querySelectorAll(".chip-btn");

  var audioInput = document.getElementById("audio-input");
  var audioClearBtn = document.getElementById("audio-clear-btn");
  var audioStatus = document.getElementById("audio-status");
  var audioPreview = document.getElementById("audio-preview");

  var aiDetails = document.getElementById("ai-details");
  var keyInput = document.getElementById("gemini-key");
  var grokKeyInput = document.getElementById("grok-key");
  var askAiBtn = document.getElementById("ask-ai-btn");

  var resultsEl = document.getElementById("results");
  var verdictCard = document.getElementById("verdict-card");
  var verdictBadge = document.getElementById("verdict-badge");
  var verdictTitle = document.getElementById("verdict-title");
  var verdictMessage = document.getElementById("verdict-message");
  var scoreText = document.getElementById("score-text");
  var riskMeter = document.getElementById("risk-meter");
  var riskMeterFill = document.getElementById("risk-meter-fill");
  var readAloudBtn = document.getElementById("read-aloud-btn");

  var aiCard = document.getElementById("ai-card");
  var aiCardTitle = document.getElementById("ai-card-title");
  var aiOutput = document.getElementById("ai-output");

  var reasonsList = document.getElementById("reasons-list");
  var noReasonsMsg = document.getElementById("no-reasons-msg");
  var highlightedHeading = document.getElementById("highlighted-heading");
  var highlightedText = document.getElementById("highlighted-text");
  var stepsList = document.getElementById("steps-list");
  var whatsappShare = document.getElementById("whatsapp-share");

  var aiRequestSeq = 0;
  var audioPreviewUrl = "";
  var recognition = null;
  var isListening = false;
  var wizardStepId = "start";
  var wizardHistory = [];

  // Section 1: Verdict copy and next-step guidance by risk level
  var VERDICT_META = {
    high: {
      badge: "High risk",
      title: "Very likely a scam",
      message: "Stop right now. This shows strong signs of a known scam designed to rush or scare you into losing money or personal codes.",
      steps: [
        "Stop immediately. Do not send any money, and do not share an OTP, PIN, CVV, Aadhaar, or bank password.",
        "If you are on a phone or video call, hang up right away.",
        "Do not click any links, download files, or install screen-sharing apps like AnyDesk or TeamViewer.",
        "Tell a trusted family member or friend what happened before doing anything else.",
        "If you want to verify, call only the official number printed on the back of your bank card or on the organisation's official website.",
        "If you have already sent money or shared banking details, call 1930 immediately and report at cybercrime.gov.in."
      ]
    },
    medium: {
      badge: "Be careful",
      title: "Suspicious. Be careful",
      message: "This shows at least one warning sign scammers often use. Pause and verify through an official number before acting.",
      steps: [
        "Do not reply, send money, or share any OTP, PIN, or ID document until you confirm it independently.",
        "Do not tap links in the message or call back numbers written inside the message.",
        "Check with a family member, or call the official number printed on your bank card or official website.",
        "If someone tries to rush you or tells you to keep it secret, hang up and report it on 1930."
      ]
    },
    low: {
      badge: "Low signals",
      title: "No clear warning signs found",
      message: "We did not see common scam signs here, but this is not a guarantee. Scammers invent new tricks every day.",
      steps: [
        "Still be careful if a stranger asks for money, favours, passwords, OTPs, or personal documents.",
        "If it claims to be from a bank, courier, or government office, confirm using the official number on your card or official website.",
        "If you feel pressured or unsure, talk to a family member before taking any action."
      ]
    }
  };

  // Section 2: Safe DOM rendering for highlighted text (never uses innerHTML on user text)
  function renderHighlightedText(text, ranges, isTranscript) {
    if (highlightedHeading) {
      highlightedHeading.textContent = isTranscript
        ? "What the caller said (transcript), with warning signs marked"
        : "What they wrote, with warning signs marked";
    }

    while (highlightedText.firstChild) {
      highlightedText.removeChild(highlightedText.firstChild);
    }

    if (!text) {
      highlightedText.appendChild(document.createTextNode("No spoken words could be transcribed from this recording."));
      return;
    }

    if (!ranges || ranges.length === 0) {
      highlightedText.appendChild(document.createTextNode(text));
      return;
    }

    var cursor = 0;
    for (var i = 0; i < ranges.length; i++) {
      var range = ranges[i];
      if (range.start > cursor) {
        highlightedText.appendChild(document.createTextNode(text.slice(cursor, range.start)));
      }
      var mark = document.createElement("mark");
      mark.appendChild(document.createTextNode(text.slice(range.start, range.end)));
      highlightedText.appendChild(mark);
      cursor = range.end;
    }

    if (cursor < text.length) {
      highlightedText.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  // Section 3: Build WhatsApp warning text naming the top detected signals
  function updateWhatsAppLink(result) {
    var messageLines = [];
    if (result.level === "high" || result.level === "medium") {
      var topSignals = result.hits.slice(0, 3).map(function (hit) {
        return hit.label;
      });
      messageLines.push("Scam warning from Fraud Shield:");
      messageLines.push("I checked a suspicious message/call and it showed warning signs (" + result.titleText + "): " + topSignals.join("; ") + ".");
      messageLines.push("Please do not share OTPs, transfer money, or stay on video calls with strangers. If unsure, hang up and call 1930.");
    } else {
      messageLines.push("Quick safety reminder from Fraud Shield: if you ever get a strange call asking for money, OTPs, or asking you to stay on video, hang up and check with family or call 1930.");
    }
    whatsappShare.href = "https://wa.me/?text=" + encodeURIComponent(messageLines.join(" "));
  }

  // Section 4: Speech synthesis ("Read result aloud")
  function stopReadingAloud() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (readAloudBtn) {
      readAloudBtn.textContent = "Read result aloud";
    }
  }

  function buildSpeechText() {
    var parts = [
      verdictTitle.textContent + ".",
      verdictMessage.textContent
    ];
    var reasonItems = reasonsList.querySelectorAll(".reason-label");
    if (reasonItems.length > 0) {
      parts.push("Warning signs found:");
      for (var i = 0; i < reasonItems.length; i++) {
        parts.push(reasonItems[i].textContent + ".");
      }
    }
    var stepItems = stepsList.querySelectorAll("li");
    if (stepItems.length > 0) {
      parts.push("What to do right now:");
      for (var j = 0; j < stepItems.length; j++) {
        parts.push("Step " + (j + 1) + ": " + stepItems[j].textContent);
      }
    }
    return parts.join(" ");
  }

  // Section 5: Render verdict card, reasons, transcript/text highlights, and steps
  function renderResult(text, result, options) {
    stopReadingAloud();
    var opts = options || {};
    var meta = VERDICT_META[result.level] || VERDICT_META.low;

    verdictCard.className = "card verdict-card level-" + result.level;
    verdictBadge.textContent = meta.badge;
    verdictTitle.textContent = meta.title;
    verdictMessage.textContent = meta.message;

    scoreText.textContent = result.score + " / 100";
    riskMeter.setAttribute("aria-valuenow", String(result.score));
    riskMeter.setAttribute("aria-label", "Risk score: " + result.score + " out of 100. " + meta.title + ".");
    riskMeterFill.style.width = result.score + "%";

    while (reasonsList.firstChild) {
      reasonsList.removeChild(reasonsList.firstChild);
    }

    if (result.hits.length === 0) {
      reasonsList.hidden = true;
      noReasonsMsg.hidden = false;
    } else {
      reasonsList.hidden = false;
      noReasonsMsg.hidden = true;
      for (var i = 0; i < result.hits.length; i++) {
        var hit = result.hits[i];
        var li = document.createElement("li");

        var labelSpan = document.createElement("span");
        labelSpan.className = "reason-label";
        labelSpan.textContent = hit.label;

        var whySpan = document.createElement("span");
        whySpan.className = "reason-why";
        whySpan.textContent = hit.why;

        li.appendChild(labelSpan);
        li.appendChild(whySpan);
        reasonsList.appendChild(li);
      }
    }

    renderHighlightedText(text, result.ranges, Boolean(opts.isTranscript));

    while (stepsList.firstChild) {
      stepsList.removeChild(stepsList.firstChild);
    }
    for (var j = 0; j < meta.steps.length; j++) {
      var stepLi = document.createElement("li");
      stepLi.textContent = meta.steps[j];
      stepsList.appendChild(stepLi);
    }

    updateWhatsAppLink({
      level: result.level,
      hits: result.hits,
      titleText: meta.title
    });

    resultsEl.hidden = false;
  }

  // Section 6: Optional AI second opinion (Gemini first, Grok backup if Gemini fails/out of quota)
  function runOptionalAi(text) {
    var geminiKey = keyInput ? keyInput.value.trim() : "";
    var grokKey = grokKeyInput ? grokKeyInput.value.trim() : "";

    if (!geminiKey && !grokKey) {
      aiCard.hidden = true;
      aiOutput.textContent = "";
      return;
    }

    var seq = ++aiRequestSeq;
    aiCard.hidden = false;
    if (aiCardTitle) {
      aiCardTitle.textContent = "AI second opinion";
    }
    aiOutput.textContent = geminiKey
      ? "Asking Gemini for a second opinion..."
      : "Asking Grok for a second opinion...";

    FS_askTextAiWithFallback(text, geminiKey, grokKey).then(function (res) {
      if (seq !== aiRequestSeq) {
        return;
      }
      if (aiCardTitle) {
        if (res.provider === "grok") {
          aiCardTitle.textContent = res.fallbackUsed
            ? "AI second opinion (Grok backup)"
            : "AI second opinion (Grok)";
        } else {
          aiCardTitle.textContent = "AI second opinion (Gemini)";
        }
      }
      aiOutput.textContent = res.reply;
    }).catch(function () {
      if (seq !== aiRequestSeq) {
        return;
      }
      if (aiCardTitle) {
        aiCardTitle.textContent = "AI second opinion";
      }
      aiOutput.textContent = AI_ERROR_MSG;
    });
  }

  // Section 7: Call recording selection & AI audio analysis
  function getSelectedAudioFile() {
    return audioInput && audioInput.files && audioInput.files[0] ? audioInput.files[0] : null;
  }

  function clearAudioSelection() {
    if (audioInput) {
      audioInput.value = "";
    }
    if (audioPreviewUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
      URL.revokeObjectURL(audioPreviewUrl);
      audioPreviewUrl = "";
    }
    if (audioPreview) {
      audioPreview.removeAttribute("src");
      audioPreview.hidden = true;
    }
    if (audioStatus) {
      audioStatus.textContent = "";
      audioStatus.hidden = true;
    }
    if (audioClearBtn) {
      audioClearBtn.hidden = true;
    }
  }

  function runAudioCheck(file) {
    var key = keyInput ? keyInput.value.trim() : "";
    var grokKey = grokKeyInput ? grokKeyInput.value.trim() : "";

    if (typeof FS_MAX_AUDIO_BYTES === "number" && file.size > FS_MAX_AUDIO_BYTES) {
      showError("That recording is too large (over 15 MB). Please choose a shorter clip or type what they said above.", audioInput);
      return;
    }

    if (!key) {
      if (aiDetails) {
        aiDetails.open = true;
      }
      showError("To analyze a call recording, enter your Gemini API key below (or remove the recording to check typed text offline).", keyInput);
      return;
    }

    clearError();
    var seq = ++aiRequestSeq;
    if (checkBtn) {
      checkBtn.disabled = true;
      checkBtn.textContent = "Listening to call recording...";
    }
    if (askAiBtn) {
      askAiBtn.disabled = true;
    }

    var typedText = inputEl.value.trim();
    if (typedText.length > 0) {
      renderResult(inputEl.value, FS_analyze(inputEl.value), { isTranscript: false });
    } else {
      resultsEl.hidden = false;
      verdictCard.className = "card verdict-card level-medium";
      verdictBadge.textContent = "Analyzing audio";
      verdictTitle.textContent = "Listening to call recording...";
      verdictMessage.textContent = "Gemini AI is checking what the caller said and giving the Fraud Shield warning level.";
      scoreText.textContent = "...";
      riskMeter.setAttribute("aria-valuenow", "0");
      riskMeterFill.style.width = "0%";
    }

    aiCard.hidden = false;
    if (aiCardTitle) {
      aiCardTitle.textContent = "AI second opinion (Gemini)";
    }
    aiOutput.textContent = "Analyzing call recording with Gemini...";

    FS_analyzeAudioWithGemini(file, key).then(function (aiData) {
      if (seq !== aiRequestSeq) {
        return;
      }
      var transcript = aiData.transcript || typedText;
      var localResult = FS_analyze(transcript);
      var combined = FS_mergeAiAnalysis(transcript, aiData, localResult);

      renderResult(transcript, combined, { isTranscript: Boolean(aiData.transcript) });
      if (combined.summary) {
        aiCard.hidden = false;
        aiOutput.textContent = combined.summary;
      } else {
        aiCard.hidden = true;
      }
    }).catch(function () {
      if (seq !== aiRequestSeq) {
        return;
      }
      if (typedText.length > 0) {
        renderResult(inputEl.value, FS_analyze(inputEl.value), { isTranscript: false });
        if (grokKey) {
          runOptionalAi(inputEl.value);
        } else {
          aiCard.hidden = false;
          aiOutput.textContent = AUDIO_ERROR_MSG;
        }
      } else {
        resultsEl.hidden = true;
        aiCard.hidden = true;
        showError(AUDIO_ERROR_MSG, inputEl);
      }
    }).finally(function () {
      if (checkBtn) {
        checkBtn.disabled = false;
        checkBtn.textContent = "Check for scam";
      }
      if (askAiBtn) {
        askAiBtn.disabled = false;
      }
    });
  }

  // Section 8: Helper message utilities
  function showHelperNote(msg) {
    if (!helperNote) { return; }
    helperNote.textContent = msg;
    helperNote.hidden = false;
  }

  function clearHelperNote() {
    if (!helperNote) { return; }
    helperNote.textContent = "";
    helperNote.hidden = true;
  }

  function showError(msg, focusTarget) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    if (focusTarget && typeof focusTarget.focus === "function") {
      focusTarget.focus();
    }
  }

  function showEmptyError() {
    resultsEl.hidden = true;
    aiCard.hidden = true;
    showError("Please paste or type something first.", inputEl);
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }

  function finishWizard() {
    clearAudioSelection();
    clearError();
    inputEl.value = FS_buildWizardText(wizardHistory);
    runCheck();
  }

  function renderWizardStep() {
    if (!wizardQuestionEl || !wizardOptionsEl || typeof FS_WIZARD === "undefined") {
      return;
    }

    var node = FS_WIZARD[wizardStepId] || FS_WIZARD.start;
    if (wizardProgress) {
      wizardProgress.textContent = "Question " + node.stepNum + " of " + node.totalSteps;
    }
    wizardQuestionEl.textContent = node.question;

    while (wizardOptionsEl.firstChild) {
      wizardOptionsEl.removeChild(wizardOptionsEl.firstChild);
    }

    for (var i = 0; i < node.options.length; i++) {
      (function (opt) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wizard-option-btn";
        btn.textContent = opt.label;
        btn.addEventListener("click", function () {
          wizardHistory.push({
            stepId: wizardStepId,
            label: opt.label,
            phrase: opt.phrase
          });
          if (opt.next && FS_WIZARD[opt.next]) {
            wizardStepId = opt.next;
            renderWizardStep();
          } else {
            finishWizard();
          }
        });
        wizardOptionsEl.appendChild(btn);
      })(node.options[i]);
    }

    var hasHistory = wizardHistory.length > 0;
    if (wizardBackBtn) { wizardBackBtn.hidden = !hasHistory; }
    if (wizardSkipBtn) { wizardSkipBtn.hidden = !hasHistory; }
    if (wizardRestartBtn) { wizardRestartBtn.hidden = !hasHistory; }
  }

  function resetWizard() {
    wizardStepId = "start";
    wizardHistory = [];
    renderWizardStep();
  }

  function runCheck() {
    var audioFile = getSelectedAudioFile();
    if (audioFile) {
      runAudioCheck(audioFile);
      return;
    }

    var rawText = inputEl.value;
    if (rawText.trim().length === 0) {
      showEmptyError();
      return;
    }
    clearError();
    var result = FS_analyze(rawText);
    renderResult(rawText, result, { isTranscript: false });
    runOptionalAi(rawText);
  }

  // Section 9: Event Listeners
  if (largeTextBtn) {
    largeTextBtn.addEventListener("click", function () {
      var isLarge = document.documentElement.classList.toggle("large-text");
      largeTextBtn.setAttribute("aria-pressed", isLarge ? "true" : "false");
      largeTextBtn.textContent = isLarge ? "Normal text (A)" : "Larger text (A+)";
    });
  }

  if (pasteBtn) {
    pasteBtn.addEventListener("click", function () {
      clearHelperNote();
      if (typeof navigator === "undefined" || !navigator.clipboard || !navigator.clipboard.readText) {
        showHelperNote("Tap the box below and press Paste (Ctrl+V or long-press).");
        inputEl.focus();
        return;
      }
      navigator.clipboard.readText().then(function (clipText) {
        if (!clipText || !clipText.trim()) {
          showHelperNote("Your clipboard looks empty. Copy the message first, then tap Paste.");
          return;
        }
        clearAudioSelection();
        resetWizard();
        inputEl.value = clipText;
        runCheck();
      }).catch(function () {
        showHelperNote("Browser blocked automatic paste. Tap the box below and press Paste (Ctrl+V or long-press).");
        inputEl.focus();
      });
    });
  }

  if (micBtn) {
    micBtn.addEventListener("click", function () {
      clearHelperNote();
      var SpeechRec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
      if (!SpeechRec) {
        showHelperNote("Voice typing is not supported in this browser. You can type, paste, or use the tap buttons below.");
        return;
      }

      if (isListening && recognition) {
        recognition.stop();
        return;
      }

      recognition = new SpeechRec();
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      isListening = true;
      micBtn.setAttribute("aria-pressed", "true");
      micBtn.textContent = "Listening... tap to stop";
      showHelperNote("Speak clearly into your microphone now...");

      recognition.onresult = function (event) {
        var spoken = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : "";
        if (spoken.trim()) {
          inputEl.value = inputEl.value.trim() ? (inputEl.value.trim() + " " + spoken.trim()) : spoken.trim();
          clearHelperNote();
          runCheck();
        }
      };

      recognition.onerror = function () {
        showHelperNote("Could not hear speech clearly. Please try again or tap what happened below.");
      };

      recognition.onend = function () {
        isListening = false;
        micBtn.setAttribute("aria-pressed", "false");
        micBtn.textContent = "Speak what they said";
      };

      try {
        recognition.start();
      } catch (err) {
        isListening = false;
        micBtn.setAttribute("aria-pressed", "false");
        micBtn.textContent = "Speak what they said";
        showHelperNote("Microphone could not start. Please allow mic access or use the tap buttons below.");
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      stopReadingAloud();
      inputEl.value = "";
      clearAudioSelection();
      resetWizard();
      clearError();
      clearHelperNote();
      resultsEl.hidden = true;
      aiCard.hidden = true;
      for (var i = 0; i < sampleButtons.length; i++) {
        sampleButtons[i].classList.remove("is-active");
      }
      inputEl.focus();
    });
  }

  if (readAloudBtn) {
    readAloudBtn.addEventListener("click", function () {
      if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        readAloudBtn.textContent = "Read-aloud not supported here";
        return;
      }

      if (window.speechSynthesis.speaking) {
        stopReadingAloud();
        return;
      }

      var utterance = new SpeechSynthesisUtterance(buildSpeechText());
      utterance.lang = "en-IN";
      utterance.rate = 0.92;
      utterance.onend = function () {
        readAloudBtn.textContent = "Read result aloud";
      };
      utterance.onerror = function () {
        readAloudBtn.textContent = "Read result aloud";
      };

      readAloudBtn.textContent = "Stop reading";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    });
  }

  if (wizardBackBtn) {
    wizardBackBtn.addEventListener("click", function () {
      if (wizardHistory.length === 0) {
        return;
      }
      var prev = wizardHistory.pop();
      wizardStepId = prev.stepId || "start";
      renderWizardStep();
    });
  }

  if (wizardSkipBtn) {
    wizardSkipBtn.addEventListener("click", function () {
      finishWizard();
    });
  }

  if (wizardRestartBtn) {
    wizardRestartBtn.addEventListener("click", function () {
      resetWizard();
    });
  }

  renderWizardStep();

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    runCheck();
  });

  inputEl.addEventListener("input", function () {
    if (!errorEl.hidden && inputEl.value.trim().length > 0) {
      clearError();
    }
    for (var i = 0; i < sampleButtons.length; i++) {
      sampleButtons[i].classList.remove("is-active");
    }
  });

  if (audioInput) {
    audioInput.addEventListener("change", function () {
      clearError();
      var file = getSelectedAudioFile();
      if (!file) {
        clearAudioSelection();
        return;
      }

      if (typeof FS_MAX_AUDIO_BYTES === "number" && file.size > FS_MAX_AUDIO_BYTES) {
        clearAudioSelection();
        showError("That recording is too large (over 15 MB). Please choose a shorter clip or type what they said above.", audioInput);
        return;
      }

      var sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      if (audioStatus) {
        audioStatus.textContent = "Selected call recording: " + file.name + " (" + sizeMb + " MB)";
        audioStatus.hidden = false;
      }
      if (audioClearBtn) {
        audioClearBtn.hidden = false;
      }
      if (audioPreview && typeof URL !== "undefined" && URL.createObjectURL) {
        if (audioPreviewUrl) {
          URL.revokeObjectURL(audioPreviewUrl);
        }
        audioPreviewUrl = URL.createObjectURL(file);
        audioPreview.src = audioPreviewUrl;
        audioPreview.hidden = false;
      }
      if (keyInput && !keyInput.value.trim() && aiDetails) {
        aiDetails.open = true;
      }
    });
  }

  if (audioClearBtn) {
    audioClearBtn.addEventListener("click", function () {
      clearAudioSelection();
      clearError();
    });
  }

  for (var i = 0; i < sampleButtons.length; i++) {
    sampleButtons[i].addEventListener("click", function (event) {
      var btn = event.currentTarget;
      var index = parseInt(btn.getAttribute("data-sample-index"), 10);
      if (typeof FS_SAMPLES === "undefined" || !FS_SAMPLES[index]) {
        return;
      }

      clearAudioSelection();
      resetWizard();
      for (var k = 0; k < sampleButtons.length; k++) {
        sampleButtons[k].classList.remove("is-active");
      }
      btn.classList.add("is-active");

      inputEl.value = FS_SAMPLES[index].text;
      runCheck();
    });
  }

  if (askAiBtn) {
    askAiBtn.addEventListener("click", function () {
      var audioFile = getSelectedAudioFile();
      if (audioFile) {
        runAudioCheck(audioFile);
        return;
      }

      var rawText = inputEl.value;
      if (rawText.trim().length === 0) {
        showEmptyError();
        return;
      }
      if (resultsEl.hidden) {
        clearError();
        renderResult(rawText, FS_analyze(rawText), { isTranscript: false });
      }
      var hasAnyKey = (keyInput && keyInput.value.trim()) || (grokKeyInput && grokKeyInput.value.trim());
      if (!hasAnyKey) {
        aiCard.hidden = false;
        aiOutput.textContent = "Enter your Gemini or Grok API key above to get an AI second opinion.";
        keyInput.focus();
        return;
      }
      runOptionalAi(rawText);
    });
  }
})();
