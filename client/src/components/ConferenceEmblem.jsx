export default function ConferenceEmblem({ className = 'w-14 h-14' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="ICACET 2027 Conference Crest"
    >
      {/* Outer Academic Shield */}
      <path
        d="M60 8L18 24V56C18 84.5 36.2 106.2 60 113C83.8 106.2 102 84.5 102 56V24L60 8Z"
        fill="#0B1F3A"
        stroke="#C89B3C"
        strokeWidth="4"
      />
      <path
        d="M60 15L25 28.5V56C25 80 40.3 98.5 60 104.5C79.7 98.5 95 80 95 56V28.5L60 15Z"
        fill="#133057"
        stroke="#DFB65B"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      {/* Computing Network Connections */}
      <line x1="60" y1="36" x2="39" y2="54" stroke="#DFB65B" strokeWidth="2.2" />
      <line x1="60" y1="36" x2="81" y2="54" stroke="#DFB65B" strokeWidth="2.2" />
      <line x1="39" y1="54" x2="60" y2="76" stroke="#DFB65B" strokeWidth="2.2" />
      <line x1="81" y1="54" x2="60" y2="76" stroke="#DFB65B" strokeWidth="2.2" />
      <line x1="39" y1="54" x2="81" y2="54" stroke="#C89B3C" strokeWidth="1.6" strokeDasharray="3 3" />
      {/* Network Nodes */}
      <circle cx="60" cy="36" r="5.5" fill="#DFB65B" stroke="#0B1F3A" strokeWidth="2" />
      <circle cx="39" cy="54" r="5" fill="#FFFFFF" stroke="#C89B3C" strokeWidth="2" />
      <circle cx="81" cy="54" r="5" fill="#FFFFFF" stroke="#C89B3C" strokeWidth="2" />
      <circle cx="60" cy="76" r="6" fill="#C89B3C" stroke="#FFFFFF" strokeWidth="1.8" />
      {/* Year Ribbon */}
      <rect x="34" y="84" width="52" height="14" rx="4" fill="#C89B3C" />
      <text
        x="60"
        y="94"
        textAnchor="middle"
        fill="#0B1F3A"
        fontSize="9"
        fontWeight="800"
        fontFamily="Inter, sans-serif"
        letterSpacing="0.8"
      >
        2027
      </text>
    </svg>
  );
}
