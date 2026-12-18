// Configuração compartilhada do proxy. A API da Receita NÃO envia cabeçalhos CORS,
// então o navegador só consegue chamá-la através de um servidor intermediário.
export const API_ORIGIN = 'https://piloto-cbs.tributos.gov.br'
export const API_BASE_PATH = '/servico/calculadora-consumo/api'
export const LOCAL_PREFIX = '/rfb-api'
