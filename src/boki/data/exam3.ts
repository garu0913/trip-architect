import type { Exam } from '../types';

export const exam3: Exam = {
  id: 'exam3',
  title: '第3回 模擬試験',
  subtitle: '仕訳15問／買掛金元帳／精算表',
  timeLimitMinutes: 60,
  journal: {
    heading: '第1問（60点）',
    instructions: '次の取引について仕訳しなさい。ただし、勘定科目は最も適当と思われるものを選ぶこと。',
    points: 60,
    questions: [
      {
        no: 1,
        prompt: '現金¥300,000を元入れして開業した。',
        debit: [{ account: '現金', amount: 300000 }],
        credit: [{ account: '資本金', amount: 300000 }],
      },
      {
        no: 2,
        prompt:
          '商品¥90,000をクレジット払いの条件で販売した。信販会社への手数料（販売代金の3%）は販売時に計上する。',
        debit: [
          { account: 'クレジット売掛金', amount: 87300 },
          { account: '支払手数料', amount: 2700 },
        ],
        credit: [{ account: '売上', amount: 90000 }],
        explanation: '手数料＝90,000×3%＝2,700円。クレジット売掛金は手数料控除後の87,300円で計上する。',
      },
      {
        no: 3,
        prompt: '商品¥150,000（税抜）を仕入れ、消費税¥15,000とともに代金は掛けとした（税抜方式）。',
        debit: [
          { account: '仕入', amount: 150000 },
          { account: '仮払消費税', amount: 15000 },
        ],
        credit: [{ account: '買掛金', amount: 165000 }],
      },
      {
        no: 4,
        prompt: '商品¥200,000（税抜）を売り上げ、消費税¥20,000とともに代金は掛けとした（税抜方式）。',
        debit: [{ account: '売掛金', amount: 220000 }],
        credit: [
          { account: '売上', amount: 200000 },
          { account: '仮受消費税', amount: 20000 },
        ],
      },
      {
        no: 5,
        prompt: '電子記録債権¥80,000が決済され、当座預金口座に入金された。',
        debit: [{ account: '当座預金', amount: 80000 }],
        credit: [{ account: '電子記録債権', amount: 80000 }],
      },
      {
        no: 6,
        prompt: '買掛金¥60,000の支払いのため、取引銀行を通じて電子記録債務の発生記録を行った。',
        debit: [{ account: '買掛金', amount: 60000 }],
        credit: [{ account: '電子記録債務', amount: 60000 }],
      },
      {
        no: 7,
        prompt: '現金の実際有高を調べたところ、帳簿残高より¥3,000少なかったので、現金過不足勘定で処理した。',
        debit: [{ account: '現金過不足', amount: 3000 }],
        credit: [{ account: '現金', amount: 3000 }],
      },
      {
        no: 8,
        prompt:
          '上記現金不足額のうち、¥2,500は通信費の記帳漏れであることが判明した。残額は原因不明のため雑損として処理する。',
        debit: [
          { account: '通信費', amount: 2500 },
          { account: '雑損', amount: 500 },
        ],
        credit: [{ account: '現金過不足', amount: 3000 }],
      },
      {
        no: 9,
        prompt: '事務所として使用する建物の敷金（保証金）¥100,000を現金で支払った。',
        debit: [{ account: '差入保証金', amount: 100000 }],
        credit: [{ account: '現金', amount: 100000 }],
      },
      {
        no: 10,
        prompt:
          '郵便切手¥5,000を現金で購入し、通信費として処理していたが、決算日に未使用分¥1,200があることが判明したため、貯蔵品勘定に振り替える。',
        debit: [{ account: '貯蔵品', amount: 1200 }],
        credit: [{ account: '通信費', amount: 1200 }],
      },
      {
        no: 11,
        prompt: '店主が私用のために現金¥20,000を引き出した（引出金勘定を用いる）。',
        debit: [{ account: '引出金', amount: 20000 }],
        credit: [{ account: '現金', amount: 20000 }],
      },
      {
        no: 12,
        prompt: '決算にあたり、引出金勘定の残高¥20,000を資本金勘定に振り替えた。',
        debit: [{ account: '資本金', amount: 20000 }],
        credit: [{ account: '引出金', amount: 20000 }],
      },
      {
        no: 13,
        prompt: '得意先振出の約束手形¥80,000を取引銀行で割り引き、割引料¥800を差し引かれた手取金は当座預金口座に入金された。',
        debit: [
          { account: '当座預金', amount: 79200 },
          { account: '手形売却損', amount: 800 },
        ],
        credit: [{ account: '受取手形', amount: 80000 }],
      },
      {
        no: 14,
        prompt:
          '消費税の確定申告を行い、仮払消費税¥15,000と仮受消費税¥20,000を相殺し、差額を未払消費税として計上した。',
        debit: [{ account: '仮受消費税', amount: 20000 }],
        credit: [
          { account: '仮払消費税', amount: 15000 },
          { account: '未払消費税', amount: 5000 },
        ],
      },
      {
        no: 15,
        prompt: '決算において、当期純損失¥40,000を損益勘定から資本金勘定に振り替えた。',
        debit: [{ account: '資本金', amount: 40000 }],
        credit: [{ account: '損益', amount: 40000 }],
        explanation: '純損失の場合は損益勘定の残高（借方残）を資本金勘定へ振り替えるため、貸方に損益がくる。',
      },
    ],
  },
  problem2: {
    id: 'exam3-p2',
    heading: '第2問（10点）',
    instructions:
      '次の8月中の資料にもとづき、買掛金勘定（T字形）の空欄に適切な金額を記入しなさい。\n\n' +
      '8/1　前月繰越　¥80,000\n' +
      '8/5　仕入（掛け）　¥60,000\n' +
      '8/10　仕入戻し（掛け仕入分の返品）　¥5,000\n' +
      '8/20　買掛金の支払い（当座預金より）　¥70,000\n' +
      '8/25　仕入（掛け）　¥40,000',
    rows: [
      [{ text: '買掛金', header: true, colSpan: 4, align: 'center' }],
      [
        { text: '借方', header: true }, { text: '金額', header: true, align: 'center' },
        { text: '貸方', header: true }, { text: '金額', header: true, align: 'center' },
      ],
      [
        { text: '仕入戻し（8/10）' }, { text: '5,000', align: 'right' },
        { text: '前月繰越' }, { text: '80,000', align: 'right' },
      ],
      [
        { text: '当座預金（8/20支払）' }, { text: '70,000', align: 'right' },
        { text: '仕入（8/5）' }, { text: '60,000', align: 'right' },
      ],
      [
        { text: '次月繰越' }, { blank: 'next_carry', align: 'right' },
        { text: '仕入（8/25）' }, { text: '40,000', align: 'right' },
      ],
      [
        { text: '合計', bold: true }, { blank: 'dr_total', align: 'right', bold: true },
        { text: '合計', bold: true }, { blank: 'cr_total', align: 'right', bold: true },
      ],
      [
        { text: '8月中の買掛金純増加額（月末残高－前月繰越高）', colSpan: 3 },
        { blank: 'net_increase', align: 'right' },
      ],
    ],
    blanks: [
      { id: 'next_carry', answer: '105000' },
      { id: 'dr_total', answer: '180000' },
      { id: 'cr_total', answer: '180000' },
      { id: 'net_increase', answer: '25000' },
    ],
    points: 10,
    note: '次月繰越＝80,000＋60,000＋40,000－5,000－70,000＝105,000円。純増加額＝105,000－80,000＝25,000円。',
  },
  problem3: {
    id: 'exam3-p3',
    heading: '第3問（30点）',
    instructions:
      '次の残高試算表と決算整理事項にもとづいて、精算表を完成しなさい。\n\n' +
      '［決算整理事項］\n' +
      '1．期末商品棚卸高は¥30,000である。\n' +
      '2．売掛金の期末残高に対して2%の貸倒引当金を差額補充法により設定する。\n' +
      '3．備品（取得原価¥150,000、残存価額ゼロ、耐用年数10年）について定額法・間接法により減価償却を行う。\n' +
      '4．貸付金¥50,000は当期11月1日に貸し付けたもの（期間1年、年利率2.4%、利息は返済時に一括受取）である。決算にあたり利息の未収分（5か月分）を計上する。',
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
        { text: '借方', header: true, sub: true }, { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true }, { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true }, { text: '貸方', header: true, sub: true },
        { text: '借方', header: true, sub: true }, { text: '貸方', header: true, sub: true },
      ],
      [
        { text: '現金' }, { text: '70,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '70,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '売掛金' }, { text: '120,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '120,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '繰越商品' }, { text: '25,000', align: 'right' }, { text: '' },
        { blank: 'zoshohin_dr', align: 'right' }, { blank: 'zoshohin_cr', align: 'right' },
        { text: '' }, { text: '' },
        { blank: 'zoshohin_bs', align: 'right' }, { text: '' },
      ],
      [
        { text: '貸付金' }, { text: '50,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '50,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '備品' }, { text: '150,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '150,000', align: 'right' }, { text: '' },
      ],
      [
        { text: '未収利息' }, { text: '' }, { text: '' },
        { blank: 'mishuu_dr', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
        { blank: 'mishuu_bs', align: 'right' }, { text: '' },
      ],
      [
        { text: '買掛金' }, { text: '' }, { text: '55,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '' }, { text: '55,000', align: 'right' },
      ],
      [
        { text: '貸倒引当金' }, { text: '' }, { text: '800', align: 'right' },
        { text: '' }, { blank: 'kashidaore_cr', align: 'right' },
        { text: '' }, { text: '' },
        { text: '' }, { blank: 'kashidaore_bs', align: 'right' },
      ],
      [
        { text: '備品減価償却累計額' }, { text: '' }, { text: '27,000', align: 'right' },
        { text: '' }, { blank: 'ruikei_cr', align: 'right' },
        { text: '' }, { text: '' },
        { text: '' }, { blank: 'ruikei_bs', align: 'right' },
      ],
      [
        { text: '資本金' }, { text: '' }, { text: '279,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '' },
        { text: '' }, { text: '279,000', align: 'right' },
      ],
      [
        { text: '売上' }, { text: '' }, { text: '380,000', align: 'right' },
        { text: '' }, { text: '' }, { text: '' }, { text: '380,000', align: 'right' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '受取利息' }, { text: '' }, { text: '1,200', align: 'right' },
        { text: '' }, { blank: 'ukeri_cr', align: 'right' },
        { text: '' }, { blank: 'ukeri_pl', align: 'right' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '仕入' }, { text: '260,000', align: 'right' }, { text: '' },
        { blank: 'shiire_dr', align: 'right' }, { blank: 'shiire_cr', align: 'right' },
        { blank: 'shiire_pl', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '給料' }, { text: '42,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '42,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '支払家賃' }, { text: '18,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '18,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' },
      ],
      [
        { text: '雑費' }, { text: '8,000', align: 'right' }, { text: '' },
        { text: '' }, { text: '' }, { text: '8,000', align: 'right' }, { text: '' },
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
        { text: '合計', bold: true }, { text: '743,000', align: 'right', bold: true }, { text: '743,000', align: 'right', bold: true },
        { text: '72,100', align: 'right', bold: true }, { text: '72,100', align: 'right', bold: true },
        { text: '381,700', align: 'right', bold: true }, { text: '381,700', align: 'right', bold: true },
        { text: '420,500', align: 'right', bold: true }, { text: '420,500', align: 'right', bold: true },
      ],
    ],
    blanks: [
      { id: 'zoshohin_dr', answer: '30000' },
      { id: 'zoshohin_cr', answer: '25000' },
      { id: 'zoshohin_bs', answer: '30000' },
      { id: 'mishuu_dr', answer: '500' },
      { id: 'mishuu_bs', answer: '500' },
      { id: 'kashidaore_cr', answer: '1600' },
      { id: 'kashidaore_bs', answer: '2400' },
      { id: 'ruikei_cr', answer: '15000' },
      { id: 'ruikei_bs', answer: '42000' },
      { id: 'ukeri_cr', answer: '500' },
      { id: 'ukeri_pl', answer: '1700' },
      { id: 'shiire_dr', answer: '25000' },
      { id: 'shiire_cr', answer: '30000' },
      { id: 'shiire_pl', answer: '255000' },
      { id: 'kurinyu_dr', answer: '1600' },
      { id: 'kurinyu_pl', answer: '1600' },
      { id: 'genka_dr', answer: '15000' },
      { id: 'genka_pl', answer: '15000' },
      { id: 'junrieki_pl', answer: '42100' },
      { id: 'junrieki_bs', answer: '42100' },
    ],
    points: 30,
    note:
      '売上原価＝25,000＋260,000－30,000＝255,000円。貸倒引当金繰入＝120,000×2%－800＝1,600円。減価償却費＝150,000÷10年＝15,000円。未収利息＝50,000×2.4%×5/12＝500円。当期純利益＝収益合計381,700－費用合計339,600＝42,100円。',
  },
};
