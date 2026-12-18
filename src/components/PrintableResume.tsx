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
      className="hidden print:flex print:flex-col print:justify-between box-border w-full min-h-[268mm] bg-white text-black font-serif px-[11mm] py-[7mm] text-[8.1pt] leading-[1.18]"
    >
      {/* Header */}
      <header className="text-center border-b border-neutral-400 pb-1 mb-1">
        <h1 className="text-[16pt] font-bold tracking-tight text-black leading-tight">
          {PROFILE.name}
        </h1>
        <p className="text-[8.3pt] text-neutral-900">{PROFILE.location}</p>
        <p className="text-[8pt] text-neutral-900">
          {PROFILE.phone} | {PROFILE.email} |{' '}
          <a href={PROFILE.links.linkedin} className="underline">
            linkedin.com/in/lovekush-kumar-9478b4183
          </a>{' '}
          |{' '}
          <a href={PROFILE.links.github} className="underline">
            github.com/Lovekush76
          </a>
        </p>
      </header>

      {/* Education — 2-line aligned blocks matching original PDF */}
      <section className="mb-1">
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
          Education
        </h2>
        <div className="space-y-0.5">
          {EDUCATION.map((edu) => (
            <div key={edu.id}>
              <div className="flex items-baseline justify-between gap-4 font-bold">
                <span>{edu.institution}</span>
                <span className="shrink-0 whitespace-nowrap">{edu.period}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 italic text-[7.9pt]">
                <span>
                  {edu.degree} - {edu.score}
                </span>
                <span className="shrink-0 whitespace-nowrap">{edu.location}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experience */}
      <section className="mb-1">
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
          Experience
        </h2>
        {EXPERIENCE.map((exp) => (
          <div key={exp.id}>
            <div className="flex items-baseline justify-between gap-4 font-bold">
              <span>
                {exp.company} - {exp.role}
                {exp.client ? ` (Client: ${exp.client})` : ''}
              </span>
              <span className="shrink-0 whitespace-nowrap">{exp.period}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 italic text-[7.9pt]">
              <span>{exp.domain}</span>
              <span className="shrink-0 whitespace-nowrap">{exp.location}</span>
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
      <section className="mb-1">
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
          Projects
        </h2>
        <div className="space-y-1">
          {PROJECTS.map((project) => (
            <div key={project.id}>
              <div className="flex items-baseline justify-between gap-4">
                <span>
                  <span className="font-bold">{project.title}</span> |{' '}
                  <span className="italic">{project.stack.join(', ')}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap font-bold">
                  {project.year}
                </span>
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
      <section className="mb-1">
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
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

      {/* Coding Platforms */}
      <section className="mb-1">
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
          Coding Platforms
        </h2>
        <ul className="list-disc pl-4 space-y-0">
          {CODING_PLATFORMS.map((cp) => (
            <li key={cp.id}>{cp.description}</li>
          ))}
        </ul>
      </section>

      {/* Certifications */}
      <section>
        <h2 className="border-b border-black text-[8.7pt] font-bold uppercase tracking-wide mb-0.5">
          Certifications
        </h2>
        <ul className="list-disc pl-4 space-y-0">
          {CERTIFICATIONS.map((cert) => (
            <li key={cert.id}>
              {cert.title} - {cert.issuer}
              {cert.status ? ` (${cert.status})` : ''}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
