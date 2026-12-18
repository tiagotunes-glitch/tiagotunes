export interface Uf { codigo: number; nome: string; sigla: string }
export interface Municipio { codigo: number; nome: string }
export interface ClassTrib { codigo: string; descricao: string }
export interface Cst { codigo: string; descricao: string; classificacoesTributarias: ClassTrib[] }

export interface ItemForm {
  key: number
  tipo: 'ncm' | 'nbs'
  codigo: string
  cst: string
  cClassTrib: string
  baseCalculo: string
  quantidade: string
  unidade: string
  usaIS: boolean
  isCst: string
  isClassTrib: string
  isBase: string
  isQuantidade: string
  isUnidade: string
}

export interface Aliquotas { cbs: string; ibsEstadual: string; ibsMunicipal: string }

export interface ProblemJson { title?: string; detail?: string; status?: number; type?: string }

// Resposta (ROCDomain) — somente os campos exibidos; o JSON bruto também é mostrado.
export interface Grupo { vBC?: string; vIBS?: string; gIBSUF?: { pIBSUF?: string; vIBSUF?: string }; gIBSMun?: { pIBSMun?: string; vIBSMun?: string }; gCBS?: { pCBS?: string; vCBS?: string }; memoriaCalculo?: { cbs?: string; ibsUF?: string; ibsMun?: string } }
export interface Objeto { nObj: number; calculoSimulado?: boolean; tribCalc?: { IBSCBS?: { CST?: string; cClassTrib?: string; gIBSCBS?: Grupo }; IS?: Record<string, unknown> } }
export interface Resposta {
  objetos?: Objeto[]
  total?: { tribCalc?: { IBSCBSTot?: { vBCIBSCBS?: string; gIBS?: { vIBS?: string; gIBSUF?: { vIBSUF?: string }; gIBSMun?: { vIBSMun?: string } }; gCBS?: { vCBS?: string } }; ISTot?: { vIS?: string } } }
}
export interface Resultado { dados: Resposta; avisoSimulado: string | null }
