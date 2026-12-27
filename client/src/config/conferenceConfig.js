export const conferenceConfig = {
  acronym: 'ICACET 2027',
  edition: '11th International Conference',
  fullTitle:
    '11th International Conference on Advanced Computing and Emerging Technologies',
  tagline:
    'Bridging Intelligent Systems, Sustainable Computing, and Next-Generation Digital Infrastructure',
  datesLabel: 'February 25, 2027',
  modeLabel: 'Hybrid Mode (In-Person & Virtual)',
  venue: {
    department: 'Department of Computer Science',
    college: 'Santhigiri College of Computer Sciences',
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
      title: 'Artificial Intelligence, Data Science & Analytics',
      subtopics: [
        'Artificial Intelligence and Machine Learning',
        'Data Science and Analytics',
        'Data Science and Big Data Analytics',
        'Data Mining',
      ],
    },
    {
      id: 'track-2',
      code: 'Track 02',
      title: 'Cloud, Edge, IoT & Smart Technologies',
      subtopics: [
        'Cloud Computing',
        'Edge Computing and IoT',
        'Smart Technologies and Digital Transformation',
        'Robotics and Autonomous Systems',
      ],
    },
    {
      id: 'track-3',
      code: 'Track 03',
      title: 'Cybersecurity, Networks & Quantum Computing',
      subtopics: [
        'Cybersecurity and Privacy',
        'Network Security and Cryptography',
        'Quantum Computing and Information',
        'Applied Mathematics and Computer Science',
      ],
    },
    {
      id: 'track-4',
      code: 'Track 04',
      title: 'Software Engineering, HCI & Emerging Media',
      subtopics: [
        'Software Engineering',
        'Human Computer Interaction',
        'Augmented Reality (AR) and Virtual Reality (VR)',
        'Multimedia and Interactive Technologies',
      ],
    },
  ],
  submissionGuidelines: [
    'The papers submitted to the conference should be original and not to be submitted to any other journal / conferences.',
    'Manuscripts must be prepared in PDF format, following the prescribed IEEE paper format and can submit through our website.',
    'All submissions will undergo plagiarism screening. Papers that fail to meet the required originality standards will be rejected.',
    'Notification of acceptance will be through email.',
    'All good quality and accepted papers will be published in the proceedings of the conference.',
    'Selected high-quality papers will be published in Scopus indexed journals (Publication charges extra if any).',
    'Registration will be confirmed only upon successful payment of the prescribed registration fee.',
    'At least one author must attend the conference and present the paper for it to be included in the conference proceedings.',
  ],
  importantDates: [
    {
      milestone: 'Call for Papers / Paper Submission Opens',
      date: '10th January 2027',
      note: 'Portal opens for original research submissions via Author Portal',
    },
    {
      milestone: 'Full Paper Submission Deadline',
      date: '25th January 2027',
      note: 'IEEE paper format in PDF; all submissions undergo plagiarism screening',
    },
    {
      milestone: 'Notification of Acceptance',
      date: '5th February 2027',
      note: 'Acceptance notifications dispatched via official conference email',
    },
    {
      milestone: 'Camera-Ready Submission Deadline',
      date: '12th February 2027',
      note: 'Final manuscript incorporating reviewer feedback',
    },
    {
      milestone: 'Registration Closes',
      date: '18th February 2027',
      note: 'Confirmed upon successful payment of the prescribed registration fee',
    },
    {
      milestone: 'Conference Date',
      date: '25th February 2027',
      note: 'Santhigiri College of Computer Sciences, Vazhithala, Thodupuzha',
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
    upiId: 'santhigiri.icacet@sbi',
    accountName: 'Principal, Santhigiri College of Computer Sciences (ICACET 2027)',
    bankName: 'State Bank of India (SBI), Vazhithala Branch',
    accountNumber: '67340912845',
    ifsc: 'SBIN0070412',
    qrImagePath: '/upi-qr.svg',
  },
};
