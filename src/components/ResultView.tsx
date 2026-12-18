import { useState } from 'react'
import { AVISOS_SIMULADO } from '../api.ts'
import { brl, pct } from '../format.ts'
import type { Resultado } from '../types.ts'

function csv(r: Resultado) {
  const linhas = [['item', 'CST', 'cClassTrib', 'base', 'aliq CBS', 'CBS', 'aliq IBS UF', 'IBS UF', 'aliq IBS Mun', 'IBS Mun', 'simulado']]
  for (const o of r.dados.objetos ?? []) {
    const t = o.tribCalc?.IBSCBS, g = t?.gIBSCBS
    linhas.push([o.nObj, t?.CST, t?.cClassTrib, g?.vBC, g?.gCBS?.pCBS, g?.gCBS?.vCBS, g?.gIBSUF?.pIBSUF, g?.gIBSUF?.vIBSUF, g?.gIBSMun?.pIBSMun, g?.gIBSMun?.vIBSMun, o.calculoSimulado ? 'sim' : 'não'].map((x) => String(x ?? '').replace('.', ',')))
  }
  return '\uFEFF' + linhas.map((l) => l.join(';')).join('\n')
}

export default function ResultView({ r }: { r: Resultado }) {
  const [bruto, setBruto] = useState(false)
  const tot = r.dados.total?.tribCalc?.IBSCBSTot
  const simulado = r.avisoSimulado || r.dados.objetos?.some((o) => o.calculoSimulado)
  const baixar = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv(r)], { type: 'text/csv;charset=utf-8' }))
    a.download = 'calculo-cbs-ibs.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const th = 'px-2 py-1.5 text-right font-medium text-slate-400'
  const td = 'px-2 py-1.5 text-right tabular-nums'
  return (
    <section className="space-y-4">
      {simulado && (
        <div className="rounded border border-amber-500 bg-amber-950/50 p-3 text-sm text-amber-200">
          <b>Dados simulados — não use como valor oficial.</b>{' '}
          {r.avisoSimulado ? AVISOS_SIMULADO[r.avisoSimulado] ?? `Código de aviso ${r.avisoSimulado}.` : 'Ao menos um item foi calculado com parâmetros simulados (calculoSimulado = true).'}
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[['Base IBS/CBS', tot?.vBCIBSCBS], ['CBS', tot?.gCBS?.vCBS], ['IBS (UF + Mun.)', tot?.gIBS?.vIBS], ['IS', r.dados.total?.tribCalc?.ISTot?.vIS]].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-slate-800 p-3"><div className="text-xs text-slate-400">{k}</div><div className="text-lg font-semibold tabular-nums">{brl(v)}</div></div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-sm">
          <thead><tr><th className={th + ' text-left'}>Item</th><th className={th}>CST / cClassTrib</th><th className={th}>Base</th><th className={th}>CBS</th><th className={th}>IBS UF</th><th className={th}>IBS Mun.</th></tr></thead>
          <tbody>
            {r.dados.objetos?.map((o) => {
              const t = o.tribCalc?.IBSCBS, g = t?.gIBSCBS
              return (
                <tr key={o.nObj} className="border-t border-slate-700 align-top">
                  <td className="px-2 py-1.5">{o.nObj}</td>
                  <td className={td}>{t?.CST} / {t?.cClassTrib}</td>
                  <td className={td}>{brl(g?.vBC)}</td>
                  <td className={td}>{brl(g?.gCBS?.vCBS)}<div className="text-xs text-slate-400">{pct(g?.gCBS?.pCBS)}</div></td>
                  <td className={td}>{brl(g?.gIBSUF?.vIBSUF)}<div className="text-xs text-slate-400">{pct(g?.gIBSUF?.pIBSUF)}</div></td>
                  <td className={td}>{brl(g?.gIBSMun?.vIBSMun)}<div className="text-xs text-slate-400">{pct(g?.gIBSMun?.pIBSMun)}</div></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {r.dados.objetos?.map((o) => o.tribCalc?.IBSCBS?.gIBSCBS?.memoriaCalculo && (
        <details key={o.nObj} className="text-sm text-slate-300">
          <summary className="cursor-pointer">Memória de cálculo — item {o.nObj}</summary>
          <ul className="mt-2 list-disc pl-5 space-y-1">{Object.entries(o.tribCalc!.IBSCBS!.gIBSCBS!.memoriaCalculo!).map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}</ul>
        </details>
      ))}
      <div className="flex gap-3 text-sm">
        <button onClick={baixar} className="rounded bg-slate-700 px-3 py-1.5 hover:bg-slate-600">Baixar CSV</button>
        <button onClick={() => setBruto(!bruto)} className="rounded bg-slate-700 px-3 py-1.5 hover:bg-slate-600">{bruto ? 'Ocultar' : 'Ver'} JSON bruto</button>
      </div>
      {bruto && <pre className="max-h-96 overflow-auto rounded bg-slate-950 p-3 text-xs">{JSON.stringify(r.dados, null, 2)}</pre>}
    </section>
  )
}
