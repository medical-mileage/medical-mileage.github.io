// このファイルは毎日の自動更新で書き換わります（ハブサイト 毎日更新タスク）。
// 書き換わるのは各 START〜END の区間だけです。手で直す場合は、データ元（トラッカー・note・Instagram）の方を直してください。
window.SITE_DATA = (function () {

  // PICKUP-DATA-START（ポイ活還元率トラッカーの「比較」シートから毎日更新）
  var pickMonth = '1月';
  var pickUpdated = '2027-01-01';
  var picks = [
    { rank: '01', site: 'モッピー', name: 'JCBカードW（39歳以下限定）', now: '14,000P', usual: '5,000P', up: 'いつもの約2.8倍', href: 'https://pc.moppy.jp/ad/detail.php?site_id=140425' },
    { rank: '02', site: 'ハピタス', name: 'JCBカードW（39歳以下限定）', now: '18,000pt', usual: '8,000pt', up: 'いつもの約2.3倍', href: 'https://hapitas.jp/item/detail/itemid/73806/' },
    { rank: '03', site: 'モッピー', name: 'dカード', now: '4,000P', usual: '2,400P', up: 'いつもの約1.7倍', href: 'https://pc.moppy.jp/ad/detail.php?site_id=154753' },
    { rank: '04', site: 'ハピタス', name: 'dカード', now: '5,000pt', usual: '3,000pt', up: 'いつもの約1.7倍', href: 'https://hapitas.jp/item/detail/itemid/52831/' }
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
  var feedUpdated = '2027-01-01';
  var feed = [
    { source: 'Instagram', date: '2026.12.31', isNew: true, title: '今年の1月に、ゼロから始めたポイ活。', href: 'https://www.instagram.com/p/DhnWIc1j741/' },
    { source: 'Instagram', date: '2026.12.31', isNew: true, title: 'ビジネスクラスの中に、4人部屋があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhnLW9ggifc/' },
    { source: 'Instagram', date: '2026.12.30', isNew: true, title: '同じビジネスクラスなのに、いちばん前の1列だけ別物って知っていましたか？', href: 'https://www.instagram.com/reel/Dhkmlw_xamX/' },
    { source: 'Instagram', date: '2026.12.30', isNew: true, title: 'ポイントアップは、8割が1週間以内に終わるって知っていましたか？', href: 'https://www.instagram.com/reel/Dhjowdzh61C/' },
    { source: 'Instagram', date: '2026.12.29', isNew: true, title: '近い海外へ飛ぶビジネスクラスなのに、全部の席がベッドになるって知っていましたか？', href: 'https://www.instagram.com/reel/DhiBwwsBqmd/' },
    { source: 'Instagram', date: '2026.12.28', isNew: false, title: '2027年の最初のフライトで、FLY ON ポイントが5,000増える人がいるって知っていましたか？', href: 'https://www.instagram.com/reel/Dhfc98tB9Lg/' },
    { source: 'Instagram', date: '2026.12.28', isNew: false, title: 'JALの「JALunLun 新春セール2027」が、1月4日（月）17時から始まります（1月20日まで）', href: 'https://www.instagram.com/p/DhfMld3IxvQ/' },
    { source: 'Instagram', date: '2026.12.28', isNew: false, title: '2月のANA国内線は、参加登録をして対象の運賃で乗ると、マイルが20〜50%上乗せされます', href: 'https://www.instagram.com/p/DheywllIxTA/' },
    { source: 'Instagram', date: '2026.12.27', isNew: false, title: 'モッピーのポイント交換が、12月28日（月）15:00から1月4日（月）12:00まで止まります', href: 'https://www.instagram.com/p/Dhc-yNLD9eh/' },
    { source: 'Instagram', date: '2026.12.27', isNew: false, title: '同じJALのビジネスクラスでも、横になれない席があるって知っていましたか？', href: 'https://www.instagram.com/reel/Dhc4Ns6KzBc/' },
    { source: 'Instagram', date: '2026.12.26', isNew: false, title: '飛行機の座席の「知ってた？」、全部で何話あるか知っていますか？', href: 'https://www.instagram.com/p/DhaTeufj-j6/' },
    { source: 'note', date: '2026.12.25', isNew: false, title: '【1月1日から100Wh】年末年始の帰りの便で持ち込めないモバイルバッテリーの見分け方', href: 'https://note.com/medical_mileage/n/n724cf42e8e70' }
  ];
  // FEED-DATA-END

  // REVIEWS-DATA-START（noteの実際の搭乗記だけ。空ならセクションごと非表示）
  var reviews = [
    { cls: 'エコノミー', title: '学生航空券でドイツへ｜キャセイパシフィック航空・香港乗り継ぎのリアルな搭乗記', date: '2026.10.06', href: 'https://note.com/medical_mileage/n/n89790e8b08cd' },
    { cls: 'エコノミー', title: 'アジアマイルの特典航空券でJALに搭乗｜医学生の福岡弾丸搭乗記', date: '2026.08.24', href: 'https://note.com/medical_mileage/n/n90f18dbd7dff' }
  ];
  // REVIEWS-DATA-END

  return { pickMonth: pickMonth, pickUpdated: pickUpdated, picks: picks, inviteMonth: inviteMonth, bonuses: bonuses, feedUpdated: feedUpdated, feed: feed, reviews: reviews };
})();
