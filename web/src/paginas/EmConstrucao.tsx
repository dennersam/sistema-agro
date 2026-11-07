export function EmConstrucao({ titulo }: { titulo: string }) {
  return (
    <div className="cartao p-8">
      <h1 className="text-xl font-semibold">{titulo}</h1>
      <p className="mt-2 text-suave">Em construção.</p>
    </div>
  )
}
