import type { AlertItem, Employee, InterviewRecord, SupportPlan } from "../types/support";
import {
  employeeStatusClassMap,
  employeeStatusLabelMap,
  riskBadgeClassMap,
  riskLabelMap,
} from "../utils/risk";

interface DashboardProps {
  employees: Employee[];
  interviews: InterviewRecord[];
  plans: SupportPlan[];
  alerts: AlertItem[];
}

export default function Dashboard({
  employees,
  interviews,
  plans,
  alerts,
}: DashboardProps) {
  const highRiskCount = employees.filter((employee) => employee.risk === "high").length;
  const activePlanCount = plans.filter(
    (plan) => plan.status === "active" || plan.status === "review"
  ).length;
  const urgentAlertCount = alerts.filter((alert) => alert.priority === "danger").length;
  const recentInterviews = [...interviews]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-900 p-6 text-white shadow-xl">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-200">
            Work Support Compass
          </p>
          <h2 className="mt-3 text-3xl font-black lg:text-4xl">
            困りごとを、支援につながる業務データへ。
          </h2>
          <p className="mt-4 leading-7 text-blue-100">
            面談記録、合理的配慮、対応状況、リスクアラートを一元管理し、
            障害者雇用・復職支援・定着支援の現場を支えるポートフォリオアプリです。
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="登録対象者" value={`${employees.length}名`} sub="支援管理対象" />
        <SummaryCard label="高リスク" value={`${highRiskCount}件`} sub="早期対応推奨" />
        <SummaryCard label="実施中プラン" value={`${activePlanCount}件`} sub="配慮・支援中" />
        <SummaryCard label="緊急アラート" value={`${urgentAlertCount}件`} sub="確認が必要" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">対象者サマリー</h3>
              <p className="text-sm text-slate-500">状態・リスク・次回面談予定を確認</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">氏名</th>
                  <th className="px-4 py-3">部署</th>
                  <th className="px-4 py-3">状態</th>
                  <th className="px-4 py-3">リスク</th>
                  <th className="px-4 py-3">次回面談</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((employee) => (
                  <tr key={employee.id} className="bg-white">
                    <td className="px-4 py-3 font-bold text-slate-800">{employee.name}</td>
                    <td className="px-4 py-3 text-slate-500">{employee.department}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${employeeStatusClassMap[employee.status]}`}
                      >
                        {employeeStatusLabelMap[employee.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${riskBadgeClassMap[employee.risk]}`}
                      >
                        {riskLabelMap[employee.risk]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{employee.nextInterviewDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-black text-slate-900">最近の面談記録</h3>
          <p className="mb-4 text-sm text-slate-500">直近の相談内容と次回アクション</p>

          <div className="space-y-3">
            {recentInterviews.map((interview) => {
              const employee = employees.find((item) => item.id === interview.employeeId);

              return (
                <div
                  key={interview.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-slate-900">{employee?.name}</p>
                      <p className="text-xs text-slate-400">{interview.date}</p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${riskBadgeClassMap[interview.riskLevel]}`}
                    >
                      {riskLabelMap[interview.riskLevel]}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                    {interview.concern}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{sub}</p>
    </div>
  );
}