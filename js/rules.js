/* ==========================================================================
   Fraud Shield – Scam Signal Rules (global FS_RULES)
   Each rule: { label, weight, why, regex }
   ========================================================================== */

var FS_RULES = [
  {
    label: "Pretends to be police or a government agency",
    weight: 30,
    why: "Scammers often pretend to be CBI, ED, Customs, TRAI, Cyber Cell, or police officers and mention a fake FIR or arrest warrant to frighten you into obeying.",
    regex: /\b(?:police|cbi|central\s+bureau|enforcement\s+directorate|\bed\s+(?:officer|case|notice|summons)|customs\s+(?:officer|department|notice|seized)|trai\b|telecom\s+regulatory|cyber\s*(?:cell|crime)|ncb\b|narcotics\s+bureau|arrest\s+warrant|non[-\s]?bailable|\bfir\b|court\s+summons|rbi\s+officer)\b/gi
  },
  {
    label: "Claims 'digital arrest' or orders you to stay on video",
    weight: 45,
    why: "\"Digital arrest\" does not exist in Indian law. Real police, courts, or CBI officers never arrest or question anyone over a WhatsApp, Skype, or video call.",
    regex: /\b(?:digital\s+arrest|virtual\s+arrest|digital\s+custody|stay\s+on\s+(?:this\s+|the\s+)?(?:video|skype|whatsapp|audio)?\s*call|do\s+not\s+(?:hang\s+up|disconnect|end\s+the\s+call|leave\s+the\s+(?:call|camera))|keep\s+(?:your\s+)?(?:camera|video)\s+on|online\s+interrogation)\b/gi
  },
  {
    label: "Tells you to keep it secret from family or your bank",
    weight: 30,
    why: "Scammers isolate you so nobody nearby can warn you. Real officials never ask you to hide a call from your family or lie to bank staff.",
    regex: /\b(?:keep\s+(?:this|it)\s+(?:a\s+)?secret|do\s+not\s+tell\s+(?:anyone|your\s+family|family|parents|wife|husband|children|friends|the\s+bank|bank\s+staff)|don['’]?t\s+tell\s+(?:anyone|your\s+family|family|the\s+bank)|lock\s+(?:your|the)\s+door|confidential\s+(?:case|investigation)|national\s+security\s+matter|speak\s+to\s+no\s+one)\b/gi
  },
  {
    label: "Creates panic or an urgent deadline",
    weight: 20,
    why: "Urgent countdowns and threats are used to make you panic and act before you have time to think or check.",
    regex: /\b(?:within\s+\d+\s*(?:min(?:ute)?s?|hours?|hrs?)|right\s+now|immediately|urgent(?:ly)?|last\s+chance|final\s+(?:warning|notice)|today\s+only|act\s+fast|before\s+midnight|expires?\s+(?:today|soon|in)|legal\s+action\s+(?:will\s+be\s+taken|against\s+you)|in\s+the\s+next\s+\d+\s*(?:min(?:ute)?s?|hours?))\b/gi
  },
  {
    label: "Asks you to move money to a 'safe' or verification account",
    weight: 45,
    why: "Government agencies, RBI, and courts NEVER ask you to transfer money into a 'safe', 'verification', or 'escrow' account, or pay a fine over UPI to clear your name.",
    regex: /\b(?:(?:transfer|send|move|deposit|wire)\s+(?:your\s+)?(?:money|funds|amount|balance|savings)\s+(?:to|into)\s+(?:a\s+|an\s+|the\s+)?(?:safe|safety|rbi|reserve\s+bank|government|escrow|verification|security|audit|court)\s+account|(?:safe|rbi|verification|escrow|government)\s+account|pay\s+(?:a\s+|the\s+)?(?:fine|penalty|bail|settlement|clearance\s+fee|customs\s+duty)|refundable\s+(?:security\s+)?deposit)\b/gi
  },
  {
    label: "Asks for OTP, PIN, CVV, card details, Aadhaar, PAN, or password",
    weight: 40,
    why: "Anyone asking for your OTP, PIN, CVV, password, or full card/ID numbers can steal money from your bank account or misuse your identity.",
    regex: /\b(?:otp|one[-\s]?time\s+password|atm\s+pin|upi\s+pin|mpin|cvv|card\s+number|debit\s+card|credit\s+card|expiry\s+date|aadhaar|aadhar|pan\s+card|pan\s+number|netbanking\s+password|bank\s+password|share\s+(?:the\s+|your\s+)?(?:otp|pin|code|password))\b/gi
  },
  {
    label: "Pushes a link or asks you to install an app",
    weight: 30,
    why: "Unknown links, .apk files, and screen-sharing apps like AnyDesk or TeamViewer let scammers see your phone screen and steal banking codes.",
    regex: /(?:https?:\/\/\S+|bit\.ly\/\S+|tinyurl\.com\/\S+|\S+\.apk\b|\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen[-\s]?share|install\s+(?:this\s+|the\s+)?app|download\s+(?:this\s+|the\s+)?(?:app|file|apk)|click\s+(?:this\s+|the\s+|here\s+)?link|open\s+(?:this\s+|the\s+)?link)\b)/gi
  },
  {
    label: "Fake KYC update or account / SIM block threat",
    weight: 30,
    why: "Scammers send fake messages saying your bank account, SIM card, or electricity will be blocked today unless you update KYC through their link.",
    regex: /\b(?:kyc\s*(?:update|pending|expired|suspend(?:ed)?|verify|verification|incomplete)|update\s+(?:your\s+)?kyc|re[-\s]?kyc|sim\s+(?:card\s+)?(?:will\s+be\s+|is\s+)?(?:blocked|deactivated|disconnected|suspended)|mobile\s+number\s+(?:will\s+be\s+|is\s+being\s+)?(?:blocked|disconnected|suspended)|account\s+(?:will\s+be\s+|has\s+been\s+)?(?:blocked|suspended|frozen|closed|deactivated)|electricity\s+(?:will\s+be\s+)?disconnected)\b/gi
  },
  {
    label: "Claims a parcel or courier has drugs, illegal items, or a seized passport",
    weight: 25,
    why: "A very common scam starts with a fake FedEx, DHL, or India Post call claiming a parcel in your name contains drugs, illegal items, or fake passports.",
    regex: /\b(?:(?:parcel|package|courier|fedex|dhl|bluedart|india\s+post)[^.!?\n]{0,120}(?:drugs|narcotics|mdma|cocaine|heroin|contraband|illegal\s+items|passport|sim\s+cards?|seized|held\s+by\s+customs|intercepted)|(?:drugs|narcotics|mdma|illegal\s+items|fake\s+passports?)[^.!?\n]{0,120}(?:parcel|package|courier))\b/gi
  },
  {
    label: "Pay-first job or guaranteed-return investment offer",
    weight: 35,
    why: "Real employers do not ask you to pay a registration or task fee first, and no safe investment can guarantee fast or doubled returns.",
    regex: /\b(?:registration\s+fee|joining\s+fee|processing\s+fee|prepaid\s+task|task[-\s]?and[-\s]?earn|guaranteed\s+returns?|double\s+your\s+money|\d+%\s+(?:daily|weekly|guaranteed)\s+(?:return|profit)|(?:crypto|usdt)\s+(?:investment|deposit|profit|fee)|earn\s+(?:rs\.?|₹)\s*\d+[^.!?\n]{0,60}(?:daily|per\s+day|from\s+home)|telegram\s+(?:task|earning|investment))\b/gi
  },
  {
    label: "Family emergency asking for money from a new number",
    weight: 35,
    why: "Scammers clone voices or message from a 'new number' pretending to be your child or relative in an accident or hospital, rushing you to send money before checking.",
    regex: /\b(?:new\s+number|lost\s+my\s+phone|phone\s+(?:is\s+)?(?:broken|stolen|damaged)|don['’]?t\s+call\s+(?:my\s+)?old\s+number|met\s+with\s+an\s+accident|hospital\s+bill|(?:need|send)\s+(?:money|cash|rs\.?|₹)[^.!?\n]{0,60}(?:urgently|accident|hospital|immediately|right\s+now)|(?:mom|mum|dad|papa|mummy|beta)\b[^.!?\n]{0,80}(?:new\s+number|accident|hospital|send\s+money|send\s+rs\.?|send\s+₹))\b/gi
  }
];
