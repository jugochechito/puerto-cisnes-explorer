import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TreePine, Ship, UtensilsCrossed, Camera, ArrowRight } from "lucide-react";
import heroImg from "@/assets/hero-cisnes.jpg";

const features = [
  { icon: UtensilsCrossed, title: "Comercio Local", desc: "Restaurantes, tiendas y sabores patagónicos", to: "/comercio" },
  { icon: Ship, title: "Transporte", desc: "Conexiones terrestres y marítimas", to: "/transporte" },
  { icon: TreePine, title: "Experiencias", desc: "Trekking, pesca y paseos en lancha", to: "/experiencias" },
  { icon: Camera, title: "Galería", desc: "Comparte tus mejores momentos", to: "/galeria" },
];

export default function Index() {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <img
          src={heroImg}
          alt="Vista aérea de Puerto Cisnes, Patagonia"
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-forest/50" />
        <div className="relative z-10 text-center px-4 max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-4 leading-tight"
          >
            Puerto Cisnes
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-primary-foreground/90 mb-8 font-body"
          >
            Descubre la Patagonia en su estado más puro. Naturaleza, aventura y cultura en la Región de Aysén.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Link
              to="/experiencias"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
            >
              Explorar <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="section-padding">
        <div className="container-narrow">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-4">
            ¿Qué encontrarás?
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
            Todo lo que necesitas para planificar tu visita a Puerto Cisnes
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  to={f.to}
                  className="block bg-card border border-border rounded-lg p-6 text-center hover:shadow-md transition-shadow group"
                >
                  <f.icon className="w-10 h-10 mx-auto mb-4 text-primary group-hover:scale-110 transition-transform" />
                  <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
