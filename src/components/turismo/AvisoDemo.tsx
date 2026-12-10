/** Solo aparece en desarrollo cuando la base de datos no respondió. */
export default function AvisoDemo() {
  return (
    <div className="max-w-6xl mx-auto px-4 pt-6">
      <p className="rounded-xl bg-amber-100 text-amber-900 text-sm px-4 py-3 ring-1 ring-amber-300">
        <strong>Modo de prueba:</strong> no se pudo conectar con la base de datos, así que se muestran lugares de ejemplo inventados.
      </p>
    </div>
  );
}
