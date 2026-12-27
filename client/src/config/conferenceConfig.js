export const conferenceConfig = {
  acronym: 'ICACET 2027',
  edition: '11th International Conference',
  fullTitle:
    '11th International Conference on Advanced Computing and Emerging Technologies',
  tagline:
    'Bridging Intelligent Systems, Sustainable Computing, and Next-Generation Digital Infrastructure',
  datesLabel: 'March 18 – 19, 2027',
  modeLabel: 'Hybrid Mode (In-Person & Virtual)',
  venue: {
    department: 'Department of Computer Science',
    college: 'Shanthigiri College (Santhigiri College of Computer Sciences)',
    addressLine1: 'Vazhithala P.O., Thodupuzha',
    addressLine2: 'Idukki Dt., Kerala — 685583, India',
    affiliation: 'Affiliated to Mahatma Gandhi University, Kottayam & Approved by AICTE',
    email: 'office@santhigiricollege.ac.in',
    conferenceEmail: 'icacet2027@santhigiricollege.ac.in',
    phone: '04862 273006',
  },
  tracks: [
    {
      id: 'track-1',
      code: 'Track 01',
      title: 'Artificial Intelligence, Machine Learning & Data Science',
      subtopics: [
        'Generative AI & Large Language Models',
        'Explainable AI (XAI) & Ethical Computing',
        'Computer Vision & Medical Image Analytics',
        'Predictive Modeling & Big Data Pipelines',
      ],
    },
    {
      id: 'track-2',
      code: 'Track 02',
      title: 'Cloud, Edge Computing & IoT Architectures',
      subtopics: [
        'Serverless & Multi-Access Edge Computing',
        'Smart Agriculture & Industrial IoT',
        'Green Computing & Energy-Efficient Data Centers',
        '5G/6G Vehicular & Sensor Networks',
      ],
    },
    {
      id: 'track-3',
      code: 'Track 03',
      title: 'Cybersecurity, Blockchain & Distributed Networks',
      subtopics: [
        'Post-Quantum Cryptography & Zero-Trust Systems',
        'Smart Contracts & Decentralized Identity',
        'AI-Driven Intrusion Detection & Threat Intel',
        'Privacy-Preserving Federated Protocols',
      ],
    },
    {
      id: 'track-4',
      code: 'Track 04',
      title: 'Software Engineering, HCI & Emerging Digital Systems',
      subtopics: [
        'DevSecOps & Automated Software Verification',
        'Human-Computer Interaction & Accessibility',
        'AR/VR/XR in Education & Healthcare',
        'Quantum Algorithms & High-Performance Computing',
      ],
    },
  ],
  importantDates: [
    {
      milestone: 'Abstract Submission Opens',
      date: 'November 15, 2026',
      note: 'Submit structured abstract (PDF/DOCX, max 10 MB) via Author Portal',
    },
    {
      milestone: 'Abstract Submission Deadline',
      date: 'January 25, 2027',
      note: 'Review turnaround within 3–5 business days',
    },
    {
      milestone: 'Notification of Abstract Acceptance',
      date: 'January 30, 2027',
      note: 'Unlocks Full Paper upload in Author Dashboard',
    },
    {
      milestone: 'Full Paper Submission Deadline',
      date: 'February 20, 2027',
      note: 'IEEE two-column format; plagiarism screening conducted',
    },
    {
      milestone: 'Camera-Ready Paper & Fee Payment',
      date: 'March 05, 2027',
      note: 'Final manuscript after incorporating reviewer corrections',
    },
    {
      milestone: 'Conference Dates',
      date: 'March 18 – 19, 2027',
      note: 'Shanthigiri College, Vazhithala, Thodupuzha',
    },
  ],
  fees: [
    {
      category: 'UG',
      label: 'Undergraduate Students (UG)',
      feeInr: 500,
      includes: 'E-Proceedings, Presentation Certificate & Conference Kit',
    },
    {
      category: 'PG',
      label: 'Postgraduate Students (PG)',
      feeInr: 750,
      includes: 'E-Proceedings, Presentation Certificate & Conference Kit',
    },
    {
      category: 'Research Scholar',
      label: 'Research Scholars (Ph.D. / M.Phil.)',
      feeInr: 1200,
      includes: 'Peer-Reviewed Proceedings, Indexing Support & Certificate',
    },
    {
      category: 'Faculty',
      label: 'Academic Faculty',
      feeInr: 1500,
      includes: 'Peer-Reviewed Proceedings, Indexing Support & Certificate',
    },
    {
      category: 'Industry',
      label: 'Industry Delegates',
      feeInr: 2000,
      includes: 'Full Conference Access, Proceedings & Networking Session',
    },
  ],
  payment: {
    upiId: 'shanthigiri.icacet@sbi',
    accountName: 'Principal, Shanthigiri College (ICACET 2027)',
    bankName: 'State Bank of India (SBI), Vazhithala Branch',
    accountNumber: '67340912845',
    ifsc: 'SBIN0070412',
    qrImagePath: '/upi-qr.svg',
  },
};
