import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Mail, Menu, Play, Quote, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const slides = [
  { image: '/images/hero-1.jpeg', eyebrow: 'Juventude com propÃ³sito', title: 'Convertidos e santificados, prossigamos para o alvo.', text: 'Uma juventude viva, comprometida com Cristo e com o alcance da vida eterna.' },
  { image: '/images/hero-2.jpeg', eyebrow: 'ComunhÃ£o que transforma', title: 'O melhor lugar para se estar.', text: 'Crescemos juntos atravÃ©s da fÃ©, do discipulado, da cultura e do serviÃ§o.' },
  { image: '/images/hero-3.jpeg', eyebrow: 'Uma famÃ­lia em missÃ£o', title: 'Juntos fazemos a diferenÃ§a.', text: 'Descubra a Juventude da Igreja Metodista Unida de Redentor.' },
  ...['/images/WhatsApp Image 2026-12-03 at 23.55.57.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.55.58 (1).jpeg', '/images/WhatsApp Image 2026-12-03 at 23.55.59.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.56.00.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.58.20.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.58.21 (1).jpeg', '/images/WhatsApp Image 2026-12-03 at 23.58.22.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.58.23.jpeg', '/images/WhatsApp Image 2026-12-03 at 23.58.24.jpeg'].map((image) => ({ image, eyebrow: 'Momentos JIMUR', title: 'Uma juventude viva e comprometida.', text: 'Cada encontro Ã© uma oportunidade para crescer em fÃ©, comunhÃ£o e serviÃ§o.' })),
];

const programmes = [
  ['JIMUR Academic', 'Acompanhamento, desenvolvimento e partilha para uma juventude que aprende e cresce.'],
  ['Encontro de GeraÃ§Ãµes', 'Pontes entre geraÃ§Ãµes, testemunhos e experiÃªncias que fortalecem a nossa caminhada.'],
  ['Discipulado', 'Relacionamentos intencionais para viver a fÃ©, a santificaÃ§Ã£o e o compromisso cristÃ£o.'],
  ['Cultura e fraternidade', 'MÃºsica, criatividade, recreaÃ§Ã£o e convivÃªncia como expressÃµes de uma comunidade viva.'],
  ['Evangelismo', 'Levamos a mensagem de Cristo e testemunhamos uma vida convertida e transformada.'],
  ['AcÃ§Ã£o social', 'ServiÃ§o e cuidado com a comunidade, colocando a fÃ© em prÃ¡tica.'],
];

export const gallery = [
  '/images/corpo-executivo.jpg',
  '/images/Executivo.jpeg',
  '/images/gallery-1.jpeg',
  '/images/gallery-2.jpeg',
  '/images/gallery-3.jpeg',
  '/images/gallery-4.jpeg',
  '/images/gallery-5.jpeg',
  '/images/hero-1.jpeg',
  '/images/hero-2.jpeg',
  '/images/hero-3.jpeg',
  '/images/portrait-1.jpg',
  '/images/portrait-2.jpg',
  '/images/portrait-3.jpg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.56 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.56.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.57 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.57.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.58 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.59 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.59.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.56.00.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.20 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.20.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.21 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.21.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.22 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.22.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.23.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.24 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.24.jpeg',
];
const weeklyProgram = [
  ['Domingo', 'Culto dos Adolescentes', '09:00'], ['Segunda', 'Estudo bÃ­blico', '17:30'],
  ['TerÃ§a', 'Dia de classe', '18:00'], ['Quarta', 'Ensaio do grupo teatral', '18:00'],
  ['Quinta', 'Dia de classe', '18:00'], ['Sexta', 'Clube de Amizade', '17:30'], ['SÃ¡bado', 'Ensaio dos grupos', 'â€”'],
];
const groups = [['Grupo teatral', 'MÃ´ngua ya Muenho'], ['Coral', 'Remanescente'], ['Grupo de coreografia', 'Renascer da RevelaÃ§Ã£o'], ['SDC', 'Soldados de Cristo']];

