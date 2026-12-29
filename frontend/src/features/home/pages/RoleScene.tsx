import './role-scene.css';

// Rider on a scooter: the wheels turn, the road moves and the bike bounces
function RiderScene() {
  return (
    <svg className="scene" viewBox="0 0 240 130" role="img" aria-label="A rider on a delivery scooter">
      <path className="scene__road" d="M8 122H232" />
      <g className="scene__wind">
        <path d="M10 48H36" />
        <path d="M4 66H28" />
        <path d="M14 84H34" />
      </g>

      <g className="scene__bounce">
        {/* delivery box */}
        <rect className="scene__gold" x="48" y="46" width="38" height="34" rx="5" />
        <path className="scene__dark-line" d="M48 57H86" />
        {/* scooter body */}
        <path className="scene__body" d="M52 100Q54 80 76 82H108L120 98H142L160 60H170L164 98Q150 110 132 108H92Q88 92 70 92Z" />
        <path className="scene__line" d="M164 62L176 100M156 54H172" />
        {/* rider: leg, back, arm, head */}
        <path className="scene__line scene__line--thick" d="M104 76L132 80L134 102" />
        <path className="scene__line scene__line--body" d="M102 76L120 46" />
        <path className="scene__line" d="M119 50L140 66L158 55" />
        <circle className="scene__cream" cx="128" cy="31" r="11" />
        <path className="scene__gold" d="M115 31A13 13 0 0 1 141 29L128 29L124 36H117Z" />
      </g>

      {[70, 176].map((x) => (
        <g className="scene__wheel" key={x}>
          <circle className="scene__tyre" cx={x} cy="104" r="14" />
          <path className="scene__spoke" d={`M${x - 10} 104H${x + 10}M${x} 94V114`} />
        </g>
      ))}
    </svg>
  );
}

// Seller at a food stall: steam rises from the pot and the seller stirs
function SellerScene() {
  return (
    <svg className="scene" viewBox="0 0 240 130" role="img" aria-label="A seller cooking at a food stall">
      <path className="scene__line" d="M36 36V98M204 36V98" />
      {/* striped roof */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          className={i % 2 === 0 ? 'scene__gold' : 'scene__cream'}
          d={`M${30 + i * 30} 12H${60 + i * 30}V32A15 10 0 0 1 ${30 + i * 30} 32Z`}
        />
      ))}

      {/* seller with a chef hat */}
      <g className="scene__bounce">
        <circle className="scene__cream" cx="90" cy="65" r="11" />
        <path className="scene__hat" d="M80 58V52Q72 48 79 43Q82 37 90 41Q98 37 101 43Q108 48 100 52V58Z" />
        <path className="scene__body" d="M70 98Q70 76 90 76T110 98Z" />
      </g>
      <path className="scene__line scene__stir" d="M102 84L128 76L144 88" />

      {/* steam and pot */}
      <g className="scene__steam">
        <path d="M138 74Q132 66 138 58T138 46" />
        <path d="M152 74Q146 66 152 58T152 46" />
        <path d="M166 74Q160 66 166 58T166 46" />
      </g>
      <path className="scene__pot" d="M130 82H174L170 98H134Z" />
      <path className="scene__line" d="M126 82H178" />

      {/* counter */}
      <rect className="scene__gold" x="24" y="98" width="192" height="8" rx="3" />
      <rect className="scene__counter" x="34" y="106" width="172" height="20" rx="3" />
    </svg>
  );
}

// Picks the drawing that matches the signed-in person. Others see nothing.
export function RoleScene({ role }: { role: string }) {
  if (role === 'RIDER') return <RiderScene />;
  if (role === 'VENDOR') return <SellerScene />;
  return null;
}