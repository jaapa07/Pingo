# Guia de estilo: japonês (ja) e chinês simplificado (zh)

Traduza do português (o inglês em `src/i18n/en/` tira dúvidas). Nomes de pessoas e lugares: `glossario-cjk.json`, sempre iguais.
**Nomes de criaturas e o título ADVENTURES OF PINGO ficam em letras latinas.**

## Tom
- Leve, carinhoso e engraçado, para toda a família: interior do Brasil, café, festa junina, causo de vó. Adapte trocadilhos e
  ditados com um equivalente natural; não traduza palavra por palavra nem explique a piada.
- Comidas, músicas e festas conhecidas ficam transliteradas (フレーヴォ, バイアォン, カシューの実 / 弗雷沃, 腰果); se ficar obscuro, use a função
  ("bolo de fubá" → とうもろこしケーキ / 玉米蛋糕).
- Nunca use vocabulário de marca de outros jogos de criaturas (ポケモン, ジムリーダー, ひんし, 効果はバツグンだ, 下っ端, 宝可梦, 精灵, 训练家, 道馆, 馆主,
  效果绝佳, 收服, 火箭队…).

## Quem joga
- Sem gênero. ja: omita o sujeito; se preciso, {JOGADOR} ou きみ (adultos/amigos), あなた (sistema/formal). Nada de 彼/彼女, くん/ちゃん.
  zh: 你 (nunca 您 no sistema; 您 só na fala de atendentes); evite 他/她 para quem joga, use {JOGADOR} ou 这孩子.
- Rival ({RIVAL}) é menina (她). Criatura: ja この子/あの子, zh 它.

## Registro
| quem | ja | zh |
|---|---|---|
| sistema, menus, tutoriais | curto; frases de batalha em た/だ (「〜した！」), avisos em です/ます | neutro, curto, sem 请 em excesso |
| {RIVAL} Tainá | わたし, provocadora: 〜でしょ、〜だからね！ | 我, atrevida: 哼、嘛、才不是 |
| Mãe | です leve/〜ね、〜よ, carinhosa | 宝贝, 啊、呢 |
| Profª Ipê, doutores | わたし, です/ます animado | educado e empolgado |
| Seu Aroeira, avós, velhos | わし、〜じゃ、〜のう (com medida) | 老朽 não; 我老头子/我老婆子, 嘛、咯 |
| Dona X, feirantes | あたし/わたし, 〜よ、〜ねえ | 哎呀、来来来 |
| crianças | ぼく/わたし, frases curtas, 〜もん！ | 我、嘿嘿、啦 |
| peões, pescadores, garimpeiros | おれ, 〜だぜ、〜さ | 咱、嘿 |
| gaúchos (tchê) | おれ/わし, 〜だべ、「チェ！」 | 咱, "切！" como bordão |
| capoeira | おれ/わたし, ritmado, 「アシェー！」 | "啊谢！", rimado |
| Cartel | おれ/おれたち, bravata cômica; não assusta | 老子 não; 本大爷 só p/ o Coronel, cômico |
| Cacique, Pajé, guardiões | われ/わたし, calmo, solene, 〜だ | 庄重, frases curtas |
| lendas/placas antigas | 〜なり não; tom de conto | tom de lenda, sem 文言 pesado |

## Escrita
- Sem espaço entre palavras. ja: 、。！？「」… ; zh: ，。！？“”… Números, letras, + % / em ASCII. Nome composto com ・ (ja) e · (zh).
- Reticências: um só `…`. Travessão de fala (—): ja 「」, zh “”; `—` só como pausa. `·` como separador igual ao PT.
- Interrogação e exclamação de largura inteira, sem espaço depois. Kanji do dia a dia; sem furigana.
- Kana de tamanho normal; nunca meia largura. Caixa de fala: ~27 caracteres por linha, 2 linhas por página; prefira frases curtas.
- `\n` pode sumir em falas; mantenha em placas. Mantenha todos os `\f`, `{…}` e `{c:…}…{/c}`.
- Modelos com {nome}, {item}…: o valor já vem traduzido e pode ser qualquer um; nada que dependa de gênero, número ou som final.
- `{classe} {nome}` → ja e zh `{classe}{nome}` (a classe pode vir vazia: nada de の entre os dois). Contadores: ja 〜匹 (criaturas) 〜個 (itens), zh 只 / 个.
- Dicas de tecla ficam no molde do PT, em ASCII, com 3 espaços entre os trechos: `A: 選ぶ   B: 戻る` / `A: 选择   B: 返回` (o código separa o "B: …" para virar botão).
- Predicado que entra em `{nome} {acao}`: ja começa com partícula (はやけどした！); zh começa com verbo (被烧伤了！).

