import type { Aliquotas, Cst, ItemForm, Municipio, ProblemJson, Resultado, Uf } from './types.ts'
import { num } from './format.ts'

const BASE = '/rfb-api/calculadora'

export class ApiError extends Error {
  problem: ProblemJson
  constructor(problem: ProblemJson) {
    super(problem.detail ?? problem.title ?? 'Erro na API')
    this.problem = problem
  }
}

async function parse(res: Response) {
  const text = await res.text()
  let body: unknown = null
  try { body = text ? JSON.parse(text) : null } catch { /* corpo não-JSON */ }
  if (!res.ok) throw new ApiError((body as ProblemJson) ?? { title: `HTTP ${res.status}`, detail: text.slice(0, 300) })
  return body
}
const get = async <T,>(path: string, signal?: AbortSignal) => (await parse(await fetch(BASE + path, { signal }))) as T

export const listUfs = () => get<Uf[]>('/dados-abertos/ufs')
export const listMunicipios = (uf: string) => get<Municipio[]>(`/dados-abertos/ufs/municipios?siglaUf=${uf}`)
export const listCst = (data: string, signal?: AbortSignal) => get<Cst[]>(`/dados-abertos/situacoes-tributarias/cbs-ibs?data=${data}`, signal)
export const listCstIs = (data: string, signal?: AbortSignal) => get<Cst[]>(`/dados-abertos/situacoes-tributarias/is?data=${data}`, signal)
export const versao = () => get<{ versaoApp: string; versaoDb: string; dataVersaoDb: string; ambiente: string }>('/dados-abertos/versao')
export const descricaoCodigo = (tipo: 'ncm' | 'nbs', codigo: string, data: string) =>
  get<{ item?: string; subitem?: string; capitulo?: string }>(`/dados-abertos/${tipo}?${tipo}=${codigo}&data=${data}`)

export const FASE_ALIQUOTAS_NOMINAIS = '2027-01-01'

export async function calcular(p: { data: string; municipio: number; uf: string; tpDoc?: string; itens: ItemForm[]; aliquotas: Aliquotas }): Promise<Resultado> {
  const exigeAliq = p.data >= FASE_ALIQUOTAS_NOMINAIS
  const aliquotasNominais = exigeAliq
    ? { cbs: num(p.aliquotas.cbs), ibsEstadual: num(p.aliquotas.ibsEstadual), ibsMunicipal: num(p.aliquotas.ibsMunicipal) }
    : undefined
  const body = {
    id: crypto.randomUUID().replace(/-/g, ''),
    versao: '0.0.1',
    dhFatoGerador: `${p.data}T12:00:00-03:00`,
    municipio: p.municipio,
    uf: p.uf,
    ...(p.tpDoc ? { tpDoc: Number(p.tpDoc) } : {}),
    itens: p.itens.map((i, idx) => ({
      numero: idx + 1,
      [i.tipo]: i.codigo.replace(/\D/g, ''),
      cst: i.cst,
      cClassTrib: i.cClassTrib,
      baseCalculo: num(i.baseCalculo),
      quantidade: num(i.quantidade),
      unidade: i.unidade || undefined,
      ...(i.usaIS ? { impostoSeletivo: { cst: i.isCst, cClassTrib: i.isClassTrib, baseCalculo: num(i.isBase), quantidade: num(i.isQuantidade), unidade: i.isUnidade || undefined } } : {}),
      ...(aliquotasNominais ? { aliquotasNominais } : {}),
    })),
  }
  const res = await fetch(`${BASE}/regime-geral`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const dados = (await parse(res)) as Resultado['dados']
  return { dados, avisoSimulado: res.headers.get('x-warning-dados-simulados') }
}

export const AVISOS_SIMULADO: Record<string, string> = {
  '1': 'Alíquotas da CBS e do IBS ainda não definidas em lei.',
  '2': 'Alíquotas da CBS e do IBS e redutor em Compras Governamentais ainda não definidos em lei.',
  '3': 'Alíquotas da CBS e do IBS, alíquotas e classificações tributárias do IS ainda não definidos em lei.',
  '4': 'Alíquotas da CBS e do IBS, redutor em Compras Governamentais (fictício), alíquotas e classificações do IS ainda não definidos em lei.',
  '5': 'Para o cClassTrib informado, a alíquota ainda não foi definida em lei.',
  '6': 'Alíquotas da CBS, do IBS e do IS informadas pelo usuário; redutor em Compras Governamentais não definido.',
}
