import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gallery } from './gallery.data';

export function GalleryPage() {
  const [selected, setSelected] = useState<number | null>(null);
  const image = selected === null ? null : gallery[selected];
  return <div className="public-gallery">
    <header className="public-gallery-header">
      <Link to="/" className="gallery-back"><ArrowLeft size={17} /> Voltar à página inicial</Link>
       <img src="/images/logo-jimur-transparent.png" alt="JIMUR Redentor" />
      <span>Galeria JIMUR</span>
    </header>
    <main className="public-gallery-main">
      <div className="public-gallery-intro"><span className="section-label">Momentos JIMUR</span><h1>A nossa história em imagens.</h1><p>Veja os encontros, programas e momentos vividos pela Juventude da Igreja Metodista Unida de Redentor.</p></div>
      <div className="public-gallery-grid">{gallery.map((src, index) => <button key={src} onClick={() => setSelected(index)} aria-label={`Abrir fotografia ${index + 1}`}><img src={src} alt="Momento da comunidade JIMUR" /><span>Ver fotografia</span></button>)}</div>
    </main>
    {image && <div className="gallery-lightbox" role="dialog" aria-modal="true" onClick={() => setSelected(null)}><button className="lightbox-close" onClick={() => setSelected(null)} aria-label="Fechar"><X /></button><button className="lightbox-prev" onClick={(e) => { e.stopPropagation(); setSelected((selected! - 1 + gallery.length) % gallery.length); }} aria-label="Anterior"><ChevronLeft /></button><img src={image} alt="Fotografia ampliada da JIMUR" onClick={(e) => e.stopPropagation()} /><button className="lightbox-next" onClick={(e) => { e.stopPropagation(); setSelected((selected! + 1) % gallery.length); }} aria-label="Seguinte"><ChevronRight /></button></div>}
  </div>;
}
