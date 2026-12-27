import React from 'react';

const ConferenceSealSVG = React.forwardRef(function ConferenceSealSVG({ className = '' }, ref) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 1000 1000"
      style={{ opacity: 0, visibility: 'hidden' }}
      className={`pointer-events-none select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="11th ICACET 2027 Official Conference Seal"
    >
      <defs>
        {/* Metallic Gold Gradient */}
        <linearGradient id="icacetGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Hero Glint Sheen Gradient */}
        <linearGradient id="heroGlintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="42%" stopColor="#E0F7FF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="58%" stopColor="#00E5FF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Circular Arc Paths centered inside the white ring (r=316) */}
        <path id="topArcPath" d="M 184,500 A 316,316 0 1,1 816,500" />
        <path id="bottomArcPath" d="M 184,500 A 316,316 0 0,0 816,500" />

        {/* Clip path for inner globe cutout */}
        <clipPath id="globeInnerClip">
          <circle cx="500" cy="500" r="258" />
        </clipPath>

        {/* Clip path for full circular seal */}
        <clipPath id="fullSealClip">
          <circle cx="500" cy="500" r="466" />
        </clipPath>

        {/* Clip paths for curved arc text reveal */}
        <clipPath id="topTextClip">
          <rect id="top-text-clip-rect" x="500" y="80" width="0" height="400" />
        </clipPath>
        <clipPath id="bottomTextClip">
          <rect id="bottom-text-clip-rect" x="500" y="520" width="0" height="400" />
        </clipPath>
      </defs>

      {/* ==================== OUTERMOST HUD & NAVY FRAME ==================== */}
      <g id="seal-hud-outer" style={{ transformOrigin: '500px 500px' }}>
        {/* Dark Navy Circular Frame */}
        <circle
          cx="500"
          cy="500"
          r="418"
          fill="none"
          stroke="#07152B"
          strokeWidth="92"
        />
        {/* Outer Cyan Tech Ring */}
        <circle
          cx="500"
          cy="500"
          r="458"
          fill="none"
          stroke="#00E5FF"
          strokeWidth="3.5"
          strokeOpacity="0.9"
        />
        <circle
          cx="500"
          cy="500"
          r="446"
          fill="none"
          stroke="#0891B2"
          strokeWidth="2"
          strokeDasharray="95 28 18 28"
        />
      </g>

      <g id="seal-hud-inner" style={{ transformOrigin: '500px 500px' }}>
        <circle
          cx="500"
          cy="500"
          r="432"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2.5"
          strokeDasharray="130 35 12 35"
          strokeOpacity="0.85"
        />
        <circle
          cx="500"
          cy="500"
          r="374"
          fill="none"
          stroke="#00E5FF"
          strokeWidth="2.5"
          strokeOpacity="0.85"
        />
        {/* Cardinal Tech Notches */}
        <path
          d="M 472,62 L 528,62 L 516,74 L 484,74 Z"
          fill="#00E5FF"
          fillOpacity="0.85"
        />
        <path
          d="M 472,938 L 528,938 L 516,926 L 484,926 Z"
          fill="#00E5FF"
          fillOpacity="0.85"
        />
        <path
          d="M 62,472 L 62,528 L 74,516 L 74,484 Z"
          fill="#00E5FF"
          fillOpacity="0.85"
        />
        <path
          d="M 938,472 L 938,528 L 926,516 L 926,484 Z"
          fill="#00E5FF"
          fillOpacity="0.85"
        />
      </g>

      {/* 4 Diagonal Corner Tick Clusters (////) at 45, 135, 225, 315 deg */}
      <g id="seal-corner-ticks">
        {[45, 135, 225, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 500 500)`} className="hud-tick-cluster">
            <line x1="482" y1="88" x2="490" y2="104" stroke="#00E5FF" strokeWidth="3" />
            <line x1="494" y1="88" x2="502" y2="104" stroke="#00E5FF" strokeWidth="3" />
            <line x1="506" y1="88" x2="514" y2="104" stroke="#00E5FF" strokeWidth="3" />
            <line x1="518" y1="88" x2="526" y2="104" stroke="#00E5FF" strokeWidth="3" />
          </g>
        ))}
      </g>

      {/* 8 Outer Accent LED Dots */}
      <g id="seal-accent-dots">
        {[32, 38, 142, 148, 212, 218, 322, 328].map((deg) => (
          <circle
            key={deg}
            cx="500"
            cy="55"
            r="4.2"
            fill="#00E5FF"
            transform={`rotate(${deg} 500 500)`}
            className="hud-accent-dot"
          />
        ))}
      </g>

      {/* ==================== OUTER WHITE CIRCULAR RING ==================== */}
      <g id="seal-outer-white-ring" style={{ transformOrigin: '500px 500px' }}>
        <circle
          cx="500"
          cy="500"
          r="316"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="104"
        />
        <circle
          cx="500"
          cy="500"
          r="262"
          fill="none"
          stroke="#0A1E3D"
          strokeWidth="4"
        />
        <circle
          cx="500"
          cy="500"
          r="368"
          fill="none"
          stroke="#0A1E3D"
          strokeWidth="3"
        />
      </g>

      {/* Curved Conference Typography */}
      <g id="seal-curved-text">
        <g clipPath="url(#topTextClip)">
          <text
            fill="#0A1E3D"
            fontSize="30"
            fontWeight="900"
            fontFamily="Inter, Montserrat, Arial, sans-serif"
            letterSpacing="1.6"
            dominantBaseline="central"
          >
            <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">
              ADVANCED COMPUTING &amp; EMERGING TECHNOLOGIES
            </textPath>
          </text>
        </g>

        <g clipPath="url(#bottomTextClip)">
          <text
            fill="#0A1E3D"
            fontSize="32"
            fontWeight="900"
            fontFamily="Inter, Montserrat, Arial, sans-serif"
            letterSpacing="3.6"
            dominantBaseline="central"
          >
            <textPath href="#bottomArcPath" startOffset="50%" textAnchor="middle">
              INTERNATIONAL CONFERENCE
            </textPath>
          </text>
        </g>
      </g>

      {/* Left & Right Diamond-Microchip Dividers (16° below 9 & 3 o'clock midline, tangent-aligned) */}
      <g transform="translate(196, 587) rotate(-16)">
        <g id="seal-divider-left" style={{ transformOrigin: '0px 0px', opacity: 0 }}>
          <line x1="0" y1="-32" x2="0" y2="32" stroke="#22D3EE" strokeWidth="2.6" />
          <line x1="-20" y1="0" x2="20" y2="0" stroke="#22D3EE" strokeWidth="2" />
          <polygon
            points="0,-15 15,0 0,15 -15,0"
            fill="#0A1E3D"
            stroke="#22D3EE"
            strokeWidth="3"
          />
          <circle cx="0" cy="0" r="4.5" fill="#00E5FF" />
          <circle cx="0" cy="-32" r="2.8" fill="#22D3EE" />
          <circle cx="0" cy="32" r="2.8" fill="#22D3EE" />
        </g>
      </g>

      <g transform="translate(804, 587) rotate(16)">
        <g id="seal-divider-right" style={{ transformOrigin: '0px 0px', opacity: 0 }}>
          <line x1="0" y1="-32" x2="0" y2="32" stroke="#22D3EE" strokeWidth="2.6" />
          <line x1="-20" y1="0" x2="20" y2="0" stroke="#22D3EE" strokeWidth="2" />
          <polygon
            points="0,-15 15,0 0,15 -15,0"
            fill="#0A1E3D"
            stroke="#22D3EE"
            strokeWidth="3"
          />
          <circle cx="0" cy="0" r="4.5" fill="#00E5FF" />
          <circle cx="0" cy="-32" r="2.8" fill="#22D3EE" />
          <circle cx="0" cy="32" r="2.8" fill="#22D3EE" />
        </g>
      </g>

      {/* ==================== CENTER GLOBE CUTOUT BAND & BADGES ==================== */}
      <g clipPath="url(#globeInnerClip)">
        {/* Crisp White Horizontal Cutout Band with Notched Cutout for 11TH & 2027 */}
        <g id="seal-white-band" style={{ transformOrigin: '500px 500px', opacity: 0 }}>
          <path
            d="M 230,446 L 410,446 L 428,421 L 572,421 L 590,446 L 770,446 L 770,554 L 672,554 L 656,612 L 344,612 L 328,554 L 230,554 Z"
            fill="#FFFFFF"
          />
        </g>

        {/* 2D Vector ICACET Typography (Cross-fades from 3D Extruded Letters) */}
        <g id="seal-icacet-text" style={{ transformOrigin: '500px 502px', opacity: 0 }}>
          <text
            x="500"
            y="526"
            textAnchor="middle"
            fontSize="94"
            fontWeight="900"
            fontFamily="Inter, Montserrat, Arial, sans-serif"
            letterSpacing="4"
            fill="#0A1E3D"
            stroke="#00E5FF"
            strokeWidth="6"
            paintOrder="stroke fill"
          >
            ICACET
          </text>
        </g>

        {/* 11TH Hexagon Badge + Flanking Gold Chevrons */}
        <g id="seal-gold-chevrons">
          <polyline
            id="chevron-left"
            points="428,434 390,434 374,448"
            fill="none"
            stroke="#F5A623"
            strokeWidth="3.2"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
          <polyline
            id="chevron-right"
            points="572,434 610,434 626,448"
            fill="none"
            stroke="#F5A623"
            strokeWidth="3.2"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        </g>

        <g id="seal-11th-badge" style={{ transformOrigin: '500px 423px', opacity: 0 }}>
          <polygon
            points="446,401 554,401 570,423 554,445 446,445 430,423"
            fill="#0A1E3D"
            stroke="url(#icacetGoldGrad)"
            strokeWidth="3.8"
          />
          <text
            x="496"
            y="433"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="28"
            fontWeight="800"
            fontFamily="Inter, Arial, sans-serif"
          >
            11
            <tspan fontSize="15" dy="-8">
              TH
            </tspan>
          </text>
        </g>

        {/* 2027 Metallic Gold Year + Symmetric 3-Line Cyan Circuit Branches */}
        <g id="seal-2027-circuits">
          {/* Left 3-line PCB traces */}
          <path
            className="circuit-branch"
            d="M 418,566 L 372,566 L 358,554"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <path
            className="circuit-branch"
            d="M 418,576 L 352,576"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <path
            className="circuit-branch"
            d="M 418,586 L 374,586 L 360,598"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <circle className="circuit-node" cx="355" cy="552" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />
          <circle className="circuit-node" cx="347" cy="576" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />
          <circle className="circuit-node" cx="357" cy="600" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />

          {/* Right 3-line PCB traces */}
          <path
            className="circuit-branch"
            d="M 582,566 L 628,566 L 642,554"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <path
            className="circuit-branch"
            d="M 582,576 L 648,576"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <path
            className="circuit-branch"
            d="M 582,586 L 626,586 L 640,598"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2.4"
          />
          <circle className="circuit-node" cx="645" cy="552" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />
          <circle className="circuit-node" cx="653" cy="576" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />
          <circle className="circuit-node" cx="643" cy="600" r="4.5" fill="#07152B" stroke="#00E5FF" strokeWidth="2.2" />
        </g>

        <g id="seal-2027-text" style={{ transformOrigin: '500px 582px' }}>
          <text
            x="500"
            y="598"
            textAnchor="middle"
            fontSize="52"
            fontWeight="900"
            fontFamily="Inter, Montserrat, Arial, sans-serif"
            letterSpacing="3"
            fill="url(#icacetGoldGrad)"
          >
            2027
          </text>
        </g>
      </g>

      {/* ==================== HERO DIAGONAL LIGHT SWEEP ==================== */}
      <g clipPath="url(#fullSealClip)">
        <rect
          id="seal-glint-sweep"
          x="-600"
          y="-200"
          width="360"
          height="1400"
          fill="url(#heroGlintGrad)"
          transform="rotate(-32 500 500)"
        />
      </g>
    </svg>
  );
});

export default ConferenceSealSVG;
