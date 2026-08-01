import type { Exam } from '../types';

export const exam2: Exam = {
  id: 'exam2',
  title: '第2回 模擬試験',
  subtitle: '仕訳15問／用語穴埋め／財務諸表作成',
  timeLimitMinutes: 60,
  journal: {
    heading: '第1問（60点）',
    instructions: '次の取引について仕訳しなさい。ただし、勘定科目は最も適当と思われるものを選ぶこと。',
    points: 60,
    questions: [
      {
        no: 1,
        prompt: '現金¥400,000を元入れして開業した。',
        debit: [{ account: '現金', amount: 400000 }],
        credit: [{ account: '資本金', amount: 400000 }],
        explanation: '事業主からの出資は資本金（純資産）の増加として貸方に記入する。',
      },
      {
        no: 2,
        prompt: '商品¥95,000を仕入れ、代金のうち¥20,000は現金で支払い、残額は掛けとした。',
        debit: [{ account: '仕入', amount: 95000 }],
        credit: [
          { account: '現金', amount: 20000 },
          { account: '買掛金', amount: 75000 },
        ],
        explanation: '仕入（費用）の発生額を、現金支払分と買掛金（負債）の増加分に分けて貸方に記入する。',
      },
      {
        no: 3,
        prompt: '商品¥130,000を売り上げ、代金のうち¥50,000は他店振出の小切手で受け取り、残額は掛けとした。',
        debit: [
          { account: '現金', amount: 50000 },
          { account: '売掛金', amount: 80000 },
        ],
        credit: [{ account: '売上', amount: 130000 }],
        explanation: '他人振出の小切手は通貨代用証券として現金勘定で処理する。',
      },
      {
        no: 4,
        prompt: 'かねて仕入先へ振り出していた約束手形¥70,000が満期となり、当座預金口座から支払われた旨、取引銀行より通知を受けた。',
        debit: [{ account: '支払手形', amount: 70000 }],
        credit: [{ account: '当座預金', amount: 70000 }],
        explanation: '手形代金が決済されると、支払手形（負債）が減少し、当座預金も減少する。',
      },
      {
        no: 5,
        prompt: '得意先から売掛金の回収として、同店振出の約束手形¥90,000を受け取った。',
        debit: [{ account: '受取手形', amount: 90000 }],
        credit: [{ account: '売掛金', amount: 90000 }],
        explanation: '約束手形を受け取ったら受取手形（資産）の増加、同時に売掛金（資産）が減少する。',
      },
      {
        no: 6,
        prompt:
          '小口現金係から、当月の支払高について消耗品費¥6,000、通信費¥4,000、雑費¥1,500の報告を受け、ただちに小切手を振り出して同額を補給した。',
        debit: [
          { account: '消耗品費', amount: 6000 },
          { account: '通信費', amount: 4000 },
          { account: '雑費', amount: 1500 },
        ],
        credit: [{ account: '当座預金', amount: 11500 }],
        explanation: '小口現金係からの報告にもとづき使った分を費用計上し、同額を小切手で補給する（定額資金前渡制度）。',
      },
      {
        no: 7,
        prompt: '備品¥360,000を購入し、代金は毎月末¥30,000ずつ12回の分割払いの条件で購入した。',
        debit: [{ account: '備品', amount: 360000 }],
        credit: [{ account: '未払金', amount: 360000 }],
        explanation: '商品以外の物品を後払いで購入した場合の未払い分は未払金（負債）で処理する。',
      },
      {
        no: 8,
        prompt: '現金の実際有高を調べたところ、帳簿残高¥85,000に対し実際有高は¥88,000であり、原因は不明である。',
        debit: [{ account: '現金', amount: 3000 }],
        credit: [{ account: '現金過不足', amount: 3000 }],
        explanation: '帳簿残高より実際有高が多い場合は現金（資産）を増加させ、差額を現金過不足勘定の貸方に記入する。',
      },
      {
        no: 9,
        prompt:
          '上記現金過不足のうち¥2,000は受取手数料の記入漏れであることが判明した。決算日になっても残額の原因は不明であるため、雑益として処理する。',
        debit: [{ account: '現金過不足', amount: 3000 }],
        credit: [
          { account: '受取手数料', amount: 2000 },
          { account: '雑益', amount: 1000 },
        ],
        explanation: '原因が判明した分は該当科目に振り替え、決算日になっても不明な残額は雑益（収益）として処理する。',
      },
      {
        no: 10,
        prompt:
          'かねて買掛金支払いのために振り出した小切手¥45,000を、誤って¥54,000と仕訳していたことが判明したため、これを訂正した。',
        debit: [{ account: '当座預金', amount: 9000 }],
        credit: [{ account: '買掛金', amount: 9000 }],
        explanation: '誤って多く記帳していた差額9,000円（54,000－45,000）を逆仕訳で訂正する。',
      },
      {
        no: 11,
        prompt: '得意先が倒産し、売掛金¥25,000が貸し倒れた。なお、貸倒引当金の残高は¥18,000である。',
        debit: [
          { account: '貸倒引当金', amount: 18000 },
          { account: '貸倒損失', amount: 7000 },
        ],
        credit: [{ account: '売掛金', amount: 25000 }],
        explanation: '貸倒引当金の残高を取り崩して充当し、不足する分は貸倒損失（費用）として処理する。',
      },
      {
        no: 12,
        prompt: '土地（帳簿価額¥800,000）を¥950,000で売却し、代金は月末に受け取ることとした。',
        debit: [{ account: '未収入金', amount: 950000 }],
        credit: [
          { account: '土地', amount: 800000 },
          { account: '固定資産売却益', amount: 150000 },
        ],
        explanation: '売却額と帳簿価額との差額（売却額＞帳簿価額）は固定資産売却益（収益）として貸方に計上する。',
      },
      {
        no: 13,
        prompt: '決算にあたり、当期に支払った支払家賃のうち¥18,000は次期分の前払いであることが判明したため、前払処理を行う。',
        debit: [{ account: '前払家賃', amount: 18000 }],
        credit: [{ account: '支払家賃', amount: 18000 }],
        explanation: '支払済みの家賃のうち次期分は前払家賃（資産）に振り替え、当期の支払家賃（費用）から差し引く。',
      },
      {
        no: 14,
        prompt: '決算にあたり、借入金に対する利息の未払分¥4,000を計上する。',
        debit: [{ account: '支払利息', amount: 4000 }],
        credit: [{ account: '未払利息', amount: 4000 }],
        explanation: '当期に発生済みだが未払いの利息は、支払利息（費用）を計上するとともに未払利息（負債）を計上する。',
      },
      {
        no: 15,
        prompt: '決算において、当期純利益¥180,000を損益勘定から資本金勘定に振り替えた。',
        debit: [{ account: '損益', amount: 180000 }],
        credit: [{ account: '資本金', amount: 180000 }],
        explanation: '決算振替仕訳により、損益勘定の貸方残高（当期純利益）を資本金勘定へ振り替える。',
      },
    ],
  },
  problem2: {
    id: 'exam2-p2',
    heading: '第2問（10点）',
    instructions:
      '次の文章の空欄（ア）～（ク）に当てはまる最も適切な語句を、下記の語群の中から選び、解答欄に記入しなさい。\n\n' +
      '(1) 決算において、収益・費用の各勘定残高を（ア）勘定に振り替え、そこで計算された当期純利益（または純損失）を（イ）勘定へ振り替える一連の手続きを（ウ）という。\n' +
      '(2) 資産や負債のうち、通常1年以内に現金化・決済される項目を（エ）、1年を超えるものを（オ）という。この分類基準を（カ）という。\n' +
      '(3) 売掛金などの債権が回収できなくなるおそれに備えて、決算にあたりあらかじめ見積り計上しておく金額を（キ）という。\n' +
      '(4) すべての勘定の借方合計と貸方合計を一覧にして、記帳の正確性を検証するために作成する表を（ク）という。',
    wordBank: [
      '損益', '資本金', '決算振替仕訳', '流動資産', '固定資産',
      'ワン・イヤー・ルール', '貸倒引当金', '試算表',
    ],
    rows: [
      [{ text: '記号', header: true }, { text: '解答', header: true }],
      [{ text: '（ア）' }, { blank: 'a' }],
      [{ text: '（イ）' }, { blank: 'b' }],
      [{ text: '（ウ）' }, { blank: 'c' }],
      [{ text: '（エ）' }, { blank: 'd' }],
      [{ text: '（オ）' }, { blank: 'e' }],
      [{ text: '（カ）' }, { blank: 'f' }],
      [{ text: '（キ）' }, { blank: 'g' }],
      [{ text: '（ク）' }, { blank: 'h' }],
    ],
    blanks: [
      { id: 'a', answer: '損益' },
      { id: 'b', answer: '資本金' },
      { id: 'c', answer: '決算振替仕訳' },
      { id: 'd', answer: '流動資産' },
      { id: 'e', answer: '固定資産' },
      { id: 'f', answer: 'ワン・イヤー・ルール|1年基準|ワンイヤールール' },
      { id: 'g', answer: '貸倒引当金' },
      { id: 'h', answer: '試算表' },
    ],
    points: 10,
  },
  problem3: {
    id: 'exam2-p3',
    heading: '第3問（30点）',
    instructions:
      '次の決算整理前残高試算表（一部）と決算整理事項にもとづいて、損益計算書と貸借対照表の空欄を完成しなさい。\n\n' +
      '［決算整理前残高試算表（一部）］\n' +
      '現金50,000　当座預金200,000　売掛金150,000　繰越商品20,000　建物400,000\n' +
      '買掛金80,000　借入金100,000　貸倒引当金1,000　建物減価償却累計額72,000　資本金502,000\n' +
      '売上420,000　受取手数料5,000\n' +
      '仕入260,000　給料60,000　支払家賃30,000　保険料8,000　支払利息2,000\n\n' +
      '［決算整理事項］\n' +
      '1．期末商品棚卸高は¥25,000である。\n' +
      '2．売掛金の期末残高に対して2%の貸倒引当金を差額補充法により設定する。\n' +
      '3．建物（残存価額ゼロ、耐用年数25年）について定額法・間接法により減価償却を行う。\n' +
      '4．借入金¥100,000（年利率3%、利払いは元本返済時に一括）について、当期12月1日から3月31日までの4か月分の利息未払分を計上する。',
    rows: [
      [{ text: '損益計算書', header: true, colSpan: 2 }],
      [{ text: 'Ⅰ　売上高' }, { text: '420,000', align: 'right' }],
      [{ text: 'Ⅱ　売上原価' }, { blank: 'cogs', align: 'right' }],
      [{ text: '　　売上総利益', bold: true }, { blank: 'gp', align: 'right', bold: true }],
      [{ text: 'Ⅲ　販売費及び一般管理費', sub: true }, { text: '' }],
      [{ text: '　　給料' }, { text: '60,000', align: 'right' }],
      [{ text: '　　支払家賃' }, { text: '30,000', align: 'right' }],
      [{ text: '　　保険料' }, { text: '8,000', align: 'right' }],
      [{ text: '　　貸倒引当金繰入' }, { blank: 'kurinyu', align: 'right' }],
      [{ text: '　　減価償却費' }, { blank: 'genka', align: 'right' }],
      [{ text: '　　計' }, { blank: 'hankan', align: 'right' }],
      [{ text: '　　営業利益', bold: true }, { blank: 'eigyo', align: 'right', bold: true }],
      [{ text: 'Ⅳ　営業外収益（受取手数料）' }, { text: '5,000', align: 'right' }],
      [{ text: 'Ⅴ　営業外費用（支払利息）' }, { blank: 'shiharai', align: 'right' }],
      [{ text: '　　当期純利益', bold: true }, { blank: 'junrieki', align: 'right', bold: true }],
      [{ text: '貸借対照表', header: true, colSpan: 2 }],
      [{ text: '【資産の部】', sub: true }, { text: '' }],
      [{ text: '　現金' }, { text: '50,000', align: 'right' }],
      [{ text: '　当座預金' }, { text: '200,000', align: 'right' }],
      [{ text: '　売掛金（貸倒引当金控除後）' }, { blank: 'uriage_net', align: 'right' }],
      [{ text: '　商品' }, { blank: 'shohin', align: 'right' }],
      [{ text: '　建物（帳簿価額）' }, { blank: 'tatemono', align: 'right' }],
      [{ text: '　資産合計', bold: true }, { blank: 'shisan_total', align: 'right', bold: true }],
      [{ text: '【負債の部】', sub: true }, { text: '' }],
      [{ text: '　買掛金' }, { text: '80,000', align: 'right' }],
      [{ text: '　借入金' }, { text: '100,000', align: 'right' }],
      [{ text: '　未払費用' }, { blank: 'miharai', align: 'right' }],
      [{ text: '　負債合計', bold: true }, { blank: 'fusai_total', align: 'right', bold: true }],
      [{ text: '【純資産の部】', sub: true }, { text: '' }],
      [{ text: '　資本金（当期純利益を含む）' }, { blank: 'shihonkin', align: 'right' }],
      [{ text: '　負債・純資産合計', bold: true }, { blank: 'goukei', align: 'right', bold: true }],
    ],
    blanks: [
      { id: 'cogs', answer: '255000' },
      { id: 'gp', answer: '165000' },
      { id: 'kurinyu', answer: '2000' },
      { id: 'genka', answer: '16000' },
      { id: 'hankan', answer: '116000' },
      { id: 'eigyo', answer: '49000' },
      { id: 'shiharai', answer: '3000' },
      { id: 'junrieki', answer: '51000' },
      { id: 'uriage_net', answer: '147000' },
      { id: 'shohin', answer: '25000' },
      { id: 'tatemono', answer: '312000' },
      { id: 'shisan_total', answer: '734000' },
      { id: 'miharai', answer: '1000' },
      { id: 'fusai_total', answer: '181000' },
      { id: 'shihonkin', answer: '553000' },
      { id: 'goukei', answer: '734000' },
    ],
    points: 30,
    note:
      '売上原価＝期首商品20,000＋当期仕入260,000－期末商品25,000＝255,000円。貸倒引当金繰入＝150,000×2%－1,000＝2,000円。減価償却費＝400,000÷25年＝16,000円。未払利息＝100,000×3%×4/12＝1,000円（支払利息2,000＋1,000＝3,000円）。当期純利益＝営業利益49,000＋営業外収益5,000－営業外費用3,000＝51,000円。',
  },
};