export function LandingPage() {
  const [slide, setSlide] = useState(0);
  const [menu, setMenu] = useState(false);
  useEffect(() => { const timer = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 6000); return () => window.clearInterval(timer); }, []);
  const current = slides[slide];
  return <div className="landing">
    <div className="landing-topbar">JIMUR Â· JUVENTUDE DA IGREJA METODISTA UNIDA DE REDENTOR <a href="#programas">ConheÃ§a a nossa programaÃ§Ã£o <ArrowRight size={13} /></a></div>
    <header className="landing-header">
      <a href="#" className="brand"><img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" /></a>
      <button className="landing-menu" onClick={() => setMenu(!menu)} aria-label="Abrir menu">{menu ? <X /> : <Menu />}</button>
      <nav className={menu ? 'is-open' : ''}>
        <a href="#sobre" onClick={() => setMenu(false)}>Sobre nÃ³s</a><a href="#programas" onClick={() => setMenu(false)}>Programas</a><a href="#impacto" onClick={() => setMenu(false)}>O nosso impacto</a><a href="#galeria" onClick={() => setMenu(false)}>Galeria</a>
        <Link className="nav-login" to="/login">Ãrea reservada <ArrowRight size={16} /></Link>
      </nav>
    </header>

    <main>
      <section className="landing-hero">
        <img className="hero-photo" src={current.image} alt="" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="eyebrow">{current.eyebrow}</span><h1>{current.title}</h1><p>{current.text}</p>
          <div className="hero-actions"><a className="btn btn-yellow" href="#sobre">ConheÃ§a a JIMUR <ArrowRight size={18} /></a><a className="play-link" href="#galeria"><span><Play size={15} fill="currentColor" /></span> Ver momentos</a></div>
        </div>
        <div className="hero-controls"><button onClick={() => setSlide((slide - 1 + slides.length) % slides.length)} aria-label="Anterior"><ChevronLeft /></button><div className="hero-thumbs">{slides.map((item, i) => <button key={i} aria-label={`Ver fotografia ${i + 1}`} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)}><img src={item.image} alt="" /></button>)}</div><button onClick={() => setSlide((slide + 1) % slides.length)} aria-label="Seguinte"><ChevronRight /></button></div>
      </section>

      <section className="intro section" id="sobre"><div className="intro-grid"><div><span className="section-label">Quem somos</span><h2>Uma juventude que vive a fÃ© com alegria.</h2></div><div><p className="lead">A JIMUR Ã© a Juventude da Igreja Metodista Unida de Redentor. Somos uma comunidade de jovens e adolescentes reunidos pela fÃ©, pelo amor e pelo compromisso com Cristo.</p><a className="text-link" href="#programas">Descubra o nosso caminho <ArrowRight size={17} /></a></div></div><div className="mission-cards"><article><span>01</span><h3>A nossa visÃ£o</h3><p>Ter uma juventude mais santificada, vivificada e comprometida com o alcance da vida eterna.</p></article><article><span>02</span><h3>O nosso objectivo</h3><p>Mostrar aos jovens o valor de uma vida convertida a Cristo e de uma caminhada de santificaÃ§Ã£o.</p></article><article><span>03</span><h3>O nosso tema</h3><p>â€œConvertidos e Santificados, Prossigamos para o Alvo.â€<br /><em>Filipenses 3:13-14</em></p></article></div></section>

      <section className="impact" id="impacto"><div className="section impact-inner"><div><span className="section-label light">JIMUR em nÃºmeros</span><h2>Quando caminhamos juntos, o impacto multiplica-se.</h2></div><div className="stats stats-pyramid"><div className="stat-total"><strong>165</strong><span>membros</span></div><div><strong>127</strong><span>jovens regulares</span></div><div><strong>38</strong><span>adolescentes</span></div></div></div></section>

      <section className="section programmes" id="programas"><div className="section-heading"><div><span className="section-label">O que fazemos</span><h2>HÃ¡ um lugar para cada talento.</h2></div><p>Programas e grupos que nos ajudam a crescer em comunhÃ£o, conhecimento, serviÃ§o e missÃ£o.</p></div><div className="programme-grid">{programmes.map(([title, text], i) => <article key={title}><span className="programme-number">0{i + 1}</span><h3>{title}</h3><p>{text}</p><ArrowRight className="programme-arrow" size={20} /></article>)}</div></section>

      <section className="section weekly-program"><div className="section-heading"><div><span className="section-label">Programa da juventude</span><h2>Uma semana para crescer juntos.</h2></div><p>Encontros regulares de culto, estudo, ensaio, amizade e formaÃ§Ã£o.</p></div><div className="schedule-card">{weeklyProgram.map(([day, activity, time], i) => <article key={day}><span>{String(i + 1).padStart(2, '0')}</span><div><b>{day}</b><h3>{activity}</h3></div><strong>{time}</strong></article>)}</div></section>

      <section className="groups-section"><div className="section"><div className="section-heading"><div><span className="section-label light">Nossos grupos</span><h2>Dons diferentes. Uma sÃ³ missÃ£o.</h2></div><p>A mÃºsica, o teatro, a coreografia e o serviÃ§o expressam a criatividade da nossa juventude.</p></div><div className="groups-grid">{groups.map(([type, name], i) => <article key={name}><span>0{i + 1}</span><h3>{type}</h3><p>{name}</p><ArrowRight size={18} /></article>)}</div></div></section>

      <section className="quote-section"><div className="quote-image"><img src="/images/gallery-3.jpeg" alt="Jovens da JIMUR reunidos" /></div><div className="quote-content"><Quote size={38} /><blockquote>â€œProssigo para o alvo, pelo prÃ©mio da soberana vocaÃ§Ã£o de Deus em Cristo Jesus.â€</blockquote><p>â€” Filipenses 3:14</p><a className="btn btn-green" href="#galeria">Ver a nossa histÃ³ria <ArrowRight size={18} /></a></div></section>

      <section className="section gallery-section" id="galeria"><div className="section-heading"><div><span className="section-label">Momentos JIMUR</span><h2>Uma histÃ³ria feita de pessoas.</h2></div><p>Celebramos cada encontro, cada serviÃ§o e cada passo dado em conjunto.</p></div><div className="gallery-grid">{gallery.slice(0, 5).map((image, i) => <img key={image} className={`gallery-${i + 1}`} src={image} alt="Momento da comunidade JIMUR" />)}</div><Link className="gallery-toggle" to="/galeria">Ver mais fotografias <ArrowRight size={16} /></Link></section>

      <section className="testimonials"><div className="section"><div className="section-heading"><div><span className="section-label">A nossa comunidade</span><h2>Vidas reunidas pelo mesmo propÃ³sito.</h2></div><p>Na JIMUR, cada pessoa encontra espaÃ§o para servir, aprender e caminhar com outros.</p></div><div className="testimonial-grid">{['A fÃ© que partilhamos torna-nos mais fortes e comprometidos.', 'Crescemos quando aprendemos a servir uns aos outros.', 'A nossa juventude tem voz, talento e um lugar para florescer.'].map((text, i) => <article key={text}><Quote size={25} /><p>â€œ{text}â€</p><div><span className="avatar">{['J', 'M', 'R'][i]}</span><span><b>Comunidade JIMUR</b><small>Juventude Metodista Unida de Redentor</small></span></div></article>)}</div></div></section>

      <section className="section events"><div className="section-heading"><div><span className="section-label">Caminhos de encontro</span><h2>Participe nos nossos programas.</h2></div><p>Momentos de comunhÃ£o, formaÃ§Ã£o e serviÃ§o que fazem parte da vida da JIMUR.</p></div><div className="event-grid">{[['/images/hero-2.jpeg', 'Encontro de GeraÃ§Ãµes'], ['/images/hero-3.jpeg', 'JIMUR Academic'], ['/images/gallery-2.jpeg', 'Discipulado']].map(([image, title], i) => <article key={title}><img src={image} alt="" /><span className="event-badge">0{i + 1}</span><div><h3>{title}</h3><p>Um espaÃ§o para crescer em fÃ©, conhecimento e comunhÃ£o.</p><a href="#programas">Conhecer programa <ArrowRight size={15} /></a></div></article>)}</div></section>

      <section className="team-section"><div className="section"><div className="section-heading"><div><span className="section-label light">Corpo Executivo da JIMUR</span><h2>Uma lideranÃ§a ao serviÃ§o da juventude.</h2></div><p>ConheÃ§a o Corpo Executivo da Juventude da Igreja Metodista Unida de Redentor.</p></div><div className="executive-photo"><img src="/images/Executivo.jpeg" alt="Corpo Executivo da JIMUR" /></div><div className="team-grid executive-grid">{[['Director Geral', 'Domingos Nicolau'], ['Tesoureira', 'Taciana Pilartes'], ['SecretÃ¡rio Executivo', 'Ebenezer Cangondo'], ['Vice-Director', 'Bruno da Costa']].map(([role, name]) => <article key={role}><span className="executive-role">{role}</span><b>{name}</b><span>Corpo Executivo</span></article>)}</div></div></section>

      <section className="cta"><div><span className="section-label light">FaÃ§a parte</span><h2>O melhor lugar para se estar Ã© junto.</h2><p>Venha caminhar connosco e descobrir o seu lugar na JIMUR.</p></div><a className="btn btn-yellow" href="#sobre">Saber mais <ArrowRight size={18} /></a></section>

      <section className="section news"><div className="section-heading"><div><span className="section-label">Da nossa vida</span><h2>NotÃ­cias e conteÃºdos.</h2></div><p>ConheÃ§a os temas, projectos e momentos que marcam a nossa caminhada.</p></div><div className="news-grid">{[['/images/gallery-1.jpeg', 'Uma juventude comprometida com o alvo'], ['/images/gallery-5.jpeg', 'ComunhÃ£o que fortalece a caminhada'], ['/images/gallery-4.jpeg', 'Servir, aprender e crescer juntos']].map(([image, title]) => <article key={title}><img src={image} alt="" /><small>JIMUR Â· Comunidade</small><h3>{title}</h3><a href="#sobre">Ler mais <ArrowRight size={15} /></a></article>)}</div></section>
    </main>

    <footer className="landing-footer"><div className="footer-brand"><a className="brand" href="#"><img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" /></a><p>Juventude da Igreja Metodista Unida de Redentor.</p></div><div className="footer-links"><div><b>Explorar</b><a href="#sobre">Sobre nÃ³s</a><a href="#programas">Programas</a><a href="#galeria">Galeria</a></div><div><b>Contactos</b><a href="mailto:jimur.redentor@gmail.com">jimur.redentor@gmail.com <Mail size={14} /></a><a href="https://web.facebook.com/jimur.redentor" target="_blank" rel="noreferrer">Facebook</a><a href="https://www.youtube.com/@JIMUR-REDENTOR" target="_blank" rel="noreferrer">YouTube</a><span>Redentor, Angola</span></div></div><div className="footer-bottom"><span>Â© {new Date().getFullYear()} JIMUR. Todos os direitos reservados.</span><div><a href="https://web.facebook.com/jimur.redentor" target="_blank" rel="noreferrer" aria-label="Facebook">Facebook</a><a href="https://www.youtube.com/@JIMUR-REDENTOR" target="_blank" rel="noreferrer" aria-label="YouTube">YouTube</a></div></div></footer>
  </div>;
}


