import { Link } from "react-router-dom";
import { Check, Camera, MessageSquareText, Search, PencilLine } from "lucide-react";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { precioFormateado } from "@/lib/membresia";
import Seo, { JsonLd } from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

const preguntas = [
  {
    pregunta: "¿Cómo promociono mi negocio en Puerto Cisnes?",
    respuesta: "Creando una cuenta gratis, activando la membresía mensual y completando tu ficha con fotos, descripción, horario y contacto. Tu negocio queda visible de inmediato en el buscador del sitio.",
  },
  {
    pregunta: "¿Cuánto cuesta aparecer en la guía?",
    respuesta: `La membresía cuesta ${precioFormateado()} CLP al mes, con pago seguro por Mercado Pago. Puedes cancelarla cuando quieras.`,
  },
  {
    pregunta: "¿Qué tipo de negocios pueden registrarse?",
    respuesta: "Restaurantes, cafeterías, hospedaje, almacenes, artesanía, arriendo de equipos, transporte y servicios turísticos como tours, kayak o pesca.",
  },
  {
    pregunta: "¿Puedo editar mi ficha después de publicarla?",
    respuesta: "Sí, puedes cambiar fotos, descripción, horario, carta y datos de contacto cuando quieras desde tu panel, sin límite de ediciones.",
  },
];

const beneficios = [
  { icon: Search, titulo: "Te encuentran al buscar", texto: "Si un turista busca “hamburguesas” o “cabañas”, tu local aparece, incluso por los platos de tu carta." },
  { icon: Camera, titulo: "Tus fotos, tu información", texto: "Sube fotos, cambia la descripción, el horario, el teléfono y la carta cuando quieras, desde el celular." },
  { icon: MessageSquareText, titulo: "Reseñas de clientes", texto: "Los turistas dejan su opinión con estrellas. Las buenas reseñas te suben en los resultados." },
];

const pasos = [
  { n: 1, titulo: "Crea tu cuenta", texto: "Con tu correo y una contraseña." },
  { n: 2, titulo: "Activa tu membresía", texto: "Pago mensual seguro con Mercado Pago." },
  { n: 3, titulo: "Completa tu ficha", texto: "Nombre, fotos, descripción, horario y carta." },
];

const incluye = [
  "Ficha propia con galería de fotos",
  "Carta o lista de productos con precios",
  "Botón directo a WhatsApp y teléfono",
  "Ubicación en el mapa",
  "Reseñas y calificación de turistas",
  "Edición ilimitada desde tu panel",
];

export default function ParaNegocios() {
  const [theme] = useGlassTheme();
  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Seo
        title="Promociona tu negocio en Puerto Cisnes"
        description="Crea tu ficha en la guía turística de Puerto Cisnes: te encuentran por WhatsApp los turistas que buscan dónde comer, dormir o qué hacer. Membresía mensual con Mercado Pago."
        path="/para-negocios"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: preguntas.map((p) => ({
            "@type": "Question",
            name: p.pregunta,
            acceptedAnswer: { "@type": "Answer", text: p.respuesta },
          })),
        }}
      />
      <Encabezado conBuscador={false} />

      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 pt-12 pb-8 text-center">
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-4">Muestra tu negocio a cada turista que llega a Puerto Cisnes</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Tu propia página en la guía turística del pueblo, que tú mismo administras.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/registro" className="rounded-full bg-primary text-primary-foreground font-semibold px-7 py-3 hover:opacity-90">
              Crear mi cuenta
            </Link>
            <Link to="/login" className="rounded-full bg-card ring-1 ring-black/10 font-semibold px-7 py-3 hover:ring-primary">
              Ya tengo cuenta
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-5">
          {beneficios.map((b) => (
            <div key={b.titulo} className="rounded-2xl bg-card ring-1 ring-black/5 shadow-sm p-6">
              <b.icon className="w-7 h-7 text-primary mb-3" aria-hidden="true" />
              <h2 className="font-heading text-xl font-bold mb-1.5">{b.titulo}</h2>
              <p className="text-muted-foreground">{b.texto}</p>
            </div>
          ))}
        </section>

        <section className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">Cómo funciona</h2>
            <ol className="space-y-5">
              {pasos.map((p) => (
                <li key={p.n} className="flex gap-4">
                  <span className="shrink-0 w-9 h-9 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center">{p.n}</span>
                  <div>
                    <h3 className="font-semibold text-lg">{p.titulo}</h3>
                    <p className="text-muted-foreground">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl bg-card ring-2 ring-primary shadow-md p-7">
            <p className="text-sm font-semibold text-primary mb-1">Membresía mensual</p>
            <p className="mb-5">
              <span className="font-heading text-4xl font-bold">{precioFormateado()}</span>
              <span className="text-muted-foreground"> CLP / mes</span>
            </p>
            <ul className="space-y-2.5 mb-7">
              {incluye.map((i) => (
                <li key={i} className="flex gap-2.5">
                  <Check className="w-5 h-5 text-primary shrink-0" aria-hidden="true" /> {i}
                </li>
              ))}
            </ul>
            <Link to="/registro" className="flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-semibold py-3 hover:opacity-90">
              <PencilLine className="w-4 h-4" aria-hidden="true" /> Empezar ahora
            </Link>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 py-10">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">Preguntas frecuentes</h2>
          <div className="space-y-5">
            {preguntas.map((p) => (
              <div key={p.pregunta} className="rounded-2xl bg-card ring-1 ring-black/5 p-5">
                <h3 className="font-semibold text-lg mb-1.5">{p.pregunta}</h3>
                <p className="text-muted-foreground">{p.respuesta}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PieDePagina />
    </div>
  );
}
