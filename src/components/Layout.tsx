type TabKey =
  | "dashboard"
  | "employees"
  | "interviews"
  | "plans"
  | "alerts"
  | "reports";

interface LayoutProps {
  activeTab: TabKey;
  onChangeTab: (tab: TabKey) => void;
  children: React.ReactNode;
  onResetDemo: () => void;
}

const navItems: { key: TabKey; label: string; description: string }[] = [
  { key: "dashboard", label: "ダッシュボード", description: "全体状況" },
  { key: "employees", label: "対象者管理", description: "社員・利用者" },
  { key: "interviews", label: "面談記録", description: "相談内容" },
  { key: "plans", label: "配慮プラン", description: "合理的配慮" },
  { key: "alerts", label: "アラート", description: "要対応" },
  { key: "reports", label: "レポート", description: "A4印刷" },
];

export default function Layout({
  activeTab,
  onChangeTab,
  children,
  onResetDemo,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="no-print fixed left-0 top-0 hidden h-screen w-72 border-r border-slate-200 bg-white p-5 lg:block">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-600">
            Work Support
          </p>
          <h1 className="mt-2 text-2xl font-black text-slate-900">
            Compass
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            合理的配慮・面談記録・定着支援を一元管理する企業向け支援アプリ
          </p>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.key;

            return (
              <button
                key={item.key}
                onClick={() => onChangeTab(item.key)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  isActive
                    ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm"
                    : "border-transparent text-slate-600 hover:bg-slate-50"
                }`}
              >
                <div className="font-bold">{item.label}</div>
                <div className="text-xs text-slate-400">{item.description}</div>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onResetDemo}
          className="mt-8 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50"
        >
          デモデータに戻す
        </button>
      </aside>

      <main className="lg:pl-72">
        <header className="no-print sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur lg:px-8">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-400">
                Portfolio Application
              </p>
              <h2 className="text-xl font-black text-slate-900 lg:text-2xl">
                合理的配慮・就労定着支援 管理システム
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 lg:hidden">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => onChangeTab(item.key)}
                  className={`rounded-full px-3 py-2 text-xs font-bold ${
                    activeTab === item.key
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}