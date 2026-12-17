import {
  CERTIFICATIONS,
  CODING_PLATFORMS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/resume';

export function PrintableResume() {
  return (
    <article
      aria-label="Printable ATS Resume"
      className="hidden print:flex print:flex-col print:justify-between box-border w-full min-h-[266mm] bg-white text-black font-sans px-[11mm] py-[7.5mm] text-[8pt] leading-[1.18]"
    >
      {/* ATS Header with machine-readable contact details & visible URLs */}
      <header className="text-center border-b border-black pb-1 mb-1.5">
        <h1 className="text-[15pt] font-bold tracking-tight text-black leading-tight">
          {PROFILE.name}
        </h1>
        <p className="text-[8pt] text-black mt-0.5">
          {PROFILE.location} | {PROFILE.phone} | {PROFILE.email}
        </p>
        <p className="text-[7.8pt] text-black">
          <a href={PROFILE.links.github} className="underline">
            github.com/Lovekush76
          </a>{' '}
          |{' '}
          <a href={PROFILE.links.linkedin} className="underline">
            linkedin.com/in/lovekush-kumar-9478b4183
          </a>
        </p>
      </header>

      {/* Professional Summary (ATS Keyword Density) */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Professional Summary
        </h2>
        <p>
          System Engineer at Tata Consultancy Services (TCS) with production experience in{' '}
          <span className="font-semibold">Java, Spring Boot, and SQL</span> backend engineering,
          alongside full-stack and local-first AI systems in{' '}
          <span className="font-semibold">Python, FastAPI, React, Angular, TypeScript, Ollama, and SQLite</span>.
          Delivered 54-endpoint multi-LLM orchestration backed by 493 automated tests, full-stack GST/inventory platforms,
          and performance/observability workflows (Postman, JMeter, HP LoadRunner, Splunk, Grafana) with 1,100+ DSA problems solved.
        </p>
      </section>

      {/* Experience */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Experience
        </h2>
        {EXPERIENCE.map((exp) => (
          <div key={exp.id}>
            <div className="flex justify-between font-bold">
              <span>
                {exp.company} — {exp.role} ({exp.domain})
                {exp.client ? ` | Client: ${exp.client}` : ''}
              </span>
              <span>
                {exp.period} | {exp.location}
              </span>
            </div>
            <ul className="list-disc pl-4 mt-0.5 space-y-0">
              {exp.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Projects */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Projects
        </h2>
        <div className="space-y-1">
          {PROJECTS.map((project) => (
            <div key={project.id}>
              <div className="flex justify-between">
                <span>
                  <span className="font-bold">{project.title}</span> | {project.stack.join(', ')}
                </span>
                <span className="font-bold">{project.year}</span>
              </div>
              <ul className="list-disc pl-4 mt-0.5 space-y-0">
                {project.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Technical Skills
        </h2>
        <div className="space-y-0">
          {SKILL_GROUPS.map((group) => (
            <div key={group.id}>
              <span className="font-bold">{group.category}: </span>
              <span>{group.items.join(', ')}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Education (Single-column ATS linear order) */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Education
        </h2>
        <div className="space-y-0.5">
          {EDUCATION.map((edu) => (
            <div key={edu.id} className="flex justify-between">
              <span>
                <span className="font-bold">{edu.institution}</span> — {edu.degree} ({edu.score})
              </span>
              <span>
                {edu.period} | {edu.location}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Coding Platforms */}
      <section className="mb-1.5">
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Coding Platforms &amp; Problems Solved
        </h2>
        <ul className="list-disc pl-4 space-y-0">
          {CODING_PLATFORMS.map((cp) => (
            <li key={cp.id}>{cp.description}</li>
          ))}
        </ul>
      </section>

      {/* Certifications */}
      <section>
        <h2 className="border-b border-black text-[8.6pt] font-bold uppercase tracking-wide mb-0.5">
          Certifications
        </h2>
        <ul className="list-disc pl-4 space-y-0">
          {CERTIFICATIONS.map((cert) => (
            <li key={cert.id}>
              {cert.title} — {cert.issuer}
              {cert.status ? ` (${cert.status})` : ''}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
