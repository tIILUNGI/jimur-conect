import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Mail, Menu, Play, Quote, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const photoVerses = [
  { reference: 'Salmos 133:1', verse: 'Oh! quão bom e quão suave é que os irmãos vivam em união.' },
  { reference: 'Filipenses 4:13', verse: 'Posso todas as coisas naquele que me fortalece.' },
  { reference: 'Isaías 40:31', verse: 'Os que esperam no Senhor renovarão as suas forças.' },
  { reference: 'Salmos 119:105', verse: 'Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.' },
  { reference: 'Mateus 5:16', verse: 'Assim resplandeça a vossa luz diante dos homens, para que vejam as vossas boas obras.' },
  { reference: '1 Coríntios 13:13', verse: 'Agora, pois, permanecem a fé, a esperança e o amor; mas o maior destes é o amor.' },
  { reference: 'Josué 1:9', verse: 'Sê forte e corajoso; não temas, nem te espantes, porque o Senhor teu Deus é contigo.' },
  { reference: 'Provérbios 3:5', verse: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.' },
  { reference: 'Salmos 23:1', verse: 'O Senhor é o meu pastor; nada me faltará.' },
];

const photoSlides = [
  '/images/WhatsApp Image 2026-12-03 at 23.55.57.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.58 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.55.59.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.56.00.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.20.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.21 (1).jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.22.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.23.jpeg',
  '/images/WhatsApp Image 2026-12-03 at 23.58.24.jpeg',
].map((image, index) => ({
  image,
  eyebrow: 'Momentos JIMUR',
  title: photoVerses[index].verse,
  text: photoVerses[index].reference,
}));

const slides = [
  { image: '/images/hero-1.jpeg', eyebrow: 'Juventude com propósito', title: 'Convertidos e santificados, prossigamos para o alvo.', text: 'Uma juventude viva, comprometida com Cristo e com o alcance da vida eterna.' },
  { image: '/images/hero-2.jpeg', eyebrow: 'Comunhão que transforma', title: 'O melhor lugar para se estar.', text: 'Crescemos juntos através da fé, do discipulado, da cultura e do serviço.' },
  { image: '/images/hero-3.jpeg', eyebrow: 'Uma família em missão', title: 'Juntos fazemos a diferença.', text: 'Descubra a Juventude da Igreja Metodista Unida de Redentor.' },
  ...photoSlides,
];

const programmes = [
  ['JIMUR Academic', 'Acompanhamento, desenvolvimento e partilha para uma juventude que aprende e cresce.'],
  ['Encontro de Gerações', 'Pontes entre gerações, testemunhos e experiências que fortalecem a nossa caminhada.'],
  ['Discipulado', 'Relacionamentos intencionais para viver a fé, a santificação e o compromisso cristão.'],
  ['Cultura e fraternidade', 'Música, criatividade, recreação e convivência como expressões de uma comunidade viva.'],
  ['Evangelismo', 'Levamos a mensagem de Cristo e testemunhamos uma vida convertida e transformada.'],
  ['Acção social', 'Serviço e cuidado com a comunidade, colocando a fé em prática.'],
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
  ['Domingo', 'Culto dos Adolescentes', '09:00'],
  ['Segunda', 'Estudo bíblico', '17:30'],
  ['Terça', 'Dia de classe', '18:00'],
  ['Quarta', 'Ensaio do grupo teatral', '18:00'],
  ['Quinta', 'Dia de classe', '18:00'],
  ['Sexta', 'Clube de Amizade', '17:30'],
  ['Sábado', 'Ensaio dos grupos', '—'],
];

const groups = [
  ['Grupo teatral', 'Môngua ya Muenho'],
  ['Coral', 'Remanescente'],
  ['Grupo de coreografia', 'Renascer da Revelação'],
  ['SDC', 'Soldados de Cristo'],
];

const values = ['Fé', 'Comunhão', 'Discipulado', 'Serviço', 'Missão', 'Esperança'];

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLElement | null>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1300, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <strong ref={ref}>{display}</strong>;
}

