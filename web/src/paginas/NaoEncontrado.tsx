import { Link } from 'react-router-dom'

export function NaoEncontrado({ mensagem = 'Página não encontrada', voltarPara = '/inicio', rotuloVoltar = 'Voltar ao início' }: { mensagem?: string; voltarPara?: string; rotuloVoltar?: string }) {
  return (
    <div className="cartao flex flex-col items-start gap-3 p-8">
      <h1 className="text-xl font-semibold">{mensagem}</h1>
      <Link className="botao" to={voltarPara}>
        {rotuloVoltar}
      </Link>
    </div>
  )
}
