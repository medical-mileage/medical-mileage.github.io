// このファイルは毎日の自動更新で書き換わります（ハブサイト 毎日更新タスク）。
// 書き換わるのは各 START〜END の区間だけです。手で直す場合は、データ元（トラッカー・note・Instagram）の方を直してください。
window.SITE_DATA = (function () {

  // PICKUP-DATA-START（ポイ活還元率トラッカーの「比較」シートから毎日更新）
  var pickMonth = '12月';
  var pickUpdated = '2026-12-22';
  var picks = [
    { rank: '01', site: 'モッピー', name: 'Trip.com（航空券）', now: '3.0%', usual: '1.0%', up: 'いつもの約3.0倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=4876' },
    { rank: '02', site: 'モッピー', name: 'Apple公式サイト', now: '4.0%', usual: '1.4%', up: 'いつもの約2.9倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=6716' },
    { rank: '03', site: 'モッピー', name: 'カタール航空', now: '3.0%', usual: '1.5%', up: 'いつもの約2.0倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=6749' },
    { rank: '04', site: 'ハピタス', name: '楽天トラベル', now: '3.0%', usual: '1.5%', up: 'いつもの約2.0倍', href: 'https://hapitas.jp/item/detail/itemid/40766' }
  ];
  // PICKUP-DATA-END

  // INVITE-DATA-START（ポイ活還元率トラッカーの「友達紹介 今月の比較」シートから更新。読者がもらえる特典だけを書く）
  var inviteMonth = '2026年12月';
  var bonuses = {
    moppy: { bonus: '最大2,000円分', detail: '入会月の翌々月末までに広告利用5,000P以上で＋2,000P。さらに紹介経由の新規入会者から抽選2,000名にセブン-イレブン「選べるドリンクギフト」', period: '12/31まで' },
    hapitas: { bonus: '最大2,300円分', detail: 'ログインで100pt、広告利用5,000pt有効で＋1,400pt。ほかに新規登録者キャンペーン最大500pt、ハピタススマート300pt（iOSのみ）', period: '12/31まで' },
    fancrew: { bonus: '4,500pt（450円分）', detail: '会員登録→SMS認証→モニター応募・当選→提出物の提出で4,500pt（通常3,000pt）。付与はモニター完了後、翌月25日前後', period: '12/31まで' }
  };
  // INVITE-DATA-END

  // FEED-DATA-START（Instagram・noteの新着。毎日自動更新。新しい順）
  var feedUpdated = '2026-12-22';
  var feed = [
    { source: 'Instagram', date: '2026.12.21', isNew: true, title: 'ビジネスクラスなのに、ダブルベッドになる席があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhNbZuGCb-8/' },
    { source: 'Instagram', date: '2026.12.20', isNew: true, title: '飛行機の中に、寝室とシャワーがある部屋があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhK2tlPBTGf/' },
    { source: 'Instagram', date: '2026.12.18', isNew: false, title: '【保存版】エコノミーで横になれる席、5つ知っていますか？', href: 'https://www.instagram.com/reel/DhFtAscusb5/' },
    { source: 'Instagram', date: '2026.12.17', isNew: false, title: '同じJALのビジネスクラスでも、ドアがあるのは1機種だけって知っていましたか？', href: 'https://www.instagram.com/reel/DhDINzJyP6c/' },
    { source: 'note', date: '2026.12.16', isNew: false, title: '【還元率ログ30日】年末年始のポイ活、連休まで待つと得する案件・損する案件', href: 'https://note.com/kentytimes_com/n/n6eebd94cbdc6' },
    { source: 'note', date: '2026.12.16', isNew: false, title: '「ポイ活は土日」は半分だけ正解｜還元率ログ30日で見えた金曜の上げと月曜の下げ', href: 'https://note.com/kentytimes_com/n/n90667046bf26' },
    { source: 'Instagram', date: '2026.12.16', isNew: false, title: 'エコノミーで、2人で横になれる席があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhAjeS9OV_9/' },
    { source: 'Instagram', date: '2026.12.15', isNew: false, title: '窓がないのに、外が見える席があるって知っていましたか？', href: 'https://www.instagram.com/reel/Dg9-oaORwNn/' },
    { source: 'Instagram', date: '2026.12.14', isNew: false, title: 'ビジネスクラスなのに、背もたれが倒れない席があるって知っていましたか？', href: 'https://www.instagram.com/reel/Dg7Z1OHBMs4/' },
    { source: 'Instagram', date: '2026.12.13', isNew: false, title: 'エコノミーの1列を、まるごとベッドにできるって知っていましたか？', href: 'https://www.instagram.com/reel/Dg41CV-OLTZ/' },
    { source: 'Instagram', date: '2026.12.09', isNew: false, title: 'リクライニングしても、後ろの人を気にしなくていい席があるって知っていましたか？', href: 'https://www.instagram.com/reel/Dguh2xVhu6M/' },
    { source: 'Instagram', date: '2026.12.08', isNew: false, title: '足元が広い最前列の席、実は「ないもの」が3つあるって知っていましたか？', href: 'https://www.instagram.com/reel/Dgr9DyIBCaC/' }
  ];
  // FEED-DATA-END

  // REVIEWS-DATA-START（noteの実際の搭乗記だけ。空ならセクションごと非表示）
  var reviews = [
    { cls: 'エコノミー', title: '学生航空券でドイツへ｜キャセイパシフィック航空・香港乗り継ぎのリアルな搭乗記', date: '2026.10.06', href: 'https://note.com/kentytimes_com/n/n89790e8b08cd' },
    { cls: 'エコノミー', title: 'アジアマイルの特典航空券でJALに搭乗｜医学生の福岡弾丸搭乗記', date: '2026.08.24', href: 'https://note.com/kentytimes_com/n/n90f18dbd7dff' }
  ];
  // REVIEWS-DATA-END

  return { pickMonth: pickMonth, pickUpdated: pickUpdated, picks: picks, inviteMonth: inviteMonth, bonuses: bonuses, feedUpdated: feedUpdated, feed: feed, reviews: reviews };
})();
