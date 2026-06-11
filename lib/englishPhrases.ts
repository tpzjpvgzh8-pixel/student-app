export interface Phrase {
  id: string;
  category: string;
  japanese: string;
  english: string;
  pronunciation: string;
  example: string;
}

export const PHRASE_CATEGORIES = [
  "学校・授業",
  "日常生活",
  "買い物",
  "医療・健康",
  "交通・移動",
  "友達・交流",
  "緊急時",
  "銀行・お金",
];

export const PHRASES: Phrase[] = [
  // 学校・授業
  { id: "s1", category: "学校・授業", japanese: "授業を欠席します", english: "I will be absent from class today.", pronunciation: "アイ ウィル ビー アブセント フロム クラス トゥデイ", example: "I will be absent from class today due to a fever." },
  { id: "s2", category: "学校・授業", japanese: "もう一度説明してもらえますか？", english: "Could you explain that again?", pronunciation: "クッジュー エクスプレイン ザット アゲイン？", example: "I didn't quite understand. Could you explain that again?" },
  { id: "s3", category: "学校・授業", japanese: "レポートの締め切りはいつですか？", english: "When is the deadline for the report?", pronunciation: "ウェン イズ ザ デッドライン フォー ザ レポート？", example: "Excuse me, when is the deadline for the report?" },
  { id: "s4", category: "学校・授業", japanese: "図書館はどこですか？", english: "Where is the library?", pronunciation: "ウェア イズ ザ ライブラリー？", example: "Excuse me, where is the library?" },
  { id: "s5", category: "学校・授業", japanese: "奨学金の申請方法を教えてください", english: "How do I apply for a scholarship?", pronunciation: "ハウ ドゥ アイ アプライ フォー ア スカラーシップ？", example: "How do I apply for a scholarship at this university?" },
  // 日常生活
  { id: "d1", category: "日常生活", japanese: "おはようございます", english: "Good morning!", pronunciation: "グッド モーニング！", example: "Good morning! How are you today?" },
  { id: "d2", category: "日常生活", japanese: "調子はどうですか？", english: "How are you doing?", pronunciation: "ハウ アー ユー ドゥーイング？", example: "Hey! How are you doing these days?" },
  { id: "d3", category: "日常生活", japanese: "手伝ってもらえますか？", english: "Could you help me?", pronunciation: "クッジュー ヘルプ ミー？", example: "Excuse me, could you help me find this address?" },
  { id: "d4", category: "日常生活", japanese: "ありがとうございます", english: "Thank you very much!", pronunciation: "サンキュー ベリー マッチ！", example: "Thank you very much for your help!" },
  { id: "d5", category: "日常生活", japanese: "すみません、もう少しゆっくり話してください", english: "Could you speak more slowly, please?", pronunciation: "クッジュー スピーク モア スローリー プリーズ？", example: "I'm still learning English. Could you speak more slowly, please?" },
  // 買い物
  { id: "b1", category: "買い物", japanese: "これはいくらですか？", english: "How much is this?", pronunciation: "ハウ マッチ イズ ディス？", example: "Excuse me, how much is this?" },
  { id: "b2", category: "買い物", japanese: "試着してもいいですか？", english: "Can I try this on?", pronunciation: "キャン アイ トライ ディス オン？", example: "This looks nice. Can I try this on?" },
  { id: "b3", category: "買い物", japanese: "返品できますか？", english: "Can I return this?", pronunciation: "キャン アイ リターン ディス？", example: "It doesn't fit. Can I return this?" },
  { id: "b4", category: "買い物", japanese: "クレジットカードで払えますか？", english: "Do you accept credit cards?", pronunciation: "ドゥー ユー アクセプト クレジット カーズ？", example: "Do you accept credit cards or cash only?" },
  { id: "b5", category: "買い物", japanese: "袋に入れてもらえますか？", english: "Could I get a bag?", pronunciation: "クッダイ ゲット ア バッグ？", example: "Could I get a bag for this, please?" },
  // 医療・健康
  { id: "m1", category: "医療・健康", japanese: "病院に行きたいです", english: "I need to go to the hospital.", pronunciation: "アイ ニード トゥ ゴー トゥ ザ ホスピタル", example: "I don't feel well. I need to go to the hospital." },
  { id: "m2", category: "医療・健康", japanese: "頭が痛いです", english: "I have a headache.", pronunciation: "アイ ハブ ア ヘッドエイク", example: "I have a headache and a fever." },
  { id: "m3", category: "医療・健康", japanese: "薬局はどこですか？", english: "Where is the nearest pharmacy?", pronunciation: "ウェア イズ ザ ニアレスト ファーマシー？", example: "Excuse me, where is the nearest pharmacy?" },
  { id: "m4", category: "医療・健康", japanese: "健康保険があります", english: "I have health insurance.", pronunciation: "アイ ハブ ヘルス インシュランス", example: "I have health insurance. Which forms do I need to fill out?" },
  { id: "m5", category: "医療・健康", japanese: "アレルギーがあります", english: "I have an allergy to...", pronunciation: "アイ ハブ アン アラジー トゥ...", example: "I have an allergy to peanuts." },
  // 交通・移動
  { id: "t1", category: "交通・移動", japanese: "〜駅に行きたいです", english: "I'd like to go to ... station.", pronunciation: "アイド ライク トゥ ゴー トゥ ... ステーション", example: "I'd like to go to Central Station. Which bus should I take?" },
  { id: "t2", category: "交通・移動", japanese: "バスはどこで乗りますか？", english: "Where do I catch the bus?", pronunciation: "ウェア ドゥー アイ キャッチ ザ バス？", example: "Where do I catch the bus to downtown?" },
  { id: "t3", category: "交通・移動", japanese: "次の電車は何時ですか？", english: "What time is the next train?", pronunciation: "ワット タイム イズ ザ ネクスト トレイン？", example: "What time is the next train to the airport?" },
  { id: "t4", category: "交通・移動", japanese: "道に迷ってしまいました", english: "I'm lost. Can you help me?", pronunciation: "アイム ロスト。キャン ユー ヘルプ ミー？", example: "I'm lost. Can you help me find this address?" },
  { id: "t5", category: "交通・移動", japanese: "タクシーを呼んでもらえますか？", english: "Could you call a taxi for me?", pronunciation: "クッジュー コール ア タクシー フォー ミー？", example: "Could you call a taxi for me, please?" },
  // 友達・交流
  { id: "f1", category: "友達・交流", japanese: "はじめまして", english: "Nice to meet you!", pronunciation: "ナイス トゥ ミート ユー！", example: "Hi! Nice to meet you. I'm an international student from Japan." },
  { id: "f2", category: "友達・交流", japanese: "一緒に昼食を食べませんか？", english: "Would you like to have lunch together?", pronunciation: "ウッジュー ライク トゥ ハブ ランチ トゥゲザー？", example: "I know a good place. Would you like to have lunch together?" },
  { id: "f3", category: "友達・交流", japanese: "週末何をしますか？", english: "What are you doing this weekend?", pronunciation: "ワット アー ユー ドゥーイング ディス ウィークエンド？", example: "What are you doing this weekend? Any plans?" },
  { id: "f4", category: "友達・交流", japanese: "連絡先を交換しましょう", english: "Let's exchange contact information.", pronunciation: "レッツ エクスチェンジ コンタクト インフォメーション", example: "It was great meeting you! Let's exchange contact information." },
  { id: "f5", category: "友達・交流", japanese: "英語を教えてもらえますか？", english: "Could you help me with my English?", pronunciation: "クッジュー ヘルプ ミー ウィズ マイ イングリッシュ？", example: "Could you help me with my English? I'm still learning." },
  // 緊急時
  { id: "e1", category: "緊急時", japanese: "助けてください！", english: "Help me, please!", pronunciation: "ヘルプ ミー、プリーズ！", example: "Help me, please! I've been robbed!" },
  { id: "e2", category: "緊急時", japanese: "警察を呼んでください", english: "Please call the police!", pronunciation: "プリーズ コール ザ ポリース！", example: "There's an emergency. Please call the police!" },
  { id: "e3", category: "緊急時", japanese: "救急車を呼んでください", english: "Please call an ambulance!", pronunciation: "プリーズ コール アン アンビュランス！", example: "Someone is injured. Please call an ambulance!" },
  { id: "e4", category: "緊急時", japanese: "パスポートをなくしました", english: "I lost my passport.", pronunciation: "アイ ロスト マイ パスポート", example: "I lost my passport. What should I do?" },
  { id: "e5", category: "緊急時", japanese: "大使館に連絡したいです", english: "I need to contact my embassy.", pronunciation: "アイ ニード トゥ コンタクト マイ エンバシー", example: "I need to contact my embassy. Could you help me?" },
  // 銀行・お金
  { id: "k1", category: "銀行・お金", japanese: "口座を開設したいです", english: "I'd like to open a bank account.", pronunciation: "アイド ライク トゥ オープン ア バンク アカウント", example: "I'd like to open a bank account. What documents do I need?" },
  { id: "k2", category: "銀行・お金", japanese: "両替をしたいです", english: "I'd like to exchange currency.", pronunciation: "アイド ライク トゥ エクスチェンジ カレンシー", example: "I'd like to exchange Japanese yen to US dollars." },
  { id: "k3", category: "銀行・お金", japanese: "ATMの使い方を教えてください", english: "How do I use the ATM?", pronunciation: "ハウ ドゥー アイ ユーズ ザ エーティーエム？", example: "This is my first time. How do I use the ATM?" },
  { id: "k4", category: "銀行・お金", japanese: "送金をしたいです", english: "I'd like to send money overseas.", pronunciation: "アイド ライク トゥ センド マニー オーバーシーズ", example: "I'd like to send money overseas to Japan." },
  { id: "k5", category: "銀行・お金", japanese: "カードが使えません", english: "My card is not working.", pronunciation: "マイ カード イズ ノット ワーキング", example: "My card is not working. Can you help me?" },
];
