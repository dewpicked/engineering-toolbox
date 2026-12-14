const petrol = '#245563';
const muted = '#526067';
const ochre = '#876630';
const teal = '#2f6156';
const activityColors = ['#416c64', '#48667c', ochre, '#885a4c', '#6b5c82'];
const ranges = {
  sequential: [[145, 198], [199, 262], [263, 326], [327, 383], [384, 450]],
  concurrent: [[145, 225], [207, 316], [188, 360], [198, 390], [346, 450]],
};

function TimeAxis({ label, y }) {
  return <g fill={petrol}>
    <path d={`M145 ${y}h309m-6-4 6 4-6 4`} fill="none" stroke={muted} />
    <text x="452" y={y + 17} textAnchor="end">{label}</text>
  </g>;
}

export function ActivityTimeline({ concurrent, labels, constructionLines }) {
  return <g fontSize="16" fill={petrol}>
    {constructionLines && <path d="M145 7v124m75-124v124m75-124v124m75-124v124m80-124v124" fill="none" stroke="#dee2e0" strokeDasharray="3 4" />}
    {ranges[concurrent ? 'concurrent' : 'sequential'].map(([start, end], i) => {
      const y = 16 + i * 27;
      return <g key={i}>
        <text x="5" y={y + 5}>{labels[i]}</text>
        <path d={`M145 ${y}H450`} stroke="#dee2e0" />
        <rect x={start} y={y - 5} width={end - start} height="10" rx="2" fill={activityColors[i]} />
      </g>;
    })}
    {concurrent ? <g stroke={petrol} fill="none" strokeWidth="1.3">
      <path d="M213 66V21m-4 5 4-5 4 5M242 92V48m-4 5 4-5 4 5M351 102v17m-4-5 4 5 4-5" />
      <path d="M153 146h18m-5-4 5 4-5 4" />
    </g> : <g stroke={ochre} fill="none" strokeWidth="1.4" strokeDasharray="4 3">
      <path d="M353 103v31Q353 142 344 142H241Q231 142 231 132V50" />
      <path d="M226 57l5-7 5 7M153 146h18" strokeDasharray="none" />
    </g>}
    <text x="180" y="152" fill={concurrent ? petrol : ochre}>{labels[6]}</text>
    <TimeAxis label={labels[5]} y={165} />
  </g>;
}

export function DesignCommitment({ labels }) {
  return <g fontSize="16">
    <rect x="356" y="10" width="98" height="139" rx="3" fill="#f3eadc" />
    <path d="M145 135C249 129 277 73 351 62S417 53 450 49" stroke={teal} strokeWidth="2.4" fill="none" />
    <path d="M145 143C262 143 295 123 341 99S418 68 450 29" stroke={ochre} strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
    <path d="M7 29h21" stroke={teal} strokeWidth="2.4" />
    <text x="35" y="34" fill={petrol}>{labels[0]}</text>
    <path d="M7 59h21" stroke={ochre} strokeWidth="2.4" strokeDasharray="6 4" />
    <text x="35" y="64" fill={petrol}>{labels[1]}</text>
    <text x="405" y="135" textAnchor="middle" fill={ochre}>{labels[2]}</text>
    <TimeAxis label={labels[3]} y={157} />
  </g>;
}
