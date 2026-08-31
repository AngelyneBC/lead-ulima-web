import Link from 'next/link'
import { FaArrowRight, FaBuilding, FaLaptopCode, FaPeopleGroup, FaTrophy, FaWhatsapp } from 'react-icons/fa6'
import { ScrollReveal } from '@/components/ScrollReveal'
import { SocialCounter } from '@/postular/_components/SocialCounter'

const benefits = [
  { icon: FaBuilding, title: 'Interacciones reales, no solo Zoom', text: 'Conoces líderes y ves cómo se trabaja en tecnología de verdad.' },
  { icon: FaPeopleGroup, title: 'Networking que sí pesa', text: 'Construyes relaciones con estudiantes ambiciosos y profesionales que después te abren puertas.' },
  { icon: FaLaptopCode, title: 'De la idea al impacto', text: 'No solo hablamos de proyectos. Los ejecutamos y generamos cambios reales en 8 semanas.' },
  { icon: FaTrophy, title: 'Una comunidad que te empuja', text: 'Más de 60 personas que celebran tus logros y te retan cuando te estancas.' },
]

export function LeadValueBlock() {
  const members = ['Carol', 'Paolo', 'Samantha', 'Juan', 'Almendra', 'Rossina', 'Yanira', 'Andrea', 'Alejandra', 'Luis', 'Claudia', 'Mateo', 'Valeria', 'Santiago', 'Zed']
  return <section className="postular-section postular-value">
    <div className="postular-section-heading"><p>Una experiencia para crecer</p><h2>Lo que vivirás en LEAD</h2></div>
    <div className="postular-benefits">{benefits.map(({ icon: Icon, title, text }, index) => <ScrollReveal className="postular-benefit-reveal" delayMs={index * 150} key={title}><article className="postular-benefit-card"><span className="postular-benefit-icon"><Icon aria-hidden="true" /></span>{index === 1 && <span className="postular-card-badge">Solo LEAD</span>}<h3>{title}</h3><p>{text}</p></article></ScrollReveal>)}</div>
    <div className="postular-members-marquee" aria-label="Miembros de LEAD At ULima"><div className="postular-members-track">{members.map((name, index) => <span className="postular-member" key={`${name}-${index}`}>{name === 'LEAD' ? <img className="postular-member-fox" src="/assets/pet/pet5.png" alt="Mascota LEAD" /> : <img src={`/assets/figma/user${(index % 3) + 1}.png`} alt="" />}{name}</span>)}</div></div>
    <SocialCounter />
  </section>
}

export function ExploreBlock() {
  return <section className="postular-section postular-explore">
    <div className="postular-explore-heading"><p className="postular-eyebrow">Mientras esperas la convocatoria</p><h2>No te quedes fuera del movimiento</h2><p>Sigue conectado con LEAD aunque la convocatoria esté cerrada.</p></div>
    <div className="postular-explore-cards"><Link className="postular-explore-card" href="/experiencia"><FaPeopleGroup aria-hidden="true" /><h3>Experiencia LEAD</h3><p>Mira cómo se viven los talleres, las visitas y los proyectos desde adentro.</p><span>Ver experiencias <FaArrowRight aria-hidden="true" /></span></Link><a className="postular-explore-card postular-whatsapp-card" href="https://chat.whatsapp.com/DyWjsM2MWyxHpsOGcrivMl" target="_blank" rel="noreferrer"><FaWhatsapp aria-hidden="true" /><h3>Comunidad de Eventos</h3><p>Recibe anuncios de networking, talleres y actividades de LEAD en tiempo real.</p><span>Unirme al WhatsApp <FaArrowRight aria-hidden="true" /></span></a></div>
    <img className="postular-explore-fox" src="/assets/pet/pet6.png" alt="Mascota LEAD señalando la comunidad" /><Link className="postular-company-link" href="/contacto">¿Eres empresa o comunidad? Contáctanos <FaArrowRight aria-hidden="true" /></Link>
  </section>
}
