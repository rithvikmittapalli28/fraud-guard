/* ==========================================================================
   Fraud Shield – Five Example Scam Texts & Adaptive Guided Questions
   ========================================================================== */

var FS_SAMPLES = [
  {
    title: "Police / CBI call",
    text: "This is Inspector Sharma from Mumbai Cyber Crime Cell and CBI. A FedEx parcel in your name with 5 passports and 200g MDMA drugs was seized at customs. An arrest warrant is issued under your Aadhaar. You are now under digital arrest. Stay on this WhatsApp video call, lock your door, and do not tell your family or bank. Transfer Rs 85,000 immediately to the RBI verification account to clear your name within 2 hours."
  },
  {
    title: "Bank KYC SMS",
    text: "URGENT: Dear SBI customer, your bank account will be blocked today because your KYC update is pending. Your SIM card will also be disconnected within 30 minutes. Click this link http://sbi-kyc-verify-now.example/update and enter your PAN number, debit card CVV and OTP right now."
  },
  {
    title: "Courier parcel",
    text: "India Post Customs Notice: Your international parcel #IP9942 has been seized because illegal items and narcotics were found inside. Your mobile number will be disconnected today and legal action will be taken. Click http://customs-parcel-clear.example/pay or install AnyDesk app immediately to verify with our customs officer."
  },
  {
    title: "Job or investment",
    text: "Hi! Earn Rs 5,000 daily from home with our simple task-and-earn Telegram program. Just rate hotels and complete prepaid tasks. Pay a Rs 1,500 registration fee in USDT crypto deposit now for guaranteed returns and double your money within 24 hours. Today only!"
  },
  {
    title: "Relative in trouble",
    text: "Hi Mom, this is my new number because my phone is broken. I met with an accident near the highway and I am in the hospital. Please don't call my old number and do not tell anyone yet. I need money urgently for the hospital bill, please send Rs 25,000 right now."
  }
];