## Vocabulário fixo
| PT | ja | zh |
|---|---|---|
| criatura / parceira | 生き物 / 相棒 | 灵兽 / 伙伴 |
| selvagem | 野生の | 野生的 |
| treinador(a) | トレーナー | 训练师 |
| equipe | チーム | 队伍 |
| capturar / firmar parceria | 捕まえる / 相棒になる | 捕捉 / 结为伙伴 |
| Cuia | ひさご | 葫芦 |
| Viveiro de Cuias (Caixa) | ひさご棚 (箱) | 葫芦园 (箱子) |
| Posto Guardião / Guardiã do Posto | 守り人の家 / 守り人の家の係 | 守护驿站 / 驿站守护者 |
| Guardião, Guardiões | 守り人 | 守护者 |
| Venda / Feira | よろず屋 / 市場 | 杂货铺 / 集市 |
| Diário de Campo | フィールド日誌 (rótulo 日誌) | 田野日志 (日志) |
| Amuletos de Campo | 野のお守り | 田野护符 |
| Facão, Remo, Força, Lampião | 山刀, パドル, 大力, カンテラ | 砍刀, 船桨, 神力, 油灯 |
| Quebra-pedra, Escalar, Cachoeira | 石割り, 崖登り, 滝越え | 碎石, 攀爬, 登瀑 |
| Mergulho, Voo, Faro | 潜水, 飛行, 鼻利き | 潜水, 飞行, 嗅探 |
| "Amuleto do X" | Xのお守り | X护符 |
| PG / Nv / VD / EXP | MP / Lv / HP / EXP | MP / Lv / HP / EXP |
| vida (em frase) / status | 体力 / 状態異常 | 体力 / 异常状态 |
| golpe / acertar em cheio | 技 / クリーンヒット | 招式 / 暴击 |
| Ataque, Defesa, Velocidade | 攻撃, 防御, 速さ | 攻击, 防御, 速度 |
| Atq./Def. Esp., Precisão, Evasão | 特攻, 特防, 命中, 回避 | 特攻, 特防, 命中, 闪避 |
| queimado, envenenado, paralisado | やけど, 毒, しびれ | 烧伤, 中毒, 麻痹 |
| dormindo, congelado, encantado | 眠り, 氷漬け, 魅了 | 睡眠, 冻结, 着迷 |
| confuso / desmaiado | 混乱 / 気絶 | 混乱 / 昏倒 |
| evoluir / ovo / jeito | 進化 / タマゴ / 性格 | 进化 / 蛋 / 性格 |
| patacas | パタカ | 帕塔卡 |
| jogo salvo / salvar | 記録 / 記録する | 存档 / 保存 |
| batalha / quer batalhar | 勝負 / 勝負を挑んできた | 对战 / 想要对战 |
| item / fruto / pergaminho | 道具 / 木の実 / 巻物 | 道具 / 果实 / 卷轴 |
| insígnia / medalha | バッジ / メダル | 徽章 / 奖章 |
| Pena, Casulo, Concha, Folha | 羽根, まゆ, 貝殻, 木の葉 | 羽毛, 茧, 贝壳, 绿叶 |
| Barro, Estrela, Raio, Lamparina | 粘土, 星, 稲妻, ともしび | 陶土, 星星, 闪电, 灯火 |
| Cristal, Chama, Berimbau, Engrenagem | 水晶, 炎, ビリンバウ, 歯車 | 水晶, 火焰, 弓琴, 齿轮 |
| Espinho, Floco, Olho, Escama | とげ, 雪片, 瞳, うろこ | 尖刺, 雪花, 慧眼, 鳞片 |
| "Insígnia da Pena" | 羽根バッジ | 羽毛徽章 |
| ginásio / Ginásio de X / Líder | 道場 / X道場 / リーダー | 试炼馆 / X试炼馆 / 馆长 |
| Liga / Conselho (dos Guardiões) | (守り人)リーグ / (守り人)評議会 | (守护者)联盟 / (守护者)议会 |
| Campeão / Mestre(a) da Liga | チャンピオン / リーグ師範 | 冠军 / 联盟大师 |
| Cacique / Pajé | 族長 / 祈祷師 | 酋长 / 萨满 |
| Guardião-Mor | 守り人頭 | 总守护者 |
| Cartel Ferrugem | 赤さび団 | 铁锈帮 |
| Capanga / Tenente / Coronel | 子分 / 中尉 / 大佐 | 喽啰 / 中尉 / 上校 |
| Rádio Cipó | つるラジオ | 藤蔓电台 |
| Saveiro / Maria-Fumaça | 帆船 / 蒸気機関車 | 帆船 / 蒸汽火车 |
| Passe do Trem / Bilhete do Saveiro | 汽車の定期券 / 帆船の乗船券 | 火车通票 / 帆船船票 |
| Pergaminho (PT{n}) | 技の巻物 (巻{n}) | 招式卷轴 (卷{n}) |
| cafuné | なでなで | 摸摸头 |
| Chocalho do Mutirão | 助け合いのガラガラ | 互助摇铃 |
| Torre / Gincana / Safári | 塔 / 遊び大会 / サファリ | 塔 / 趣味赛 / 探险公园 |
| enxame / ninho / revanche | 大発生 / 巣 / 再戦 | 大量出没 / 窝 / 再战 |

