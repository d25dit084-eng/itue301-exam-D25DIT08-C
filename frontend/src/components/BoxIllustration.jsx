// Decorative SVG illustration (drawn, not a reference image).
export default function BoxIllustration() {
  return (
    <svg className="illustration" viewBox="0 0 320 220" role="img" aria-label="Parcel boxes illustration">
      <ellipse cx="160" cy="196" rx="130" ry="14" fill="var(--sage-300)" opacity=".55" />
      <g strokeLinejoin="round">
        <path d="M70 120l50-24 50 24v56l-50 24-50-24z" fill="#d9b98a" stroke="#a98450" strokeWidth="2" />
        <path d="M70 120l50 24 50-24M120 144v56" fill="none" stroke="#a98450" strokeWidth="2" />
        <path d="M100 108l50 24" stroke="#f3e6cf" strokeWidth="9" opacity=".9" />
        <path d="M150 120l50-24 50 24v56l-50 24-50-24z" fill="#e4c99f" stroke="#a98450" strokeWidth="2" />
        <path d="M150 120l50 24 50-24M200 144v56" fill="none" stroke="#a98450" strokeWidth="2" />
        <path d="M110 70l45-22 45 22v48l-45 22-45-22z" fill="#efdcb8" stroke="#a98450" strokeWidth="2" />
        <path d="M110 70l45 22 45-22M155 92v48" fill="none" stroke="#a98450" strokeWidth="2" />
        <path d="M133 59l45 22" stroke="var(--forest-600)" strokeWidth="8" opacity=".85" />
      </g>
      <circle cx="262" cy="52" r="18" fill="var(--forest-700)" />
      <path d="M255 52l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
