type HomeTeamCardProps = {
  name: string
  role: string
  meta: string
  profileUrl?: string
  imageUrl?: string | null
}

export function HomeTeamCard({ name, role, meta, profileUrl, imageUrl }: HomeTeamCardProps) {
  return (
    <article className="team-preview-card">
      {imageUrl ? (
        <div className="team-card-photo-wrap">
          <img src={imageUrl} alt={name} className="team-card-photo" />
        </div>
      ) : (
        <div className="placeholder-photo" />
      )}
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