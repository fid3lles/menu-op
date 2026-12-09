import { SECOES_MENU, type SecaoMenu } from '@/data/secoesMenu'
import { Folha } from './Folha'

interface Props {
  secao: SecaoMenu
  onFechar: () => void
}

/** Provisório: as seções do menu em leque ainda não têm tela própria. */
export function SecaoFolha({ secao, onFechar }: Props) {
  const s = SECOES_MENU.find((x) => x.id === secao) ?? { nome: 'Seção' }
  return (
    <Folha rotulo={s.nome} className="op-menu-ficha" onFechar={onFechar}>
      <div className="titulo">{s.nome}</div>
      <p className="aviso">Esta seção da ficha ainda vai ser construída.</p>
    </Folha>
  )
}
