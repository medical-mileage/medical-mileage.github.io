// このファイルは毎日の自動更新で書き換わります（ハブサイト 毎日更新タスク）。
// 書き換わるのは各 START〜END の区間だけです。手で直す場合は、データ元（トラッカー・note・Instagram）の方を直してください。
window.SITE_DATA = (function () {

  // PICKUP-DATA-START（ポイ活還元率トラッカーの「比較」シートから毎日更新）
  var pickMonth = '12月';
  var pickUpdated = '2026-12-02';
  var picks = [
    { rank: '01', site: 'モッピー', name: 'カタール航空', now: '3.5%', usual: '1.3%', up: 'いつもの約2.7倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=6749' },
    { rank: '02', site: 'モッピー', name: 'JCBカードW', now: '14,000P', usual: '7,212P', up: 'いつもの約1.9倍', href: 'https://pc.moppy.jp/ad/detail.php?site_id=140425' },
    { rank: '03', site: 'モッピー', name: 'Skyscanner（ホテル）', now: '4.0%', usual: '2.2%', up: 'いつもの約1.8倍', href: 'https://pc.moppy.jp/shopping/detail.php?site_id=6830' },
    { rank: '04', site: 'ハピタス', name: 'カタール航空', now: '2.8%', usual: '1.7%', up: 'いつもの約1.6倍', href: 'https://hapitas.jp/item/detail/itemid/92712' }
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
  var feedUpdated = '2026-12-02';
  var feed = [
    { source: 'Instagram', date: '2026.12.01', isNew: true, title: '窓から見える翼の先、なんで反り上がっているか知っていましたか？', href: 'https://www.instagram.com/reel/DgZ7jkpN_Gm/' },
    { source: 'note', date: '2026.12.01', isNew: true, title: '同じマイルでドア付き個室か扉なしか｜ビジネスクラス“機材ガチャ”の見抜き方【2026年冬版】', href: 'https://note.com/kentytimes_com/n/nad17c28dd8ef' },
    { source: 'Instagram', date: '2026.11.30', isNew: true, title: 'エコノミーなのに、横になって寝られる席があるって知っていましたか？', href: 'https://www.instagram.com/reel/DgXXMtoBohI/' },
    { source: 'note', date: '2026.11.30', isNew: true, title: '【12/28締切】モッピーJAL実質80%｜広告1万Pは間に合う？還元率30日ログで判定', href: 'https://note.com/kentytimes_com/n/n7b0e8d58eb25' },
    { source: 'note', date: '2026.11.30', isNew: true, title: '【実数公開】8.7万Ponta→約5.4万JALマイル｜12/31締切に間に合う交換ルート', href: 'https://note.com/kentytimes_com/n/n3aaf9d0abfb5' },
    { source: 'note', date: '2026.11.30', isNew: true, title: '数千マイルじゃ何もできない？ロータスマイルの使い道8つを手元の5,770マイルで調べた', href: 'https://note.com/kentytimes_com/n/n0cc38f98b585' },
    { source: 'note', date: '2026.11.30', isNew: true, title: 'ANA国内線「シンプル」は座席指定が24時間前から｜年末年始に損しない5つの確認', href: 'https://note.com/kentytimes_com/n/n201803317f33' },
    { source: 'Instagram', date: '2026.11.29', isNew: true, title: '飛行機の窓、昔は四角かったって知っていましたか？', href: 'https://www.instagram.com/reel/DgUx586BV3g/' },
    { source: 'Instagram', date: '2026.11.27', isNew: false, title: '機内でトマトジュースが人気な理由、知っていましたか？', href: 'https://www.instagram.com/reel/DgPoULRhc1C/' },
    { source: 'Instagram', date: '2026.11.26', isNew: false, title: '飛行機で耳が痛くなる理由、知っていましたか？', href: 'https://www.instagram.com/reel/DgNDhVwtW47/' },
    { source: 'Instagram', date: '2026.11.25', isNew: false, title: 'パスポート、7月から7,000円も安くなったって知っていましたか？', href: 'https://www.instagram.com/reel/DgKeu41PRWj/' },
    { source: 'Instagram', date: '2026.11.24', isNew: false, title: '夜の飛行機、離着陸のときに機内が暗くなる理由、知っていましたか？', href: 'https://www.instagram.com/reel/DgH59cUiYVg/' }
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
