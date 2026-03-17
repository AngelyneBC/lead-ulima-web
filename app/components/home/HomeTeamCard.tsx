type HomeTeamCardProps = {
  name: string
  role: string
  meta: string
  profileUrl?: string
}

export function HomeTeamCard({ name, role, meta, profileUrl }: HomeTeamCardProps) {
  return (
    <article className="team-preview-card">
      <div className="placeholder-photo" />
      <h3>
        {profileUrl ? (
          <a href={profileUrl} target="_blank" rel="noreferrer">
            {name}
          </a>
        ) : (
          name
        )}
      </h3>
      <p>{role}</p>
      <span className="team-meta">{meta}</span>
    </article>
  )
}