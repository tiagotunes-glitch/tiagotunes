import { useEffect, useState } from 'react'
import { descricaoCodigo } from '../api.ts'
import type { Cst, ItemForm } from '../types.ts'

const input = 'w-full rounded bg-slate-800 border border-slate-600 px-2 py-1.5 text-sm focus:outline-none focus:border-sky-400'
const label = 'block text-xs text-slate-400 mb-1'

function CstSelect({ cst, cls, lista, onCst, onCls }: { cst: string; cls: string; lista: Cst[]; onCst: (v: string) => void; onCls: (v: string) => void }) {
  const atual = lista.find((c) => c.codigo === cst)
  return (
    <>
      <div>
        <span className={label}>CST</span>
        <select className={input} value={cst} onChange={(e) => { onCst(e.target.value); onCls('') }}>
          <option value="">Selecione…</option>
          {lista.map((c) => <option key={c.codigo} value={c.codigo}>{c.codigo} — {c.descricao}</option>)}
        </select>
      </div>
      <div>
        <span className={label}>cClassTrib</span>
        <select className={input} value={cls} onChange={(e) => onCls(e.target.value)} disabled={!atual}>
          <option value="">Selecione…</option>
          {atual?.classificacoesTributarias.map((c) => <option key={c.codigo} value={c.codigo}>{c.codigo} — {c.descricao}</option>)}
        </select>
      </div>
    </>
  )
}

export default function ItemEditor({ item, n, data, cst, cstIs, onChange, onRemove, canRemove }: {
  item: ItemForm; n: number; data: string; cst: Cst[]; cstIs: Cst[]
  onChange: (p: Partial<ItemForm>) => void; onRemove: () => void; canRemove: boolean
}) {
  const [desc, setDesc] = useState<string>('')
  const cod = item.codigo.replace(/\D/g, '')
  const completo = item.tipo === 'ncm' ? cod.length === 8 : cod.length === 9

  useEffect(() => {
    if (!completo) return
    let vivo = true
    descricaoCodigo(item.tipo, cod, data).then((d) => vivo && setDesc(d.item ?? d.subitem ?? 'Código encontrado')).catch(() => vivo && setDesc('⚠ Código não encontrado na data informada'))
    return () => { vivo = false }
  }, [item.tipo, cod, completo, data])

  return (
    <fieldset className="rounded-lg border border-slate-700 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <legend className="text-sm font-semibold text-sky-300">Item {n}</legend>
        {canRemove && <button type="button" onClick={onRemove} className="text-xs text-rose-400 hover:underline">remover</button>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <span className={label}>Tipo</span>
          <select className={input} value={item.tipo} onChange={(e) => onChange({ tipo: e.target.value as 'ncm' | 'nbs', codigo: '' })}>
            <option value="ncm">Mercadoria (NCM)</option>
            <option value="nbs">Serviço (NBS)</option>
          </select>
        </div>
        <div>
          <span className={label}>{item.tipo === 'ncm' ? 'NCM (8 dígitos)' : 'NBS (9 dígitos)'}</span>
          <input className={input} inputMode="numeric" value={item.codigo} onChange={(e) => { setDesc(''); onChange({ codigo: e.target.value }) }} />
        </div>
        <div>
          <span className={label}>Base de cálculo (R$)</span>
          <input className={input} inputMode="decimal" value={item.baseCalculo} onChange={(e) => onChange({ baseCalculo: e.target.value })} placeholder="1.000,00" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><span className={label}>Qtd.</span><input className={input} inputMode="decimal" value={item.quantidade} onChange={(e) => onChange({ quantidade: e.target.value })} /></div>
          <div><span className={label}>Unid.</span><input className={input} value={item.unidade} onChange={(e) => onChange({ unidade: e.target.value })} placeholder="UN" /></div>
        </div>
      </div>
      {desc && <p className="text-xs text-slate-400">{desc}</p>}
      <div className="grid md:grid-cols-2 gap-3">
        <CstSelect cst={item.cst} cls={item.cClassTrib} lista={cst} onCst={(v) => onChange({ cst: v })} onCls={(v) => onChange({ cClassTrib: v })} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={item.usaIS} onChange={(e) => onChange({ usaIS: e.target.checked })} />
        Informar Imposto Seletivo (obrigatório para NCM/NBS sujeitos ao IS)
      </label>
      {item.usaIS && (
        <div className="grid md:grid-cols-2 gap-3 border-l-2 border-amber-500 pl-3">
          <CstSelect cst={item.isCst} cls={item.isClassTrib} lista={cstIs} onCst={(v) => onChange({ isCst: v })} onCls={(v) => onChange({ isClassTrib: v })} />
          <div><span className={label}>Base de cálculo do IS (R$)</span><input className={input} inputMode="decimal" value={item.isBase} onChange={(e) => onChange({ isBase: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><span className={label}>Qtd. IS</span><input className={input} inputMode="decimal" value={item.isQuantidade} onChange={(e) => onChange({ isQuantidade: e.target.value })} /></div>
            <div><span className={label}>Unid. IS</span><input className={input} value={item.isUnidade} onChange={(e) => onChange({ isUnidade: e.target.value })} /></div>
          </div>
        </div>
      )}
    </fieldset>
  )
}
