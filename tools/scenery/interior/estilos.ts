/**
 * Temas regionais dos serviços de cidade (Posto Guardião e Venda): dez estilos, um por bioma do jogo.
 * Quem escolhe o estilo de cada cidade é `src/data/zonas/_servicos.ts` (pseudo-objeto `tema: 'posto-<estilo>'`).
 * Em todos: `tecido` é a cor de identidade — verde-água nos Postos, a cor da casa nas Vendas (toldo, balcão, tapete).
 */
import type { CoresInterior, ParedeTipo, PisoTipo, RampaHex, TemaInterior } from '../../../src/data/tilesets/casa';

export interface TemaServico extends TemaInterior { marca?: 'faixa' | 'toldo' }
interface Sala { piso: PisoTipo; parede: ParedeTipo; cores: Partial<CoresInterior> }
interface Estilo { /** peça do pilar `T` (tiles.ts, PECAS_ALTAS) */ pilar?: string; teto?: RampaHex; madeira: RampaHex; metal?: RampaHex; tapete: RampaHex; posto: Sala; venda: Sala }
const VERDE_AGUA: RampaHex = ['#145c54', '#249484', '#54c4a4', '#b4f0d0'];

const ESTILOS: Record<string, Estilo> = {
  /** tábua caiada, assoalho claro de sal; venda azul de armazém de praia */
  litoral: {
    pilar: 'mastro',
    teto: ['#14203c', '#1c3050', '#2c4c70', '#4c7494'], madeira: ['#3c3448', '#7c6858', '#b09878', '#dcc8a0'], tapete: ['#1c5c84', '#3488b4', '#6cc0dc', '#c4ecf4'],
    posto: { piso: 'tabuas', parede: 'tabuas', cores: { piso: ['#8c7c70', '#c4b498', '#e4d8b8', '#f8f0d8'], parede: ['#84acc0', '#b8dce4', '#e0f4f0', '#ffffff'], rodape: ['#3c6c84', '#6ca0b4', '#a4ccd4', '#e0f4f0'] } },
    venda: { piso: 'deck', parede: 'tabuas', cores: { piso: ['#6c5840', '#a88c5c', '#d0b47c', '#ecd8a4'], parede: ['#1c5c84', '#3488b4', '#64b4d0', '#a8e0e8'], rodape: ['#143c5c', '#1c5c84', '#e0e8dc', '#ffffff'], tecido: ['#9c3434', '#dc5c4c', '#f48c70', '#fcc8a4'] } },
  },
  /** cabana de toras cor de mel; venda de tábua verde e chão de terra batida */
  mata: {
    teto: ['#18241c', '#24382c', '#385440', '#587858'], madeira: ['#2c2828', '#5c4830', '#8c7040', '#c0a060'], tapete: ['#4c6c1c', '#84a42c', '#bcd04c', '#ecf094'],
    posto: { piso: 'tabuasV', parede: 'toras', cores: { piso: ['#50341c', '#80582c', '#b08440', '#d0a858'], parede: ['#4c3418', '#7c5c2c', '#ac8844', '#d4b468'] } },
    venda: { piso: 'terra', parede: 'tabuas', cores: { piso: ['#6c4c30', '#90683e', '#a07848', '#aa8450'], parede: ['#244428', '#3c7038', '#64a04c', '#9ccc70'], rodape: ['#3c2818', '#64482c', '#8c7040', '#c0a060'], tecido: ['#8c4c14', '#cc7c20', '#f0ac40', '#fcdc8c'] } },
  },
  /** sobrado colonial da serra: azulejo, ladrilho hidráulico, assoalho encerado */
  serra: {
    madeira: ['#2c1828', '#50282c', '#7c4434', '#a46844'], tapete: ['#5c1c3c', '#94345c', '#cc6c84', '#f4c4c4'],
    posto: { piso: 'hidraulico', parede: 'azulejo', cores: { piso: ['#9c9080', '#d4c8b0', '#ece4cc', '#fffcec'], piso2: ['#3c6c74', '#5c98a0', '#9cc4c0', '#cce4dc'], parede: ['#a4a0b4', '#d8d4e0', '#f4f0f0', '#ffffff'], rodape: ['#8cb8ac', '#1c8474', '#f0fcf4', '#6cc8b0'] } },
    venda: { piso: 'tabuas', parede: 'reboco', cores: { piso: ['#2c1828', '#54303c', '#804c40', '#a46c4c'], parede: ['#b09870', '#e4cc94', '#f8e8b8', '#fffcdc'], rodape: ['#1c3464', '#2c5494', '#5c88c4', '#a4c8ec'], tecido: ['#1c3c84', '#2c64b4', '#6c9ce0', '#c4dcf8'] } },
  },
  /** galpão de fábrica: tijolo e chapa; venda de zinco enferrujado com faixa de aviso */
  ferrugem: {
    teto: ['#20181c', '#342828', '#54403c', '#7c605c'], madeira: ['#2c2830', '#544c50', '#847470', '#b4a498'], metal: ['#30282c', '#645450', '#988478', '#d0c0b0'], tapete: ['#6c2c14', '#ac5020', '#dc8440', '#f8c484'],
    posto: { piso: 'chapa', parede: 'tijolo', cores: { piso: ['#4c5460', '#74808c', '#98a4ac', '#bcc8cc'], parede: ['#5c2418', '#8c3c24', '#b05838', '#d07c50'], rodape: ['#2c3038', '#4c5460', '#747c88', '#a4acb4'] } },
    venda: { piso: 'cimento', parede: 'metal', cores: { piso: ['#6c6460', '#968c7e', '#a89c8c', '#b4a898'], parede: ['#4c2c20', '#845038', '#ac7450', '#d0a074'], rodape: ['#1c1c24', '#2c2c34', '#e8b424', '#fcdc6c'], tecido: ['#8c6014', '#cc9020', '#f4c044', '#fff0a4'] } },
  },
  /** abrigo de neve: pedra e pinho escuro, lã vermelha */
  neve: {
    teto: ['#1c2440', '#2c3858', '#445478', '#6c80a4'], madeira: ['#2c1c30', '#50343c', '#7c5444', '#a47c5c'], tapete: ['#7c1c2c', '#b83440', '#e8dcc4', '#fcf8e8'],
    posto: { piso: 'tabuas', parede: 'pedra', cores: { piso: ['#3c2c38', '#644844', '#946c58', '#b08c70'], parede: ['#4c5c78', '#7c8ca8', '#a8b8cc', '#d8e4ec'] } },
    venda: { piso: 'tabuasV', parede: 'toras', cores: { piso: ['#3c2430', '#6c4434', '#a07444', '#bc9058'], parede: ['#2c1c30', '#50343c', '#7c5444', '#a47c5c'], tecido: ['#7c1c2c', '#b83440', '#e06868', '#f8c0b0'] } },
  },
  /** cerrado: ocre caiado e lajota de barro; venda de taipa com cimento queimado */
  cerrado: {
    teto: ['#2c1820', '#44282c', '#684038', '#946050'], madeira: ['#44241c', '#7c4828', '#b07838', '#dcac5c'], tapete: ['#8c3014', '#cc5c1c', '#f0a030', '#fce48c'],
    posto: { piso: 'ladrilho', parede: 'reboco', cores: { piso: ['#8c4428', '#bc6c40', '#dc9058', '#ecac74'], parede: ['#b07c3c', '#e4b060', '#f8d488', '#fcecb8'], rodape: ['#7c3020', '#a84c2c', '#cc7040', '#e89c64'] } },
    venda: { piso: 'cimento', parede: 'taipa', cores: { piso: ['#702420', '#a04030', '#ac4834', '#b65440'], parede: ['#8c5c3c', '#c4905c', '#e4b880', '#f8dcac'], rodape: ['#5c2c1c', '#8c4828', '#b46c3c', '#d89858'], tecido: ['#8c5c14', '#d09424', '#f4cc4c', '#fff4a4'] } },
  },
  /** palafita: tábua larga com fresta, parede pintada de verde-lagoa */
  pantanal: {
    teto: ['#1c2028', '#2c3438', '#445450', '#6c7c6c'], madeira: ['#33243a', '#5c4040', '#8a644a', '#b89060'], tapete: ['#8c4c1c', '#c88434', '#ecc06c', '#fcecb4'],
    posto: { piso: 'deck', parede: 'tabuas', cores: { piso: ['#4c3834', '#80604c', '#a88058', '#c8a46c'], parede: ['#4c7c74', '#78a894', '#a8ccac', '#d4ecc8'], rodape: ['#33243a', '#5c4040', '#8a644a', '#b89060'] } },
    venda: { piso: 'tabuasV', parede: 'tabuas', cores: { piso: ['#44342c', '#74583c', '#a08050', '#c0a068'], parede: ['#6c4c30', '#a07844', '#cca464', '#ecd090'], rodape: ['#2c4c5c', '#3c7488', '#6ca8b4', '#b0dcdc'], tecido: ['#a43c1c', '#dc6c2c', '#f4a04c', '#fcd89c'] } },
  },
  /** chapada: salas cavadas no arenito vermelho, laje e cristal */
  chapada: {
    pilar: 'escora',
    teto: ['#2c1420', '#48202c', '#703438', '#a05448'], madeira: ['#4c2420', '#844430', '#b87044', '#e0a068'], tapete: ['#1c5c7c', '#2c90a8', '#70c8cc', '#cceee4'],
    posto: { piso: 'pedra', parede: 'rocha', cores: { piso: ['#a06444', '#cc9064', '#e4b084', '#f4c89c'], parede: ['#7c3024', '#a84c30', '#c87044', '#e09860'] } },
    venda: { piso: 'terra', parede: 'pedra', cores: { piso: ['#904c34', '#b07048', '#c08050', '#cc8e5a'], parede: ['#74402c', '#b07048', '#d49864', '#f0c490'], tecido: ['#5c2c84', '#9050b8', '#c088dc', '#ecd0f8'] } },
  },
  /** brejo: tábua úmida, musgo e lampião; venda de botica roxa */
  brejo: {
    pilar: 'tronco',
    teto: ['#181428', '#28203c', '#40345c', '#645480'], madeira: ['#281c34', '#443450', '#6c5478', '#9c84a4'], tapete: ['#4c2468', '#8040a0', '#b470cc', '#e4b8f0'],
    posto: { piso: 'tabuas', parede: 'tabuas', cores: { piso: ['#3c344c', '#5c546c', '#7c748c', '#9890a4'], parede: ['#34484c', '#50706c', '#789888', '#a8c4a8'], rodape: ['#281c34', '#443450', '#6c5478', '#9c84a4'] } },
    venda: { piso: 'pedra', parede: 'tabuas', cores: { piso: ['#3c4844', '#5c6c60', '#7c8c78', '#a0ac90'], parede: ['#34204c', '#583878', '#7c589c', '#ac8cc8'], rodape: ['#20301c', '#38502c', '#607c40', '#94ac5c'], tecido: ['#3c7c1c', '#6cb42c', '#a8dc50', '#e0fca0'] } },
  },
  /** planalto: mármore claro, papel lilás e céu pintado */
  planalto: {
    teto: ['#201c44', '#302c64', '#4c4890', '#7c78c0'], madeira: ['#3c2c5c', '#6c5490', '#9c88c0', '#d0c0e8'], metal: ['#5c4424', '#a07c34', '#d8b450', '#f8e494'], tapete: ['#4c2c8c', '#7c54c4', '#b094ec', '#f8e494'],
    posto: { piso: 'xadrez', parede: 'papel', cores: { piso: ['#a4a0c0', '#c4c0dc', '#ece8f8', '#ffffff'], piso2: ['#5c508c', '#8c80bc', '#c0b8e0', '#dcd8f0'], parede: ['#9c94c0', '#ccc4e4', '#e8e4f8', '#ffffff'], rodape: ['#5c4424', '#a07c34', '#d8b450', '#f8e494'] } },
    venda: { piso: 'tabuas', parede: 'cupula', cores: { piso: ['#4c3c74', '#6c5c98', '#9080b4', '#a898c8'], parede: ['#1c1840', '#2c2860', '#443c84', '#f0d878'], rodape: ['#5c4424', '#a07c34', '#d8b450', '#f8e494'], tecido: ['#9c7414', '#dcac28', '#f8dc64', '#fff8bc'] } },
  },
};

export const TEMAS_SERVICOS: TemaServico[] = Object.entries(ESTILOS).flatMap(([id, e]) => (['posto', 'venda'] as const).map((qual): TemaServico => {
  const s = e[qual], comum: Partial<CoresInterior> = { madeira: e.madeira, tapete: e.tapete, ...(e.teto ? { teto: e.teto } : {}), ...(e.metal ? { metal: e.metal } : {}) };
  return { id: `${qual}-${id}`, desc: `${qual === 'posto' ? 'Posto Guardião' : 'Venda'}, estilo ${id}`, piso: s.piso, corredor: 'carpete', alt: 'cimento', parede: s.parede, marca: qual === 'posto' ? 'faixa' : 'toldo', ...(e.pilar ? { pecas: { T: e.pilar } } : {}), cores: { ...comum, tecido: VERDE_AGUA, ...s.cores } };
}));
