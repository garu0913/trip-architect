import type { Exam } from '../types';

export const exam1: Exam = {
  id: 'exam1',
  title: '第1回 模擬試験',
  subtitle: '仕訳15問／商品有高帳／精算表',
  timeLimitMinutes: 60,
  journal: {
    heading: '第1問（60点）',
    instructions: '次の取引について仕訳しなさい。ただし、勘定科目は最も適当と思われるものを選ぶこと。',
    points: 60,
    questions: [
      {
        no: 1,
        prompt: '現金¥50,000を元入れして開業した。',
        debit: [{ account: '現金', amount: 50000 }],
        credit: [{ account: '資本金', amount: 50000 }],
        explanation: '事業主が出資した元手は資本金（純資産）の増加として貸方に記入する。',
      },
      {
        no: 2,
        prompt: '商品¥80,000を仕入れ、代金は掛けとした。',
        debit: [{ account: '仕入', amount: 80000 }],
        credit: [{ account: '買掛金', amount: 80000 }],
        explanation: '商品を仕入れたら仕入（費用）の発生。代金未払いは買掛金（負債）の増加。',
      },
      {
        no: 3,
        prompt: '商品¥120,000を売り上げ、代金は掛けとした。',
        debit: [{ account: '売掛金', amount: 120000 }],
        credit: [{ account: '売上', amount: 120000 }],
        explanation: '商品を売り上げたら売上（収益）の発生。代金未収は売掛金（資産）の増加。',
      },
      {
        no: 4,
        prompt: '買掛金¥30,000を現金で支払った。',
        debit: [{ account: '買掛金', amount: 30000 }],
        credit: [{ account: '現金', amount: 30000 }],
        explanation: '買掛金（負債）の減少は借方、現金（資産）の減少は貸方に記入する。',
      },
      {
        no: 5,
        prompt: '売掛金¥60,000を現金で回収した。',
        debit: [{ account: '現金', amount: 60000 }],
        credit: [{ account: '売掛金', amount: 60000 }],
        explanation: '現金（資産）の増加は借方、売掛金（資産）の減少は貸方に記入する。',
      },
      {
        no: 6,
        prompt: '備品¥200,000を購入し、代金は月末払いとした。',
        debit: [{ account: '備品', amount: 200000 }],
        credit: [{ account: '未払金', amount: 200000 }],
        explanation: '商品以外の物品の未払いは買掛金ではなく未払金を用いる。',
      },
      {
        no: 7,
        prompt: '従業員の給料¥150,000について、源泉所得税¥10,000を差し引いた残額を当座預金口座から支払った。',
        debit: [{ account: '給料', amount: 150000 }],
        credit: [
          { account: '預り金', amount: 10000 },
          { account: '当座預金', amount: 140000 },
        ],
        explanation: '源泉所得税の預り分は預り金（負債）として処理する。',
      },
      {
        no: 8,
        prompt: '電気代¥8,000が当座預金口座から引き落とされた。',
        debit: [{ account: '水道光熱費', amount: 8000 }],
        credit: [{ account: '当座預金', amount: 8000 }],
        explanation: '電気代・ガス代・水道代は水道光熱費（費用）として処理する。',
      },
      {
        no: 9,
        prompt: '買掛金¥100,000の支払いのため、約束手形を振り出した。',
        debit: [{ account: '買掛金', amount: 100000 }],
        credit: [{ account: '支払手形', amount: 100000 }],
        explanation: '約束手形を振り出すと支払手形（負債）が増加し、同時に買掛金（負債）が減少する。',
      },
      {
        no: 10,
        prompt: '出張にあたり、旅費の概算額¥30,000を現金で従業員に前渡しした。',
        debit: [{ account: '仮払金', amount: 30000 }],
        credit: [{ account: '現金', amount: 30000 }],
        explanation: '金額や用途がまだ確定していない支出は仮払金（資産）として処理する。',
      },
      {
        no: 11,
        prompt: '上記の従業員が出張から帰り、旅費交通費¥27,000を差し引いた残額¥3,000を現金で受け取った。',
        debit: [
          { account: '旅費交通費', amount: 27000 },
          { account: '現金', amount: 3000 },
        ],
        credit: [{ account: '仮払金', amount: 30000 }],
        explanation: '仮払金を精算し、実際にかかった旅費交通費（費用）を計上する。使わなかった残額は現金として回収する。',
      },
      {
        no: 12,
        prompt:
          '決算にあたり、売掛金の期末残高¥500,000に対して2%の貸倒れを差額補充法により見積もる。なお、貸倒引当金の決算整理前残高は¥3,000である。',
        debit: [{ account: '貸倒引当金繰入', amount: 7000 }],
        credit: [{ account: '貸倒引当金', amount: 7000 }],
        explanation: '見積額500,000×2%＝10,000。既存残高3,000を差し引いた差額7,000を繰り入れる。',
      },
      {
        no: 13,
        prompt:
          '決算にあたり、建物（取得原価¥900,000、残存価額ゼロ、耐用年数30年）について、定額法・間接法により減価償却を行う。',
        debit: [{ account: '減価償却費', amount: 30000 }],
        credit: [{ account: '減価償却累計額', amount: 30000 }],
        explanation: '900,000÷30年＝30,000。間接法のため貸方は減価償却累計額を用いる。',
      },
      {
        no: 14,
        prompt: '収入印紙¥4,000を購入し、代金は現金で支払った（費用として処理する）。',
        debit: [{ account: '租税公課', amount: 4000 }],
        credit: [{ account: '現金', amount: 4000 }],
        explanation: '収入印紙代は租税公課（費用）として処理する。',
      },
      {
        no: 15,
        prompt: '決算において、当期純利益¥250,000を損益勘定から資本金勘定に振り替えた。',
        debit: [{ account: '損益', amount: 250000 }],
        credit: [{ account: '資本金', amount: 250000 }],
        explanation: '決算振替仕訳により、損益勘定の貸方残高（当期純利益）を資本金勘定へ振り替える。',
      },
    ],
  },
  problem2: {
    id: 'exam1-p2',
    heading: '第2問（10点）',
    instructions:
      '当社は先入先出法により商品の払出単価を計算している。次の6月中の商品に関する資料にもとづき、答案欄の空欄に適切な金額（または数量・単価）を記入しなさい。\n\n' +
      '前月繰越：100個　@¥500\n' +
      '6月5日　仕入：150個　@¥520\n' +
      '6月12日　売上：180個（売価@¥800）\n' +
      '6月20日　仕入：100個　@¥540\n' +
      '6月25日　売上：120個（売価@¥800）',
    rows: [
      [
        { text: '項目', header: true },
        { text: '数量', header: true, align: 'center' },
        { text: '単価', header: true, align: 'center' },
        { text: '金額', header: true, align: 'center' },
      ],
      [
        { text: '月末商品棚卸高' },
        { blank: 'qty', align: 'center' },
        { blank: 'price', align: 'center' },
        { blank: 'amount', align: 'right' },
      ],
      [{ text: '売上高' }, { text: '' }, { text: '' }, { blank: 'sales', align: 'right' }],
      [{ text: '売上原価' }, { text: '' }, { text: '' }, { blank: 'cogs', align: 'right' }],
      [{ text: '売上総利益' }, { text: '' }, { text: '' }, { blank: 'gp', align: 'right' }],
    ],
    blanks: [
      { id: 'qty', answer: '50' },
      { id: 'price', answer: '540' },
      { id: 'amount', answer: '27000' },
      { id: 'sales', answer: '240000' },
      { id: 'cogs', answer: '155000' },
      { id: 'gp', answer: '85000' },
    ],
    points: 10,
    note:
      '先入先出法：先に仕入れたものから先に払い出すと仮定する。6/12の売上180個は前月繰越100個＋6/5仕入分80個から払い出し、残り70個（@520）が繰り越される。6/25の売上120個は残70個（@520）＋6/20仕入分50個（@540）から払い出し、残り50個（@540＝27,000円）が月末棚卸高となる。売上原価＝50,000＋78,000＋54,000－27,000＝155,000円。',
  },
  problem3: {
    id: 'exam1-p3',
    heading: '第3問（30点）',
    instructions:
      '次の残高試算表と決算整理事項にもとづいて、精算表を完成しなさい。\n\n' +
      '［決算整理事項］\n' +
      '1．期末商品棚卸高は¥55,000である。\n' +
      '2．売掛金の期末残高に対して2%の貸倒引当金を差額補充法により設定する。\n' +
      '3．備品（取得原価¥200,000、残存価額ゼロ、耐用年数10年）について定額法・間接法により減価償却を行う。',
    rows: [
      [
        { text: '勘定科目', header: true },
        { text: '残高試算表', header: true, colSpan: 2 },
        { text: '修正記入', header: true, colSpan: 2 },
        { text: '損益計算書', header: true, colSpan: 2 },
        { text: '貸借対照表', header: true, colSpan: 2 },
      ],
      [
        { text: '', header: true },
        { text: '借方', header: true, sub: true },
        { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true },
        { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true },
        { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true },
        { text: '貸方', header: true, sub: true },
      ],
      [
        { text: '現金' }, { text: '90,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '90,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '売掛金' }, { text: '150,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '150,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '繰越商品' }, { text: '40,000', align: 'right' }, { text: '' },
        { blank: 'zoshohin_dr', align: 'right' }, { blank: 'zoshohin_cr', align: 'right' },
        { text: '' }, { text: '' },
        { blank: 'zoshohin_bs', align: 'right' }, { text: '' },
      ],
      [
        { text: '備品' }, { text: '200,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '200,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '買掛金' }, { text: '' }, { text: '70,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '' }, { text: '70,000', align: 'right' },
      ],
      [
        { text: '貸倒引当金' }, { text: '' }, { text: '1,000', align: 'right' },
        { text: '' }, { blank: 'kashidaore_cr', align: 'right' },
        { text: '' }, { text: '' },
        { text: '' }, { blank: 'kashidaore_bs', align: 'right' },
      ],
      [
        { text: '減価償却累計額' }, { text: '' }, { text: '36,000', align: 'right' },
        { text: '' }, { blank: 'ruikei_cr', align: 'right' },
        { text: '' }, { text: '' },
        { text: '' }, { blank: 'ruikei_bs', align: 'right' },
      ],
      [
        { text: '資本金' }, { text: '' }, { text: '300,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '' }, { text: '300,000', align: 'right' },
      ],
      [
        { text: '売上' }, { text: '' }, { text: '500,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '500,000', align: 'right' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '仕入' }, { text: '380,000', align: 'right' }, { text: '' },
        { blank: 'shiire_dr', align: 'right' }, { blank: 'shiire_cr', align: 'right' },
        { blank: 'shiire_pl', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '給料' }, { text: '47,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '47,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '貸倒引当金繰入' }, { text: '' }, { text: '' },
        { blank: 'kurinyu_dr', align: 'right' }, { text: '' },
        { blank: 'kurinyu_pl', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '減価償却費' }, { text: '' }, { text: '' },
        { blank: 'genka_dr', align: 'right' }, { text: '' },
        { blank: 'genka_pl', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '当期純利益' }, { text: '' }, { text: '' },
        { text: '' }, { text: '' },
        { blank: 'junrieki_pl', align: 'right' }, { text: '' },
        { text: '' }, { blank: 'junrieki_bs', align: 'right' },
      ],
      [
        { text: '合計', bold: true }, { text: '907,000', align: 'right', bold: true }, { text: '907,000', align: 'right', bold: true },
        { text: '117,000', align: 'right', bold: true }, { text: '117,000', align: 'right', bold: true },
        { text: '500,000', align: 'right', bold: true }, { text: '500,000', align: 'right', bold: true },
        { text: '495,000', align: 'right', bold: true }, { text: '495,000', align: 'right', bold: true },
      ],
    ],
    blanks: [
      { id: 'zoshohin_dr', answer: '55000' },
      { id: 'zoshohin_cr', answer: '40000' },
      { id: 'zoshohin_bs', answer: '55000' },
      { id: 'kashidaore_cr', answer: '2000' },
      { id: 'kashidaore_bs', answer: '3000' },
      { id: 'ruikei_cr', answer: '20000' },
      { id: 'ruikei_bs', answer: '56000' },
      { id: 'shiire_dr', answer: '40000' },
      { id: 'shiire_cr', answer: '55000' },
      { id: 'shiire_pl', answer: '365000' },
      { id: 'kurinyu_dr', answer: '2000' },
      { id: 'kurinyu_pl', answer: '2000' },
      { id: 'genka_dr', answer: '20000' },
      { id: 'genka_pl', answer: '20000' },
      { id: 'junrieki_pl', answer: '66000' },
      { id: 'junrieki_bs', answer: '66000' },
    ],
    points: 30,
    note:
      '売上原価＝380,000＋40,000－55,000＝365,000円。貸倒引当金繰入＝売掛金150,000×2%－既存残高1,000＝2,000円。減価償却費＝200,000÷10年＝20,000円。当期純利益＝収益合計500,000－費用合計（365,000＋47,000＋2,000＋20,000＝434,000）＝66,000円。',
  },
};
