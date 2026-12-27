// Pip the sprout. The mood (happy, watch, cheer or oops) decides which arms and mouth the styles show.
export default function Pip({ pip, onClick }) {
  const line = { fill: 'none', stroke: '#22304f', strokeWidth: 4, strokeLinecap: 'round' };
  return (
    <button className={pip.jump ? 'pip jump' : 'pip'} id="pip" type="button" aria-label="Pip the sprout" data-mood={pip.mood} onClick={onClick}>
      {/* A new key each time Pip speaks makes the jump play again */}
      <svg key={pip.n} viewBox="0 0 120 140" aria-hidden="true">
        <g className="body">
          <g fill="none" stroke="#e39a1c" strokeWidth="8" strokeLinecap="round">
            <path data-m="happy watch" d="M22 92q-10 6-9 18M98 92q10 6 9 18" />
            <path data-m="cheer" d="M22 86Q8 78 9 60M98 86q14-8 13-26" />
            <path data-m="oops" d="M22 92q-8 10 4 18M98 92Q110 78 102 66" />
          </g>
          <ellipse cx="42" cy="130" rx="13" ry="7" fill="#d98a10" />
          <ellipse cx="78" cy="130" rx="13" ry="7" fill="#d98a10" />
          <path d="M60 46V26" stroke="#2c8a3d" strokeWidth="6" strokeLinecap="round" />
          <path d="M60 30C42 32 28 22 26 5c19-2 33 8 34 25z" fill="#58b947" />
          <path d="M60 28C62 10 76 0 96 3c0 18-15 28-36 25z" fill="#7dd05c" />
          <path d="M60 40c29 0 43 23 43 49s-18 41-43 41-43-15-43-41 14-49 43-49z" fill="#ffc244" />
          <ellipse cx="60" cy="108" rx="25" ry="17" fill="#ffe2a0" />
          <g className="eyes" fill="#22304f">
            <ellipse cx="44" cy="82" rx="7" ry="9" />
            <ellipse cx="76" cy="82" rx="7" ry="9" />
            <circle cx="46.5" cy="78" r="2.7" fill="#fff" />
            <circle cx="78.5" cy="78" r="2.7" fill="#fff" />
          </g>
          <circle cx="31" cy="96" r="6" fill="#ff9a7b" />
          <circle cx="89" cy="96" r="6" fill="#ff9a7b" />
          <path data-m="happy" d="M50 96q10 10 20 0" {...line} />
          <ellipse data-m="watch" cx="60" cy="99" rx="5" ry="5.5" fill="#22304f" />
          <path data-m="cheer" d="M46 94h28q-2 17-14 17T46 94z" fill="#8c2435" />
          <path data-m="oops" d="M51 101q9-8 18 0" {...line} />
        </g>
      </svg>
    </button>
  );
}
