import { useState } from 'react'

interface Props {
  valor: number | undefined
  rotulo: string
  className?: string
  placeholder?: string
  /** Aceita sinal de menos (padrão: sim). */
  negativo?: boolean
  /** Máximo de caracteres digitados (padrão: 4). */
  digitos?: number
  /** Vazio vira `undefined` (padrão) ou é ignorado (campos que sempre têm número). */
  obrigatorio?: boolean
  readOnly?: boolean
  onMudar: (v: number | undefined) => void
}

/**
 * Campo numérico da ficha: teclado numérico, seleciona tudo ao tocar e normaliza ao sair do campo.
 * Guarda um rascunho enquanto digita (ex.: "-" sozinho) para não brigar com o valor salvo.
 */
export function CampoNumero({ valor, rotulo, className = '', placeholder, negativo = true, digitos = 4, obrigatorio, readOnly, onMudar }: Props) {
  const [rascunho, setRascunho] = useState<string | null>(null)
  const filtro = negativo ? /[^\d-]/g : /[^\d]/g
  return (
    <input
      className={className}
      inputMode="numeric"
      enterKeyHint="done"
      aria-label={rotulo}
      placeholder={placeholder}
      readOnly={readOnly}
      tabIndex={readOnly ? -1 : undefined}
      value={rascunho ?? (valor === undefined ? '' : String(valor))}
      onFocus={(e) => !readOnly && e.currentTarget.select()}
      onChange={(e) => {
        const t = e.target.value.replace(filtro, '').slice(0, digitos)
        setRascunho(t)
        if (t === '') {
          if (!obrigatorio) onMudar(undefined)
        } else if (/^-?\d+$/.test(t)) onMudar(parseInt(t, 10))
      }}
      onBlur={() => setRascunho(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}
