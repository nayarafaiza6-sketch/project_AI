import React, { useId } from 'react';

/**
 * HairAILogo: Exact vector recreation of the HairAI editorial monogram
 * ("H" with J-tail & upper crossbar | "&" "A" with lower crossbar, sliced by "HAIR AI").
 * Uses `currentColor` so it adapts cleanly to Light (#111111) & Dark (#FFFFFF) modes.
 */
export default function HairAILogo({
  variant = 'compact', // 'compact' | 'full'
  className = 'h-9 w-auto text-primary',
}) {
  const uid = useId().replace(/:/g, '');
  const maskId = `hairai-slice-${variant}-${uid}`;
  const showSubtitle = variant === 'full';
  const viewBox = showSubtitle ? '0 0 360 218' : '0 0 360 184';

  return (
    <svg
      viewBox={viewBox}
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="HairAI Logo"
    >
      <defs>
        {/* Clean horizontal negative-space slice for "HAIR AI" */}
        <mask id={maskId}>
          <rect x="0" y="0" width="360" height="220" fill="white" />
          <rect x="20" y="86" width="320" height="24" fill="black" />
        </mask>
      </defs>

      {/* Monogram Group: Custom H | & A */}
      <g mask={`url(#${maskId})`} fill="currentColor">
        {/* Left Editorial "H" — Left stem + bracketed top & bottom serifs */}
        <path
          d="
            M58,34 L104,34 L104,36.5
            C95,37 92,40 92,47
            L92,139
            C92,146 95,149 104,149.5
            L104,152 L58,152 L58,149.5
            C67,149 70,146 70,139
            L70,47
            C70,40 67,37 58,36.5
            Z
          "
        />

        {/* Left Editorial "H" — Right stem with sweeping J-curve tail */}
        <path
          d="
            M114,34 L160,34 L160,36.5
            C151,37 148,40 148,47
            L148,118
            C148,149 134,170 107,173
            C120,162 126,147 126,124
            L126,47
            C126,40 123,37 114,36.5
            Z
          "
        />

        {/* "H" Thin horizontal crossbar just above the slice */}
        <rect x="86" y="81" width="46" height="3.2" />

        {/* Vertical Divider Line (extends above & below monogram) */}
        <rect x="179.2" y="14" width="1.6" height={showSubtitle ? 190 : 158} />

        {/* Bold "&" between divider and "A" */}
        <text
          x="198"
          y="67"
          textAnchor="middle"
          fontFamily="'Inter', 'Montserrat', Arial, sans-serif"
          fontWeight="800"
          fontSize="27"
        >
          &amp;
        </text>

        {/* Right Editorial Didone "A" (flat top, thin left leg, thick right leg, bottom serifs) */}
        <path
          d="
            M233,34 L251,34 L288,139
            C290.5,146 293.5,149 302,149.5
            L302,152 L259,152 L259,149.5
            C267,149 269,146 266.5,139
            L238,52
            L209.5,139
            C207,146 209.5,149 218,149.5
            L218,152 L190,152 L190,149.5
            C198,149 201,146 203.5,139
            Z
          "
        />

        {/* "A" Thin horizontal crossbar just below the slice */}
        <rect x="213" y="112" width="56" height="3.2" />
      </g>

      {/* Sliced Center Text: H A I R   A I */}
      <text
        x="180"
        y="104"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Inter', 'Montserrat', Arial, sans-serif"
        fontSize="16.5"
        letterSpacing="6.5"
      >
        <tspan fontWeight="300">HAIR </tspan>
        <tspan fontWeight="800">AI</tspan>
      </text>

      {showSubtitle && (
        <g fill="currentColor">
          <text
            x="194"
            y="181"
            fontFamily="'Inter', 'Montserrat', Arial, sans-serif"
            fontSize="8.8"
            fontWeight="400"
            letterSpacing="2.4"
            opacity="0.9"
          >
            AI HAIR RECOMMENDATION
          </text>
          <text
            x="194"
            y="198"
            fontFamily="'Inter', 'Montserrat', Arial, sans-serif"
            fontSize="9"
            fontWeight="800"
            letterSpacing="2.6"
          >
            EST. 2026
          </text>
        </g>
      )}
    </svg>
  );
}
