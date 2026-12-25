export const education = [
  {
    degree: 'Bachelor of Technology in Computer Science Engineering',
    school: 'NIIT University, Neemrana, IN',
    year: 'Expected Graduation: August 2027',
    link: 'https://www.niituniversity.in/',
  },
  {
    degree: 'Higher Secondary Education',
    school: 'St. Anselm Sr. Sec. School, Ajmer, IN',
    year: 'Graduated 2022',
    link: 'https://www.stanselmsajmer.com',
  },
];

export const securityPractice = [
  {
    title: 'Bugcrowd',
    subtitle: 'Independent Vulnerability Research & Bug Bounty',
    dateRange: 'Ongoing',
    link: 'https://bugcrowd.com/',
    summary:
      'Reported web application security findings with clear reproduction steps and practical impact notes.',
    points: [
      'Information disclosure: exposed system files, error messages revealing database paths, and publicly accessible source or configuration files.',
      'Missing security headers (CSP, HSTS, X-Frame-Options) documented with demonstrated practical risk.',
      'Insecure Direct Object Reference (IDOR): manipulating object identifiers in URLs and requests to access or modify unauthorized records.',
      'Low-impact stored and reflected Cross-Site Scripting (XSS) with clean proof-of-execution reports.',
    ],
  },
  {
    title: 'TryHackMe & Hack The Box',
    subtitle: 'Offensive Security Labs & CTF Challenges',
    dateRange: 'Ongoing',
    link: 'https://tryhackme.com/',
    summary:
      'Consistent hands-on practice across web application testing, network reconnaissance, and OWASP Top 10 exploitation.',
    points: [
      'Used Burp Suite to intercept, analyze, and manipulate HTTP requests for authentication and logic flaws.',
      'Performed port scanning, service enumeration, and attack-surface mapping with Nmap and Wireshark.',
      'Exploited and documented common OWASP Top 10 vulnerabilities (XSS, HTML injection, SSRF, Broken Access Control, prompt injection) inside controlled lab environments.',
    ],
  },
];

export const skillCategories = [
  { name: 'Cybersecurity', color: '#c3423f' },
  { name: 'AI & Automation', color: '#515dd4' },
  { name: 'Languages & Backend', color: '#6968b3' },
  { name: 'Cloud & DevOps', color: '#2e59ba' },
  { name: 'Networking & Testing', color: '#40494e' },
];

export const skills = [
  // Cybersecurity
  { title: 'OWASP Top 10', competency: 4, category: ['Cybersecurity'] },
  { title: 'Burp Suite', competency: 4, category: ['Cybersecurity'] },
  { title: 'Nmap', competency: 4, category: ['Cybersecurity', 'Networking & Testing'] },
  { title: 'Wireshark', competency: 4, category: ['Cybersecurity', 'Networking & Testing'] },
  { title: 'Scapy (Packet Analysis)', competency: 3, category: ['Cybersecurity', 'Networking & Testing'] },
  { title: 'Nuclei', competency: 3, category: ['Cybersecurity'] },
  { title: 'Nessus', competency: 3, category: ['Cybersecurity'] },
  { title: 'Metasploit', competency: 3, category: ['Cybersecurity'] },
  { title: 'Hydra & John the Ripper', competency: 3, category: ['Cybersecurity'] },
  { title: 'testssl.sh / shcheck', competency: 4, category: ['Cybersecurity'] },
  { title: 'RSA-OAEP / Web Crypto API', competency: 4, category: ['Cybersecurity'] },
  { title: 'CVSS & Security Reporting', competency: 4, category: ['Cybersecurity'] },
  { title: 'OWASP LLM / Prompt Injection', competency: 3, category: ['Cybersecurity', 'AI & Automation'] },
  { title: 'SIEM Log & Alert Triage', competency: 4, category: ['Cybersecurity'] },

  // AI & Automation
  { title: 'Google Generative AI API', competency: 4, category: ['AI & Automation'] },
  { title: 'Groq & Local Ollama LLMs', competency: 4, category: ['AI & Automation'] },
  { title: 'n8n Workflow Automation', competency: 4, category: ['AI & Automation'] },
  { title: 'Whisper.cpp & Piper Voice', competency: 3, category: ['AI & Automation'] },

  // Languages & Backend
  { title: 'Python', competency: 4, category: ['Languages & Backend'] },
  { title: 'JavaScript (Node.js)', competency: 4, category: ['Languages & Backend'] },
  { title: 'Express.js & REST APIs', competency: 4, category: ['Languages & Backend'] },
  { title: 'Flask', competency: 4, category: ['Languages & Backend'] },
  { title: 'React (Vite)', competency: 4, category: ['Languages & Backend'] },
  { title: 'SQL & SQLite / SQLCipher', competency: 4, category: ['Languages & Backend'] },
  { title: 'MongoDB & Mongoose', competency: 3, category: ['Languages & Backend'] },
  { title: 'Bash Scripting', competency: 3, category: ['Languages & Backend', 'Networking & Testing'] },
  { title: 'Socket.IO & Chart.js', competency: 4, category: ['Languages & Backend'] },

  // Cloud & DevOps
  { title: 'Docker & Docker Compose', competency: 4, category: ['Cloud & DevOps'] },
  { title: 'Git & GitHub', competency: 4, category: ['Cloud & DevOps'] },
  { title: 'Azure Cloud (CI/CD)', competency: 3, category: ['Cloud & DevOps'] },
  { title: 'Jenkins Pipelines', competency: 3, category: ['Cloud & DevOps'] },
  { title: 'Kubernetes (Basics)', competency: 3, category: ['Cloud & DevOps'] },
  { title: 'AWS & GCP Fundamentals', competency: 3, category: ['Cloud & DevOps'] },
  { title: 'Terraform (Self-Study)', competency: 2, category: ['Cloud & DevOps'] },
  { title: 'Netlify & Power BI', competency: 3, category: ['Cloud & DevOps'] },

  // Networking & Testing
  { title: 'TCP/IP, UDP, HTTP/HTTPS', competency: 4, category: ['Networking & Testing'] },
  { title: 'FTP & SMTP', competency: 3, category: ['Networking & Testing'] },
  { title: 'Linux & Windows', competency: 4, category: ['Networking & Testing'] },
  { title: 'Postman & Functional Testing', competency: 4, category: ['Networking & Testing'] },
];

export const certifications = [
  { code: 'CISCO', name: 'Ethical Hacker' },
  { code: 'CISCO', name: 'Junior Cybersecurity Analyst' },
  { code: 'CISCO', name: 'Introduction to Cybersecurity' },
  { code: 'CISCO', name: 'Networking Basics' },
  { code: 'LABS', name: 'TryHackMe Offensive & Defensive Security Paths' },
  { code: 'LABS', name: 'Hack The Box CTF & Web Exploitation' },
  { code: 'FOCUS', name: 'OWASP Top 10 & LLM Application Security' },
  { code: 'COMMUNITY', name: 'Inter-College Poetry Open Mic Performer' },
  { code: 'LEADERSHIP', name: 'Poetry Club Organising Committee Member' },
];
