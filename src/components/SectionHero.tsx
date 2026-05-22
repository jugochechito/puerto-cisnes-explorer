import { motion } from "framer-motion";
import BackButton from "@/components/BackButton";

interface SectionHeroProps {
  title: string;
  subtitle?: string;
  imageUrl: string;
  backTo?: string;
  backLabel?: string;
  /** Background color the hero fades into. Default matches theme-cream pages. */
  fadeColor?: string;
}

export default function SectionHero({
  title,
  subtitle,
  imageUrl,
  backTo = "/",
  backLabel = "Volver al inicio",
  fadeColor = "#cdd0b8",
}: SectionHeroProps) {
  return (
    <div className="relative h-[42vh] md:h-[52vh] flex items-end overflow-hidden">
      <img
        src={imageUrl}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.45) 55%, ${fadeColor} 100%)`,
        }}
      />
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-10">
        <div className="mb-4">
          <BackButton label={backLabel} to={backTo} variant="inline" />
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-6xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/90 mt-2 max-w-2xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </div>
  );
}
