

export default function DashboardHero() {
  return (
    <section 
      className="dashboard-hero"
      id="dashboard"
    >

      <div>

        <h1>Model Analysis Dashboard</h1>
        <p>Train, evaluate, and visualise KNN Classification results on your dataset</p>
      </div>

      <div 
        className="hero-art"
        aria-hidden="true"
      >

        <svg viewBox="0 0 240 110">
          <g 
            fill="none" 
            stroke="#93a7eb"
            strokeDasharray="4 4"
          >
            <path d="M120 55 49 26M120 55 75 86M120 55 170 14M120 55 194 82" />
            <circle cx="120" cy="55" r="25" />
            <circle cx="120" cy="55" r="38" />
          </g>

          <g fill="#4b55d9">
            <circle cx="120" cy="55" r="8" />
            <circle cx="49" cy="26" r="6" />
            <circle cx="170" cy="14" r="6" />
          </g>

          <g fill="#009b87">
            <circle cx="75" cy="86" r="6" />
            <circle cx="194" cy="82" r="6" />
          </g>

        </svg>

        <b>KNN</b>
      </div>
    </section>      
  )
}