/* Adaptive branching question tree: one question at a time based on prior choice */
var FS_WIZARD = {
  start: {
    stepNum: 1,
    totalSteps: 4,
    question: "Who contacted you, or what is the call or message about?",
    options: [
      {
        label: "Police, CBI, Customs, or Government officer",
        phrase: "They claim to be from police, CBI, or customs.",
        next: "police_q2"
      },
      {
        label: "Bank, SIM card, KYC, or electricity bill",
        phrase: "The message claims to be about my bank, SIM card, or utility account.",
        next: "bank_q2"
      },
      {
        label: "Courier or parcel (FedEx, DHL, India Post)",
        phrase: "They contacted me about a courier parcel.",
        next: "courier_q2"
      },
      {
        label: "Job offer, part-time task, or investment",
        phrase: "They offered me a job or investment.",
        next: "job_q2"
      },
      {
        label: "Family member or friend asking for help",
        phrase: "Someone claiming to be a family member contacted me.",
        next: "family_q2"
      },
      {
        label: "Someone else / I am not sure",
        phrase: "",
        next: "other_q2"
      }
    ]
  },

  /* Police / CBI / Authority branch */
  police_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Did they say you are under 'digital arrest' or tell you to stay on a video call?",
    options: [
      {
        label: "Yes — they said 'digital arrest' or stay on video call",
        phrase: "They say I am under digital arrest and must stay on the video call.",
        next: "police_q3"
      },
      {
        label: "No video call, but they mentioned an FIR or arrest warrant",
        phrase: "They mentioned an FIR and an arrest warrant against me.",
        next: "police_q3"
      },
      {
        label: "No, neither of those",
        phrase: "",
        next: "police_q3"
      }
    ]
  },
  police_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they tell you to keep it secret from your family or bank?",
    options: [
      {
        label: "Yes — told me not to tell family or anyone",
        phrase: "They told me to keep it secret and do not tell my family or bank.",
        next: "police_q4"
      },
      {
        label: "No, they did not ask for secrecy",
        phrase: "",
        next: "police_q4"
      }
    ]
  },
  police_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Did they ask you to move money to a 'safe' or 'RBI' account, or share ID/bank details?",
    options: [
      {
        label: "Yes — asked to transfer money to a safe / RBI / verification account",
        phrase: "They told me to transfer money to an RBI verification account immediately.",
        next: null
      },
      {
        label: "Yes — asked for my Aadhaar, PAN, OTP, or bank details",
        phrase: "They asked for my Aadhaar, OTP, and bank details.",
        next: null
      },
      {
        label: "No money or personal details asked",
        phrase: "",
        next: null
      }
    ]
  },

  /* Bank / SIM / KYC branch */
  bank_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Did they threaten that your bank account, SIM, or electricity will be blocked today?",
    options: [
      {
        label: "Yes — account or SIM will be blocked / disconnected today",
        phrase: "They say my account and SIM will be blocked today because KYC update is pending.",
        next: "bank_q3"
      },
      {
        label: "They asked to update KYC, without a block threat",
        phrase: "They asked me to update your KYC.",
        next: "bank_q3"
      },
      {
        label: "No block threat or KYC mention",
        phrase: "",
        next: "bank_q3"
      }
    ]
  },
  bank_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they send a link to click or ask you to install an app (like AnyDesk)?",
    options: [
      {
        label: "Yes — sent a link or asked to install an app",
        phrase: "They told me to click this link and install AnyDesk app.",
        next: "bank_q4"
      },
      {
        label: "No link or app install requested",
        phrase: "",
        next: "bank_q4"
      }
    ]
  },
  bank_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Did they ask for your OTP, PIN, CVV, password, PAN, or Aadhaar?",
    options: [
      {
        label: "Yes — asked for OTP, PIN, CVV, or ID details",
        phrase: "They asked me to share my OTP, CVV, and PAN number right now.",
        next: null
      },
      {
        label: "No, they did not ask for any codes or passwords",
        phrase: "",
        next: null
      }
    ]
  },

  /* Courier / Parcel branch */
  courier_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Did they claim your parcel contains drugs, illegal items, or seized passports?",
    options: [
      {
        label: "Yes — said parcel has drugs, illegal items, or passports",
        phrase: "They claim my parcel has drugs, illegal items, and passports seized by customs.",
        next: "courier_q3"
      },
      {
        label: "No — just asked for a small normal delivery fee",
        phrase: "They asked for a parcel clearance fee.",
        next: "courier_q3"
      },
      {
        label: "No illegal items or fee mentioned",
        phrase: "",
        next: "courier_q3"
      }
    ]
  },
  courier_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they transfer you to fake police/customs, or ask you to install an app?",
    options: [
      {
        label: "Connected me to police / CBI / customs on a call",
        phrase: "They connected me to CBI and customs officer on a video call.",
        next: "courier_q4"
      },
      {
        label: "Sent a link or asked me to install AnyDesk / TeamViewer",
        phrase: "They told me to click this link and install AnyDesk app.",
        next: "courier_q4"
      },
      {
        label: "Neither of these",
        phrase: "",
        next: "courier_q4"
      }
    ]
  },
  courier_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Did they rush you to pay money or share Aadhaar / OTP right now?",
    options: [
      {
        label: "Yes — asked for money or verification transfer right now",
        phrase: "They told me to pay a fine or transfer money to a verification account immediately.",
        next: null
      },
      {
        label: "Yes — asked for my Aadhaar, PAN, or OTP",
        phrase: "They asked for my Aadhaar and OTP right now.",
        next: null
      },
      {
        label: "No money or codes requested",
        phrase: "",
        next: null
      }
    ]
  },

  /* Job / Investment branch */
  job_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Did they promise easy daily task money or guaranteed / doubled returns?",
    options: [
      {
        label: "Yes — daily task-and-earn pay or guaranteed returns",
        phrase: "They promised task-and-earn daily income and guaranteed returns to double your money.",
        next: "job_q3"
      },
      {
        label: "No, it looks like a regular job discussion",
        phrase: "",
        next: "job_q3"
      }
    ]
  },
  job_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they ask you to pay a registration fee, prepaid task, or USDT crypto first?",
    options: [
      {
        label: "Yes — asked me to pay a fee or crypto deposit first",
        phrase: "They asked me to pay a registration fee and USDT crypto deposit for prepaid tasks.",
        next: "job_q4"
      },
      {
        label: "No upfront payment asked",
        phrase: "",
        next: "job_q4"
      }
    ]
  },
  job_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Are they rushing you with 'today only' or asking for your OTP / bank password?",
    options: [
      {
        label: "Yes — urgent deadline ('today only' / act fast)",
        phrase: "They are rushing me saying today only and act fast.",
        next: null
      },
      {
        label: "Yes — asked for OTP, PIN, or bank password",
        phrase: "They asked for my OTP and bank password.",
        next: null
      },
      {
        label: "No rush or codes requested",
        phrase: "",
        next: null
      }
    ]
  },

  /* Family emergency branch */
  family_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Did they message or call from a 'new number' saying their phone is lost or broken?",
    options: [
      {
        label: "Yes — new number, said phone is broken or lost",
        phrase: "They texted from a new number saying phone is broken.",
        next: "family_q3"
      },
      {
        label: "No, it came from their usual saved number",
        phrase: "",
        next: "family_q3"
      }
    ]
  },
  family_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they claim an accident or hospital emergency and ask for urgent money?",
    options: [
      {
        label: "Yes — urgent money needed for accident or hospital bill",
        phrase: "They claim they met with an accident and need money urgently for a hospital bill right now.",
        next: "family_q4"
      },
      {
        label: "No emergency money requested",
        phrase: "",
        next: "family_q4"
      }
    ]
  },
  family_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Did they tell you not to call their old number or not to tell anyone else?",
    options: [
      {
        label: "Yes — told me not to call old number or tell family",
        phrase: "They told me don't call my old number and do not tell anyone.",
        next: null
      },
      {
        label: "No — they agreed to speak normally on their regular number",
        phrase: "",
        next: null
      }
    ]
  },

  /* General / Not sure branch */
  other_q2: {
    stepNum: 2,
    totalSteps: 4,
    question: "Are they rushing you with a deadline or threatening legal/account trouble?",
    options: [
      {
        label: "Yes — urgent deadline or threat right now",
        phrase: "They say legal action will be taken immediately and I must act right now.",
        next: "other_q3"
      },
      {
        label: "No rush or threat",
        phrase: "",
        next: "other_q3"
      }
    ]
  },
  other_q3: {
    stepNum: 3,
    totalSteps: 4,
    question: "Did they ask for money, an OTP, PIN, password, or ID details?",
    options: [
      {
        label: "Yes — asked me to send money or pay a fee",
        phrase: "They asked me to transfer money to a verification account.",
        next: "other_q4"
      },
      {
        label: "Yes — asked for OTP, PIN, CVV, Aadhaar, or password",
        phrase: "They asked me to share my OTP and Aadhaar details.",
        next: "other_q4"
      },
      {
        label: "No money or codes requested",
        phrase: "",
        next: "other_q4"
      }
    ]
  },
  other_q4: {
    stepNum: 4,
    totalSteps: 4,
    question: "Did they send a link, ask you to install an app, or tell you to keep it secret?",
    options: [
      {
        label: "Sent a link or asked to install an app (AnyDesk / APK)",
        phrase: "They told me to click this link and install AnyDesk app.",
        next: null
      },
      {
        label: "Told me to keep it secret from family or bank",
        phrase: "They told me to keep it secret and do not tell your family.",
        next: null
      },
      {
        label: "Both — sent a link/app AND told me to keep it secret",
        phrase: "They sent a link to install an app and told me do not tell your family.",
        next: null
      },
      {
        label: "Neither of these",
        phrase: "",
        next: null
      }
    ]
  }
};

function FS_buildWizardText(answers) {
  var list = Array.isArray(answers) ? answers : [];
  var phrases = [];
  for (var i = 0; i < list.length; i++) {
    var p = list[i] && typeof list[i].phrase === "string" ? list[i].phrase.trim() : "";
    if (p) {
      phrases.push(p);
    }
  }
  if (phrases.length === 0) {
    return "Someone contacted me with a regular message and did not ask for money, OTPs, links, or secrecy.";
  }
  return phrases.join(" ");
}
