import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { AdConfig } from '../types';

export type LegalTab = 'privacy' | 'terms' | 'contact';

interface LegalPagesViewProps {
  initialTab: LegalTab;
  adConfig: AdConfig;
  onBack: () => void;
}

export const LegalPagesView: React.FC<LegalPagesViewProps> = ({
  initialTab,
  adConfig,
  onBack,
}) => {
  const [tab, setTab] = useState<LegalTab>(initialTab);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>ゲーム広場に戻る</span>
        </button>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          {(
            [
              { id: 'privacy', label: 'プライバシーポリシー' },
              { id: 'terms', label: '利用規約・免責事項' },
              { id: 'contact', label: '運営者情報・お問い合わせ' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'privacy' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              プライバシーポリシー
            </h1>
            <p className="mt-1 text-xs text-slate-500">制定日：2026年11月29日</p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">
              1. 広告の配信について
            </h2>
            <p>
              当サイト（JUPPON｜10分パーティーゲームズ）は、第三者配信の広告サービス（Google AdSense 等）およびアフィリエイトプログラムを利用する場合があります。
            </p>
            <p>
              広告配信事業者は、ユーザーの興味に応じた商品やサービスの広告を表示するため、当サイトや他サイトへのアクセスに関する情報「Cookie」（氏名、住所、メールアドレス、電話番号は含まれません）を使用することがあります。
            </p>
            <p>
              Google AdSense に関して、このプロセスの詳細や情報が広告配信事業者に使用されないようにする設定方法は、Google の広告設定およびポリシーページにてご確認いただけます。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">
              2. アクセス解析およびローカルストレージについて
            </h2>
            <p>
              当サイトでは、ゲームの進行状況や設定（プレイヤー名、効果音設定、統計など）をお使いのブラウザ内に保存するために LocalStorage を使用します。これらのデータが外部サーバーへ自動送信されることはありません。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">
              3. 個人情報の利用目的
            </h2>
            <p>
              当サイトのお問い合わせフォーム等を通じてご提供いただいたお名前・メールアドレス等の個人情報は、ご質問に対する回答および必要な情報のご連絡のみに利用し、法令に基づく場合を除き第三者へ開示いたしません。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">
              4. プライバシーポリシーの変更
            </h2>
            <p>
              当サイトは、法令の変更や運営方針の見直しに伴い、事前の予告なく本ポリシーを改定することがあります。改定後の内容は本ページに掲載した時点で効力を生じるものとします。
            </p>
          </section>
        </article>
      )}

      {tab === 'terms' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              利用規約・免責事項
            </h1>
            <p className="mt-1 text-xs text-slate-500">制定日：2026年11月29日</p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">1. 利用条件</h2>
            <p>
              当サイトで公開しているすべてのブラウザゲームは、個人・法人を問わず無料でプレイいただけます。配信や動画投稿での利用も歓迎いたしますが、公序良俗に反する利用はご遠慮ください。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">2. 禁止事項</h2>
            <p>
              サイトへの過度な負荷をかける自動アクセス、コンテンツの無断複製・再配布、不正な改変行為を禁止します。
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-950">3. 免責事項</h2>
            <p>
              当サイトのゲームや掲載情報によって生じたトラブルや損害等について、運営者は一切の責任を負いかねます。また、リンク先・外部広告サイトで提供される商品やサービスについては、各提供元へ直接お問い合わせください。
            </p>
          </section>
        </article>
      )}

      {tab === 'contact' && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm text-slate-700">
          <div className="border-b border-slate-200 pb-4">
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              運営者情報・お問い合わせ
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              サイトに関するご意見・広告掲載・タイアップのご相談はこちらから受け付けています。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div>
              <p className="text-slate-500">サイト名</p>
              <p className="mt-0.5 font-semibold text-slate-900">JUPPON｜10分パーティーゲームズ</p>
            </div>
            <div>
              <p className="text-slate-500">運営者名</p>
              <p className="mt-0.5 font-semibold text-slate-900">{adConfig.operatorName}</p>
            </div>
            <div>
              <p className="text-slate-500">連絡先メールアドレス</p>
              <p className="mt-0.5 font-mono font-semibold text-slate-900">{adConfig.contactEmail}</p>
            </div>
            <div>
              <p className="text-slate-500">公開ドメイン設定</p>
              <p className="mt-0.5 font-mono text-slate-900">{adConfig.customDomain || 'GitHub Pages / 未設定'}</p>
            </div>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-950">
                送信内容を準備しました
              </h2>
              <p className="text-xs text-slate-600">
                静的サイト（GitHub Pages）環境ではメールサーバーを持たないため、下のボタンからメールアプリで直接送信するか、{adConfig.contactEmail} 宛にご連絡ください。
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`mailto:${adConfig.contactEmail}?subject=${encodeURIComponent(
                    `[JUPPON お問い合わせ] ${senderName}`
                  )}&body=${encodeURIComponent(
                    `お名前: ${senderName}\n返信先: ${senderEmail}\n\n${message}`
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>メールアプリを開いて送信</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setSenderName('');
                    setSenderEmail('');
                    setMessage('');
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  入力し直す
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitContact} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">お名前 / 会社名</label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="山田 太郎"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">メールアドレス</label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">お問い合わせ内容</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="ゲームのリクエスト、不具合報告、広告掲載・タイアップのご相談など..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                内容を確認して送信準備へ
              </button>
            </form>
          )}
        </article>
      )}
    </main>
  );
};
