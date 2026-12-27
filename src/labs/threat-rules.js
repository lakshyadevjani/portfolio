// Explicit indicators in authorized log text; not packet analysis or proof of compromise.
export const WINDOW_MS = 5 * 60 * 1000;
export const AUTH_THRESHOLD = 5;
const base = (type, severity, ruleId, title, reason, technique = null) =>
  ({type, severity, ruleId, title, reason, technique});
const rules = [
  { ...base('Malware','high','ransomware-encryption','Reported ransomware encryption attempt','The log explicitly reports a ransomware encryption attempt or block.','T1486'),
    test: /\bransomware\b.{0,60}\bencrypt(?:ion|ing)?\b.{0,40}\b(?:attempt|blocked|detected)\b/i },
  { ...base('Malware','high','malware-detection','Reported malware detection','The log reports a malware or trojan detection, block or quarantine.'),
    test: /\b(?:malware|trojan(?:\.[\w.]+)?|ransomware|virus)\b.{0,65}\b(?:detected|blocked|quarantined|event|attempt)\b|\b(?:detected|blocked|quarantined)\b.{0,45}\b(?:malware|trojan|ransomware|virus)\b/i },
  { ...base('Intrusion','high','brute-force-reported','Reported brute-force attempt','The log explicitly labels a brute-force attack or attempt; verify the source event.','T1110'),
    test: /\bbrute[- ]?force\b.{0,50}\b(?:attack|attempt|detected|blocked)\b/i },
  { ...base('Intrusion','low','auth-failure','Authentication failure','A failed authentication is present. Individual failures can be legitimate; check repetition.'),
    test: /\bfailed (?:password|publickey|(?:ssh )?login(?:s)?|authentication)\b|\bauthentication failure\b|\binvalid user\b|\blogin failed\b/i },
  { ...base('PolicyViolation','medium','suspicious-dns','Reported suspicious DNS activity','The DNS log includes an explicit suspicious, malicious or blocked indicator; DNS alone is not suspicious.'),
    test: /\b(?:suspicious|malicious|blocked)\s+dns\b|\bdns\b.{0,60}\b(?:blocked|suspicious|malicious)\b/i },
  { ...base('PolicyViolation','medium','phishing-report','Reported phishing indicator','The log reports a phishing detection or block; inspect the actual message before confirming.','T1566'),
    test: /\bphishing\b.{0,45}\b(?:detected|blocked|attempt|reported)\b|\b(?:detected|blocked|reported)\b.{0,45}\bphishing\b/i },
  { ...base('Exploit','high','exploit-attempt','Reported exploit attempt','The log explicitly reports attempted exploitation. A CVE reference alone does not establish an attack.'),
    test: /\bexploit(?:ation)?\b.{0,55}\b(?:attempt|detected|blocked)\b|\b(?:detected|blocked)\b.{0,40}\bexploit(?:ation)?\b/i }
];
const explicitBenign = /\b(?:no (?:malware|trojan|ransomware|virus|exploit|phishing|brute[- ]?force) (?:was )?(?:detected|found)|not (?:malicious|suspicious)|false alarm|simulation passed without detection)\b/i;
export function classifyLog(logData = '') {
  const raw = typeof logData === 'string' ? logData : '';
  if (!explicitBenign.test(raw)) {
    for (const rule of rules) {
      const matched = raw.match(rule.test);
      if (matched) {
        const {test: _test, ...record} = rule;
        return {...record, evidence:matched[0].slice(0,180)};
      }
    }
  }
  return {...base('Other','info','unclassified','No rule matched','No explicit rule indicator was found. This is not a guarantee that the event is safe.'),evidence:''};
}
export const detectAlertType = logData => classifyLog(logData).type;
export function correlate(classification, count) {
  if (classification.ruleId !== 'auth-failure' || count < AUTH_THRESHOLD) return classification;
  return {...classification, severity:'high', title:'Repeated authentication failures',
    reason:`${count} failed authentication events from the same normalized source within the preceding five minutes, including this event. Investigate the related records.`,
    technique:'T1110', correlation:{count, windowSeconds:WINDOW_MS/1000}};
}
