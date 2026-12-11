import type { ReactNode } from "react";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { precioFormateado } from "@/lib/membresia";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

// Correo público de contacto para temas de privacidad y cuentas.
export const CORREO_CONTACTO = "contacto@puertocisnes.cl";
const ACTUALIZADO = "10 de diciembre de 2026";

function Plantilla({ titulo, path, children }: { titulo: string; path: string; children: ReactNode }) {
  const [theme] = useGlassTheme();
  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Seo title={titulo} description={`${titulo} de Puerto Cisnes Turismo (puertocisnes.cl).`} path={path} />
      <Encabezado conBuscador={false} />
      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 space-y-6 leading-relaxed [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-8 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">
          <header>
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">{titulo}</h1>
            <p className="text-sm text-muted-foreground">Última actualización: {ACTUALIZADO}</p>
          </header>
          {children}
        </article>
      </main>
      <PieDePagina />
    </div>
  );
}

const Correo = () => (
  <a href={`mailto:${CORREO_CONTACTO}`} className="text-primary underline">{CORREO_CONTACTO}</a>
);

export function Privacidad() {
  return (
    <Plantilla titulo="Política de privacidad" path="/privacidad">
      <p>
        Puerto Cisnes Turismo (puertocisnes.cl) es una guía turística de Puerto Cisnes, Región de Aysén, Chile.
        Aquí explicamos qué datos personales recopilamos, para qué los usamos y qué derechos tienes sobre ellos,
        conforme a la Ley N° 19.628 sobre protección de la vida privada.
      </p>

      <h2>Qué datos recopilamos</h2>
      <ul>
        <li><strong>Visitantes:</strong> puedes navegar y buscar sin crear una cuenta.</li>
        <li><strong>Reseñas:</strong> el nombre que escribas, tu calificación, tu comentario y las fotos que subas. Se publican después de ser revisadas.</li>
        <li><strong>Cuentas de negocios:</strong> correo electrónico, nombre, apellido, teléfono y la información de tu negocio (nombre, descripción, fotos, dirección, horario, carta y precios).</li>
        <li><strong>Inicio de sesión con Google:</strong> si lo usas, Google nos entrega tu nombre, tu correo y tu foto de perfil. No recibimos tu contraseña de Google.</li>
        <li><strong>Pagos:</strong> la membresía se paga con Mercado Pago. Guardamos el estado y el monto de tu suscripción, pero nunca los datos de tu tarjeta, que maneja directamente Mercado Pago.</li>
        <li><strong>Datos técnicos:</strong> tu navegador guarda la sesión iniciada para que no tengas que entrar cada vez.</li>
      </ul>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Mostrar los negocios, experiencias y servicios del pueblo, y las reseñas aprobadas.</li>
        <li>Permitir que cada dueño administre la página de su negocio.</li>
        <li>Gestionar la membresía mensual y avisarte sobre ella.</li>
        <li>Moderar reseñas y evitar abusos.</li>
      </ul>
      <p>No vendemos ni arrendamos tus datos personales, ni los usamos para publicidad de terceros.</p>

      <h2>Con quién se comparten</h2>
      <p>Solo con los servicios que necesitamos para que el sitio funcione:</p>
      <ul>
        <li><strong>Supabase:</strong> base de datos, cuentas de usuario y almacenamiento de fotos.</li>
        <li><strong>Cloudflare:</strong> publicación del sitio y seguridad.</li>
        <li><strong>Mercado Pago:</strong> cobro de la membresía.</li>
        <li><strong>Google:</strong> solo si eliges iniciar sesión con Google.</li>
      </ul>
      <p>La información que un negocio publica en su página (nombre, fotos, teléfono, dirección) es pública, porque ese es el propósito de la guía.</p>

      <h2>Cuánto tiempo los guardamos</h2>
      <p>Mientras tu cuenta esté activa. Si pides eliminarla, borramos tus datos personales y la página de tu negocio, salvo lo que debamos conservar por obligaciones legales o tributarias.</p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, rectificación, cancelación u oposición sobre tus datos personales, o que eliminemos tu cuenta o una reseña tuya,
        escribiendo a <Correo />. Responderemos en un plazo razonable.
      </p>

      <h2>Cambios</h2>
      <p>Si cambiamos esta política, publicaremos la nueva versión en esta misma página con su fecha de actualización.</p>
    </Plantilla>
  );
}

export function Terminos() {
  return (
    <Plantilla titulo="Términos y condiciones" path="/terminos">
      <p>
        Al usar puertocisnes.cl aceptas estos términos. Si no estás de acuerdo, por favor no uses el sitio.
      </p>

      <h2>El servicio</h2>
      <p>
        Puerto Cisnes Turismo es una guía de negocios, alojamientos, experiencias y servicios de Puerto Cisnes.
        La información de cada negocio la publica y mantiene su dueño. Hacemos lo posible para que sea correcta,
        pero no garantizamos precios, horarios ni disponibilidad: confírmalos directamente con cada negocio.
      </p>

      <h2>Reseñas</h2>
      <ul>
        <li>Las reseñas deben basarse en una experiencia real y ser respetuosas.</li>
        <li>No se permiten insultos, datos personales de terceros, publicidad ni contenido ilegal.</li>
        <li>Revisamos las reseñas antes de publicarlas y podemos rechazar o retirar las que no cumplan estas reglas.</li>
        <li>Al enviar fotos o comentarios, nos autorizas a mostrarlos en el sitio.</li>
      </ul>

      <h2>Cuentas de negocios</h2>
      <ul>
        <li>Debes entregar información verdadera y tener derecho a publicar las fotos y textos que subas.</li>
        <li>Eres responsable de lo que publicas y de mantener segura tu contraseña.</li>
        <li>Podemos suspender páginas con información falsa, engañosa o contraria a la ley.</li>
      </ul>

      <h2>Membresía</h2>
      <p>
        La página de un negocio requiere una membresía mensual de {precioFormateado()}, que se cobra automáticamente
        cada mes a través de Mercado Pago. Puedes cancelar la suscripción desde tu cuenta de Mercado Pago; la cancelación
        detiene los cobros siguientes, sin reembolso del mes en curso. Si cambiamos el precio, te avisaremos antes de que se aplique.
      </p>

      <h2>Responsabilidad</h2>
      <p>
        No somos parte de los acuerdos entre turistas y negocios. Cualquier reclamo sobre un producto o servicio
        debe hacerse al negocio correspondiente.
      </p>

      <h2>Contacto</h2>
      <p>Para cualquier consulta sobre estos términos, escríbenos a <Correo />.</p>
    </Plantilla>
  );
}