export function LandingPage() {
  const [slide, setSlide] = useState(0);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(
      '.intro-grid, .mission-cards article, .section-heading, .impact-inner > *, .programme-grid article, .schedule-card article, .groups-grid article, .quote-image, .quote-content, .gallery-grid img, .testimonial-grid article, .event-grid article, .executive-photo, .executive-grid article, .news-grid article, .cta > *, .footer-brand, .footer-links > div'
    ));

    nodes.forEach((node, index) => {
      node.classList.add('reveal');
      node.style.transitionDelay = `${Math.min(index % 6, 5) * 60}ms`;
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
        window.setTimeout(() => {
          (entry.target as HTMLElement).style.transitionDelay = '0ms';
        }, 1000);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const current = slides[slide];

  return (
    <div className="landing">
      <div className="landing-topbar">
        JIMUR · JUVENTUDE DA IGREJA METODISTA UNIDA DE REDENTOR{' '}
        <a href="#programas">Conheça a nossa programação <ArrowRight size={13} /></a>
      </div>

      <header className={`landing-header${scrolled ? ' is-scrolled' : ''}`}>
        <a href="#" className="brand">
          <img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" />
        </a>
        <button className="landing-menu" onClick={() => setMenu(!menu)} aria-label="Abrir menu">
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? 'is-open' : ''}>
          <a href="#sobre" onClick={() => setMenu(false)}>Sobre nós</a>
          <a href="#programas" onClick={() => setMenu(false)}>Programas</a>
          <a href="#impacto" onClick={() => setMenu(false)}>O nosso impacto</a>
          <a href="#galeria" onClick={() => setMenu(false)}>Galeria</a>
          <Link className="nav-login" to="/login">Área reservada <ArrowRight size={16} /></Link>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <img key={slide} className="hero-photo" src={current.image} alt="" />
          <div className="hero-shade" />
          <div key={`copy-${slide}`} className="hero-copy">
            <span className="eyebrow">{current.eyebrow}</span>
            <h1>{current.title}</h1>
            <p>{current.text}</p>
            <div className="hero-actions">
              <a className="btn btn-yellow" href="#sobre">Conheça a JIMUR <ArrowRight size={18} /></a>
              <a className="play-link" href="#galeria"><span><Play size={15} fill="currentColor" /></span> Ver momentos</a>
            </div>
          </div>
          <div className="hero-controls">
            <button onClick={() => setSlide((slide - 1 + slides.length) % slides.length)} aria-label="Anterior"><ChevronLeft /></button>
            <div className="hero-thumbs">
              {slides.map((item, i) => (
                <button key={i} aria-label={`Ver fotografia ${i + 1}`} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)}>
                  <img src={item.image} alt="" />
                </button>
              ))}
            </div>
            <button onClick={() => setSlide((slide + 1) % slides.length)} aria-label="Seguinte"><ChevronRight /></button>
          </div>
          <div className="hero-progress" key={`progress-${slide}`}><span /></div>
        </section>

        <div className="values-strip" aria-hidden="true">
          <div className="values-track">
            {[...values, ...values].map((value, index) => <span key={`${value}-${index}`}>{value}</span>)}
          </div>
        </div>

        <section className="intro section" id="sobre">
          <div className="intro-grid">
            <div>
              <span className="section-label">Quem somos</span>
              <h2>Uma juventude que vive a fé com alegria.</h2>
            </div>
            <div>
              <p className="lead">A JIMUR é a Juventude da Igreja Metodista Unida de Redentor. Somos uma comunidade de jovens e adolescentes reunidos pela fé, pelo amor e pelo compromisso com Cristo.</p>
              <a className="text-link" href="#programas">Descubra o nosso caminho <ArrowRight size={17} /></a>
            </div>
          </div>
          <div className="mission-cards">
            <article><span>01</span><h3>A nossa visão</h3><p>Ter uma juventude mais santificada, vivificada e comprometida com o alcance da vida eterna.</p></article>
            <article><span>02</span><h3>O nosso objectivo</h3><p>Mostrar aos jovens o valor de uma vida convertida a Cristo e de uma caminhada de santificação.</p></article>
            <article><span>03</span><h3>O nosso tema</h3><p>“Convertidos e Santificados, Prossigamos para o Alvo.”<br /><em>Filipenses 3:13-14</em></p></article>
          </div>
        </section>

        <section className="impact" id="impacto">
          <div className="section impact-inner">
            <div>
              <span className="section-label light">JIMUR em números</span>
              <h2>Quando caminhamos juntos, o impacto multiplica-se.</h2>
            </div>
            <div className="stats stats-pyramid">
              <div className="stat-total"><CountUp value={165} /><span>membros</span></div>
              <div><CountUp value={127} /><span>jovens regulares</span></div>
              <div><CountUp value={38} /><span>adolescentes</span></div>
            </div>
          </div>
        </section>

        <section className="section programmes" id="programas">
          <div className="section-heading">
            <div><span className="section-label">O que fazemos</span><h2>Há um lugar para cada talento.</h2></div>
            <p>Programas e grupos que nos ajudam a crescer em comunhão, conhecimento, serviço e missão.</p>
          </div>
          <div className="programme-grid">
            {programmes.map(([title, text], i) => (
              <article key={title}>
                <span className="programme-number">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                <ArrowRight className="programme-arrow" size={20} />
              </article>
            ))}
          </div>
        </section>

        <section className="section weekly-program">
          <div className="section-heading">
            <div><span className="section-label">Programa da juventude</span><h2>Uma semana para crescer juntos.</h2></div>
            <p>Encontros regulares de culto, estudo, ensaio, amizade e formação.</p>
          </div>
          <div className="schedule-card">
            {weeklyProgram.map(([day, activity, time], i) => (
              <article key={day}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div><b>{day}</b><h3>{activity}</h3></div>
                <strong>{time}</strong>
              </article>
            ))}
          </div>
        </section>

        <section className="groups-section">
          <div className="section">
            <div className="section-heading">
              <div><span className="section-label light">Nossos grupos</span><h2>Dons diferentes. Uma só missão.</h2></div>
              <p>A música, o teatro, a coreografia e o serviço expressam a criatividade da nossa juventude.</p>
            </div>
            <div className="groups-grid">
              {groups.map(([type, name], i) => (
                <article key={name}>
                  <span>0{i + 1}</span>
                  <h3>{type}</h3>
                  <p>{name}</p>
                  <ArrowRight size={18} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="quote-section">
          <div className="quote-image"><img src="/images/gallery-3.jpeg" alt="Jovens da JIMUR reunidos" /></div>
          <div className="quote-content">
            <Quote size={38} />
            <blockquote>“Prossigo para o alvo, pelo prémio da soberana vocação de Deus em Cristo Jesus.”</blockquote>
            <p>— Filipenses 3:14</p>
            <a className="btn btn-green" href="#galeria">Ver a nossa história <ArrowRight size={18} /></a>
          </div>
        </section>

        <section className="section gallery-section" id="galeria">
          <div className="section-heading">
            <div><span className="section-label">Momentos JIMUR</span><h2>Uma história feita de pessoas.</h2></div>
            <p>Celebramos cada encontro, cada serviço e cada passo dado em conjunto.</p>
          </div>
          <div className="gallery-grid">
            {gallery.slice(0, 5).map((image, i) => (
              <img key={image} className={`gallery-${i + 1}`} src={image} alt="Momento da comunidade JIMUR" />
            ))}
          </div>
          <Link className="gallery-toggle" to="/galeria">Ver mais fotografias <ArrowRight size={16} /></Link>
        </section>

        <section className="testimonials">
          <div className="section">
            <div className="section-heading">
              <div><span className="section-label">A nossa comunidade</span><h2>Vidas reunidas pelo mesmo propósito.</h2></div>
              <p>Na JIMUR, cada pessoa encontra espaço para servir, aprender e caminhar com outros.</p>
            </div>
            <div className="testimonial-grid">
              {['A fé que partilhamos torna-nos mais fortes e comprometidos.', 'Crescemos quando aprendemos a servir uns aos outros.', 'A nossa juventude tem voz, talento e um lugar para florescer.'].map((text, i) => (
                <article key={text}>
                  <Quote size={25} />
                  <p>“{text}”</p>
                  <div>
                    <span className="avatar">{['J', 'M', 'R'][i]}</span>
                    <span><b>Comunidade JIMUR</b><small>Juventude Metodista Unida de Redentor</small></span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section events">
          <div className="section-heading">
            <div><span className="section-label">Caminhos de encontro</span><h2>Participe nos nossos programas.</h2></div>
            <p>Momentos de comunhão, formação e serviço que fazem parte da vida da JIMUR.</p>
          </div>
          <div className="event-grid">
            {[['/images/hero-2.jpeg', 'Encontro de Gerações'], ['/images/hero-3.jpeg', 'JIMUR Academic'], ['/images/gallery-2.jpeg', 'Discipulado']].map(([image, title], i) => (
              <article key={title}>
                <img src={image} alt="" />
                <span className="event-badge">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>Um espaço para crescer em fé, conhecimento e comunhão.</p>
                  <a href="#programas">Conhecer programa <ArrowRight size={15} /></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="team-section">
          <div className="section">
            <div className="section-heading">
              <div><span className="section-label light">Corpo Executivo da JIMUR</span><h2>Uma liderança ao serviço da juventude.</h2></div>
              <p>Conheça o Corpo Executivo da Juventude da Igreja Metodista Unida de Redentor.</p>
            </div>
            <div className="executive-photo"><img src="/images/Executivo.jpeg" alt="Corpo Executivo da JIMUR" /></div>
            <div className="team-grid executive-grid">
              {[['Director Geral', 'Domingos Nicolau'], ['Tesoureira', 'Taciana Pilartes'], ['Secretário Executivo', 'Ebenezer Cangondo'], ['Vice-Director', 'Bruno da Costa']].map(([role, name]) => (
                <article key={role}>
                  <span className="executive-role">{role}</span>
                  <b>{name}</b>
                  <span>Corpo Executivo</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta">
          <div>
            <span className="section-label light">Faça parte</span>
            <h2>O melhor lugar para se estar é junto.</h2>
            <p>Venha caminhar connosco e descobrir o seu lugar na JIMUR.</p>
          </div>
          <a className="btn btn-yellow" href="#sobre">Saber mais <ArrowRight size={18} /></a>
        </section>

        <section className="section news">
          <div className="section-heading">
            <div><span className="section-label">Da nossa vida</span><h2>Notícias e conteúdos.</h2></div>
            <p>Conheça os temas, projectos e momentos que marcam a nossa caminhada.</p>
          </div>
          <div className="news-grid">
            {[['/images/gallery-1.jpeg', 'Uma juventude comprometida com o alvo'], ['/images/gallery-5.jpeg', 'Comunhão que fortalece a caminhada'], ['/images/gallery-4.jpeg', 'Servir, aprender e crescer juntos']].map(([image, title]) => (
              <article key={title}>
                <img src={image} alt="" />
                <small>JIMUR · Comunidade</small>
                <h3>{title}</h3>
                <a href="#sobre">Ler mais <ArrowRight size={15} /></a>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-brand">
          <a className="brand" href="#">
            <img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" />
          </a>
          <p>Juventude da Igreja Metodista Unida de Redentor.</p>
        </div>
        <div className="footer-links">
          <div>
            <b>Explorar</b>
            <a href="#sobre">Sobre nós</a>
            <a href="#programas">Programas</a>
            <a href="#galeria">Galeria</a>
          </div>
          <div>
            <b>Contactos</b>
            <a href="mailto:jimur.redentor@gmail.com">jimur.redentor@gmail.com <Mail size={14} /></a>
            <a href="https://web.facebook.com/jimur.redentor" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.youtube.com/@JIMUR-REDENTOR" target="_blank" rel="noreferrer">YouTube</a>
            <span>Redentor, Angola</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} JIMUR. Todos os direitos reservados.</span>
          <div>
            <a href="https://web.facebook.com/jimur.redentor" target="_blank" rel="noreferrer" aria-label="Facebook">Facebook</a>
            <a href="https://www.youtube.com/@JIMUR-REDENTOR" target="_blank" rel="noreferrer" aria-label="YouTube">YouTube</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
