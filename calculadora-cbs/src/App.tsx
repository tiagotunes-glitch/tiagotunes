import { useEffect, useState } from 'react'
import { ApiError, FASE_ALIQUOTAS_NOMINAIS, calcular, listCst, listCstIs, listMunicipios, listUfs, versao } from './api.ts'
import ItemEditor from './components/ItemEditor.tsx'
import ResultView from './components/ResultView.tsx'
import { num } from './format.ts'
import type { Aliquotas, Cst, ItemForm, Municipio, ProblemJson, Resultado, Uf } from './types.ts'

const input = 'w-full rounded bg-slate-800 border border-slate-600 px-2 py-1.5 text-sm focus:outline-none focus:border-sky-400'
const label = 'block text-xs text-slate-400 mb-1'
let seq = 0
const novoItem = (): ItemForm => ({ key: ++seq, tipo: 'ncm', codigo: '', cst: '', cClassTrib: '', baseCalculo: '', quantidade: '1', unidade: 'UN', usaIS: false, isCst: '', isClassTrib: '', isBase: '', isQuantidade: '1', isUnidade: 'UN' })
const hoje = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const [ufs, setUfs] = useState<Uf[]>([])
  const [municipios, setMunicipios] = useState<Municipio[]>([])
  const [uf, setUf] = useState('SC')
  const [municipio, setMunicipio] = useState('')
  const [data, setData] = useState(hoje())
  const [tpDoc, setTpDoc] = useState('')
  const [itens, setItens] = useState<ItemForm[]>([novoItem()])
  const [aliq, setAliq] = useState<Aliquotas>({ cbs: '', ibsEstadual: '', ibsMunicipal: '' })
  const [cst, setCst] = useState<Cst[]>([])
  const [cstIs, setCstIs] = useState<Cst[]>([])
  const [info, setInfo] = useState('')
  const [erro, setErro] = useState<ProblemJson | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [res, setRes] = useState<Resultado | null>(null)

  useEffect(() => {
    listUfs().then(setUfs).catch((e: Error) => setErro({ title: 'Não foi possível carregar as UFs', detail: e.message }))
    versao().then((v) => setInfo(`API ${v.versaoApp} · base ${v.versaoDb} (${v.dataVersaoDb}) · ambiente ${v.ambiente}`)).catch(() => {})
  }, [])
  useEffect(() => {
    listMunicipios(uf).then(setMunicipios).catch(() => setMunicipios([]))
  }, [uf])
  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return
    const ac = new AbortController()
    listCst(data, ac.signal).then(setCst).catch(() => {})
    listCstIs(data, ac.signal).then(setCstIs).catch(() => {})
    return () => ac.abort()
  }, [data])

  const exigeAliq = data >= FASE_ALIQUOTAS_NOMINAIS
  const patch = (key: number, p: Partial<ItemForm>) => setItens((l) => l.map((i) => (i.key === key ? { ...i, ...p } : i)))

  function validar(): string | null {
    if (!municipio) return 'Selecione o município.'
    if (exigeAliq && ![aliq.cbs, aliq.ibsEstadual, aliq.ibsMunicipal].every((v) => num(v) !== undefined)) return 'Para fato gerador a partir de 01/01/2027 a API exige as alíquotas nominais (CBS, IBS estadual e IBS municipal).'
    for (const [i, it] of itens.entries()) {
      const d = it.codigo.replace(/\D/g, '')
      if (d.length !== (it.tipo === 'ncm' ? 8 : 9)) return `Item ${i + 1}: ${it.tipo.toUpperCase()} deve ter ${it.tipo === 'ncm' ? 8 : 9} dígitos.`
      if (!it.cst || !it.cClassTrib) return `Item ${i + 1}: informe CST e cClassTrib.`
      if (num(it.baseCalculo) === undefined) return `Item ${i + 1}: informe a base de cálculo.`
      if (it.usaIS && (!it.isCst || !it.isClassTrib || num(it.isBase) === undefined)) return `Item ${i + 1}: complete os dados do Imposto Seletivo.`
    }
    return null
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const v = validar()
    if (v) { setErro({ title: 'Verifique o formulário', detail: v }); return }
    setErro(null); setRes(null); setCarregando(true)
    try {
      setRes(await calcular({ data, municipio: Number(municipio), uf, tpDoc, itens, aliquotas: aliq }))
    } catch (err) {
      setErro(err instanceof ApiError ? err.problem : { title: 'Falha de rede', detail: (err as Error).message })
    } finally { setCarregando(false) }
  }

  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Calculadora CBS / IBS</h1>
        <p className="text-sm text-slate-400">Cliente não oficial da API piloto da Calculadora de Consumo (Receita Federal) — endpoint <code>/calculadora/regime-geral</code>. Resultado de simulação, sem valor fiscal.</p>
        {info && <p className="text-xs text-slate-500 mt-1">{info}</p>}
      </header>
      <form onSubmit={enviar} className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><span className={label}>Data do fato gerador</span><input type="date" className={input} value={data} onChange={(e) => setData(e.target.value)} /></div>
          <div><span className={label}>UF</span>
            <select className={input} value={uf} onChange={(e) => { setUf(e.target.value); setMunicipio('') }}>{ufs.map((u) => <option key={u.sigla} value={u.sigla}>{u.sigla} — {u.nome}</option>)}</select></div>
          <div className="col-span-2"><span className={label}>Município</span>
            <select className={input} value={municipio} onChange={(e) => setMunicipio(e.target.value)}><option value="">Selecione…</option>{municipios.map((m) => <option key={m.codigo} value={m.codigo}>{m.nome}</option>)}</select></div>
          <div><span className={label}>Modelo do DF-e (opcional)</span>
            <select className={input} value={tpDoc} onChange={(e) => setTpDoc(e.target.value)}><option value="">—</option><option value="55">55 — NF-e</option><option value="65">65 — NFC-e</option></select></div>
        </div>
        {exigeAliq && (
          <div className="rounded border border-amber-600 p-3 space-y-2">
            <p className="text-xs text-amber-300">Fato gerador a partir de 01/01/2027: a API exige alíquotas nominais informadas por você (%). Valores livres de premissa — não são oficiais.</p>
            <div className="grid grid-cols-3 gap-3">
              {([['cbs', 'CBS %'], ['ibsEstadual', 'IBS estadual %'], ['ibsMunicipal', 'IBS municipal %']] as const).map(([k, t]) => (
                <div key={k}><span className={label}>{t}</span><input className={input} inputMode="decimal" value={aliq[k]} onChange={(e) => setAliq({ ...aliq, [k]: e.target.value })} /></div>
              ))}
            </div>
          </div>
        )}
        {itens.map((it, i) => (
          <ItemEditor key={it.key} item={it} n={i + 1} data={data} cst={cst} cstIs={cstIs} canRemove={itens.length > 1}
            onChange={(p) => patch(it.key, p)} onRemove={() => setItens((l) => l.filter((x) => x.key !== it.key))} />
        ))}
        <div className="flex gap-3">
          <button type="button" onClick={() => setItens((l) => [...l, novoItem()])} className="rounded bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600">+ Adicionar item</button>
          <button disabled={carregando} className="rounded bg-sky-600 px-4 py-2 text-sm font-semibold hover:bg-sky-500 disabled:opacity-50">{carregando ? 'Calculando…' : 'Calcular'}</button>
        </div>
      </form>
      {erro && (
        <div role="alert" className="rounded border border-rose-500 bg-rose-950/50 p-3 text-sm">
          <b>{erro.title ?? 'Erro'}</b>{erro.detail && <p className="mt-1">{erro.detail}</p>}
        </div>
      )}
      {res && <ResultView r={res} />}
    </main>
  )
}
