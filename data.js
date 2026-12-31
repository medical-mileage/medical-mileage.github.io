// このファイルは毎日の自動更新で書き換わります（ハブサイト 毎日更新タスク）。
// 書き換わるのは各 START〜END の区間だけです。手で直す場合は、データ元（トラッカー・note・Instagram）の方を直してください。
window.SITE_DATA = (function () {

  // PICKUP-DATA-START（ポイ活還元率トラッカーの「比較」シートから毎日更新）
  var pickMonth = '12月';
  var pickUpdated = '2026-12-31';
  var picks = [
    { rank: '01', site: 'ハピタス', name: 'ビックカメラ.com', now: '5.0%', usual: '2.0%', up: 'いつもの約2.5倍', href: 'https://hapitas.jp/item/detail/itemid/41471/' },
    { rank: '02', site: 'ハピタス', name: 'JCBカードW（39歳以下限定）', now: '18,000pt', usual: '8,000pt', up: 'いつもの約2.3倍', href: 'https://hapitas.jp/item/detail/itemid/73806/' },
    { rank: '03', site: 'モッピー', name: '三井住友銀行 Olive', now: '24,000P', usual: '12,000P', up: 'いつもの約2.0倍', href: 'https://pc.moppy.jp/ad/detail.php?site_id=155058' },
    { rank: '04', site: 'モッピー', name: 'ビックカメラ.com', now: '5.5%', usual: '2.8%', up: 'いつもの約2.0倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=1066' }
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
  var feedUpdated = '2026-12-28';
  var feed = [
    { source: 'Instagram', date: '2026.12.27', isNew: true, title: 'モッピーのポイント交換が、12月28日（月）15:00から1月4日（月）12:00まで止まります', href: 'https://www.instagram.com/p/Dhc-yNLD9eh/' },
    { source: 'Instagram', date: '2026.12.27', isNew: true, title: '同じJALのビジネスクラスでも、横になれない席があるって知っていましたか？', href: 'https://www.instagram.com/reel/Dhc4Ns6KzBc/' },
    { source: 'Instagram', date: '2026.12.26', isNew: true, title: '飛行機の座席の「知ってた？」、全部で何話あるか知っていますか？', href: 'https://www.instagram.com/p/DhaTeufj-j6/' },
    { source: 'note', date: '2026.12.25', isNew: true, title: '【1月1日から100Wh】年末年始の帰りの便で持ち込めないモバイルバッテリーの見分け方', href: 'https://note.com/medical_mileage/n/n724cf42e8e70' },
    { source: 'note', date: '2026.12.25', isNew: true, title: '【大雪で欠航】ホテル代は原則自腹。欠航前に手数料0円で動く方法｜国内線6社のルール', href: 'https://note.com/medical_mileage/n/nf87c2c937583' },
    { source: 'Instagram', date: '2026.12.25', isNew: true, title: '年末年始の飛行機、席を選ぶ前に知っておきたい5つ、知っていますか？', href: 'https://www.instagram.com/reel/DhXukzGt2HP/' },
    { source: 'Instagram', date: '2026.12.24', isNew: false, title: 'エコノミーの1列がベッドになる席、ユナイテッド航空にも来るって知っていましたか？', href: 'https://www.instagram.com/reel/DhVJx_HgERG/' },
    { source: 'Instagram', date: '2026.12.23', isNew: false, title: '同じ787のエコノミーでも、横に並ぶ席の数が違うって知っていましたか？', href: 'https://www.instagram.com/reel/DhSk_KQPAAO/' },
    { source: 'Instagram', date: '2026.12.22', isNew: false, title: '飛行機の天井裏に、秘密のベッドがあるって知っていましたか？', href: 'https://www.instagram.com/reel/DhQAMKxhobN/' },
    { source: 'Instagram', date: '2026.12.21', isNew: false, title: 'ビジネスクラスなのに、ダブルベッドになる席があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhNbZuGCb-8/' },
    { source: 'Instagram', date: '2026.12.20', isNew: false, title: '飛行機の中に、寝室とシャワーがある部屋があるって知っていましたか？', href: 'https://www.instagram.com/reel/DhK2tlPBTGf/' },
    { source: 'Instagram', date: '2026.12.18', isNew: false, title: '【保存版】エコノミーで横になれる席、5つ知っていますか？', href: 'https://www.instagram.com/reel/DhFtAscusb5/' }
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
