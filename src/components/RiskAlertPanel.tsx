import type { AlertItem, Employee } from "../types/support";

interface RiskAlertPanelProps {
  alerts: AlertItem[];
  employees: Employee[];
  onSelectEmployee: (id: string) => void;
}

const priorityClassMap: Record<AlertItem["priority"], string> = {
  danger: "border-rose-200 bg-rose-50 text-rose-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  info: "border-blue-200 bg-blue-50 text-blue-700",
};

const priorityLabelMap: Record<AlertItem["priority"], string> = {
  danger: "緊急",
  warning: "注意",
  info: "確認",
};

export default function RiskAlertPanel({
  alerts,
  employees,
  onSelectEmployee,
}: RiskAlertPanelProps) {
  const sortedAlerts = [...alerts].sort((a, b) => {
    const order = { danger: 0, warning: 1, info: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-bold text-blue-600">Risk Alert</p>
        <h3 className="text-2xl font-black text-slate-900">
          対応優先度アラート
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          面談予定日、リスクレベル、配慮プランの状態から、確認が必要な項目を自動表示します。
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <AlertSummary
          label="緊急"
          count={alerts.filter((item) => item.priority === "danger").length}
          className="border-rose-200 bg-rose-50 text-rose-700"
        />
        <AlertSummary
          label="注意"
          count={alerts.filter((item) => item.priority === "warning").length}
          className="border-amber-200 bg-amber-50 text-amber-700"
        />
        <AlertSummary
          label="確認"
          count={alerts.filter((item) => item.priority === "info").length}
          className="border-blue-200 bg-blue-50 text-blue-700"
        />
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-black text-slate-900">アラート一覧</h3>
        <p className="mb-5 text-sm text-slate-500">
          クリックすると対象者詳細に移動できます。
        </p>

        {sortedAlerts.length === 0 ? (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-700">
            <p className="font-black">現在、重大なアラートはありません。</p>
            <p className="mt-1 text-sm">定期面談と支援プランの確認を継続してください。</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAlerts.map((alert) => {
              const employee = employees.find((item) => item.id === alert.employeeId);

              return (
                <button
                  key={alert.id}
                  onClick={() => onSelectEmployee(alert.employeeId)}
                  className="w-full rounded-3xl border border-slate-100 bg-slate-50 p-4 text-left transition hover:bg-white"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-black ${priorityClassMap[alert.priority]}`}
                        >
                          {priorityLabelMap[alert.priority]}
                        </span>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">
                          {alert.category}
                        </span>
                      </div>

                      <p className="mt-3 text-lg font-black text-slate-900">
                        {alert.employeeName}
                      </p>
                      <p className="mt-1 leading-6 text-slate-600">{alert.message}</p>
                    </div>

                    <div className="rounded-2xl bg-white px-4 py-3 text-sm text-slate-500 md:text-right">
                      <p className="font-bold text-slate-700">{employee?.department}</p>
                      <p>{employee?.role}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function AlertSummary({
  label,
  count,
  className,
}: {
  label: string;
  count: number;
  className: string;
}) {
  return (
    <div className={`rounded-3xl border p-5 shadow-sm ${className}`}>
      <p className="text-sm font-black">{label}</p>
      <p className="mt-2 text-4xl font-black">{count}</p>
      <p className="mt-1 text-sm">件</p>
    </div>
  );
}