**Tipos** (Comum, Mata, Brasa, Rio, Trovão, Geada, Ginga, Veneno, Terra, Vento, Mente, Inseto, Pedra, Assombro, Lenda, Ferro, Encanto):
- ja: 普通 森 火 川 雷 霜 ジンガ 毒 土 風 心 虫 石 怪 伝説 鉄 魔法 → em frase: 「川タイプ」
- zh: 普通 森林 烈火 河川 雷电 冰霜 战舞 毒素 大地 疾风 心灵 昆虫 岩石 鬼怪 传说 钢铁 魔法 → em frase: “河川属性”

**Classes**: Pipeiro(a) 凧あげ/风筝手 · Escoteira スカウト/童子军 · Observadora (de Aves) 野鳥観察者/观鸟人 · Mateira 森歩き/林中客 ·
Pescador 釣り人/渔夫 · Surfista サーファー/冲浪手 · Bióloga 生物学者/生物学家 · Capoeirista カポエイラ使い/战舞者 · Repentista 即興詩人/即兴歌手 ·
Montanhista 登山家/登山客 · Garimpeiro 金掘り/淘金客 · Rendeira レース編み/织花娘 · Vaqueiro 牛飼い/牛仔 · Ferreiro(a) 鍛冶屋/铁匠 ·
Mergulhador(a) ダイバー/潜水员 · Benzedeira おはらい師/祈福婆 · Raizeira 薬草師/草药师 · Peão 牧童/牧工 · Tropeiro 荷馬ひき/马帮 ·
Garoto/Garota 少年・少女/小男孩・小女孩 · Contador(a) de Histórias 語り部/说书人 · Domadora 調教師/驯兽师 · Desafiante 挑戦者/挑战者 ·
Capanga do Cartel 赤さび団の子分/铁锈帮喽啰 · Rival ライバル/对手.
**Títulos no nome**: Seu/Dona さん/大叔・阿姨 · Vó/Vô ばあちゃん・じいちゃん/奶奶・爷爷 · Mestre(a) 師匠/师傅 · Contramestre(a) 師範代/教头 ·
Drª/Doutor(a) 博士/博士 · Profª 先生/教授.
Um nome fora do glossário: monte com o título acima + transliteração curta (ja r inicial = ハ行, ti/di = チ/ジ) ou o sentido, e acrescente ao glossário.

## Largura
Cada caractere CJK tem 10 px (letra latina ~6). `cjk.ts aplicar` avisa "largo": encurte rótulos de uma linha; frases que quebram sozinhas podem passar.
Rótulos de tela em 2 a 4 caracteres. Teste de bolso: se o PT tem 9 letras, cabem 5 caracteres.

## Termos fixados durante a tradução da história
Mirante 見晴らし台/观景台 · Cume 頂/山顶 · CTG ガウーショ会館/高乔会馆 · quadrilha カドリーユ/方块舞 · marcador (da quadrilha) 音頭取り/领舞 · quentão 熱いしょうが湯/热姜茶 ·
pé-de-moleque ピーナッツあめ/花生糖 · chimarrão マテ茶/马黛茶 · payada 掛け合い歌/对歌 · ninhal 営巣地/筑巢地 · capoeira カポエイラ/战舞 · Pajé Neblina é homem (他).
Caipora e Queixada, mesmo sozinhos, ficam em letras latinas (criaturas).
Capitania 港湾局/港务局 · viveiro do Seu Aroeira (criação de ovos, não as caixas) アロエイラさんの飼育小屋/阿罗大叔的养育屋 · Xarope de Algas 海藻シロップ/海藻糖浆 · Eco (o Morceguim perdido) コダマ/小回声.
