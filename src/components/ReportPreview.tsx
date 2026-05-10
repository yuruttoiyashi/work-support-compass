import { useMemo, useState } from "react";
import type { Employee, InterviewRecord, SupportPlan } from "../types/support";
import {
  employeeStatusLabelMap,
  planStatusLabelMap,
  riskLabelMap,
} from "../utils/risk";

interface ReportPreviewProps {
  employees: Employee[];
  interviews: InterviewRecord[];
  plans: SupportPlan[];
  selectedEmployeeId: string;
}

export default function ReportPreview({
  employees,
  interviews,
  plans,
  selectedEmployeeId,
}: ReportPreviewProps) {
  const [employeeId, setEmployeeId] = useState(
    selectedEmployeeId || employees[0]?.id || ""
  );

  const employee = employees.find((item) => item.id === employeeId) ?? employees[0];

  const employeeInterviews = useMemo(() => {
    return interviews
      .filter((interview) => interview.employeeId === employee?.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [employee?.id, interviews]);

  const employeePlans = useMemo(() => {
    return plans.filter((plan) => plan.employeeId === employee?.id);
  }, [employee?.id, plans]);

  if (!employee) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        対象者が登録されていません。
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-bold text-blue-600">Printable Report</p>
        <h3 className="text-2xl font-black text-slate-900">
          個別支援状況レポート
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          企業提出・面談資料・支援状況確認に使えるA4印刷用レポートです。
        </p>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-end">
          <label className="block flex-1">
            <span className="text-sm font-bold text-slate-600">対象者</span>
            <select
              value={employee.id}
              onChange={(event) => setEmployeeId(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            >
              {employees.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={() => window.print()}
            className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-black text-white hover:bg-slate-800"
          >
            A4レポートを印刷
          </button>
        </div>
      </section>

      <article className="print-area mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
            Work Support Compass
          </p>
          <h1 className="mt-3 text-3xl font-black text-slate-900">
            個別支援状況レポート
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            作成日：{new Date().toISOString().slice(0, 10)}
          </p>
        </div>

        <section className="mt-6">
          <h2 className="text-xl font-black text-slate-900">1. 基本情報</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <ReportItem label="氏名" value={employee.name} />
            <ReportItem label="部署" value={employee.department} />
            <ReportItem label="役割" value={employee.role} />
            <ReportItem label="勤務形態" value={employee.workStyle} />
            <ReportItem label="状態" value={employeeStatusLabelMap[employee.status]} />
            <ReportItem label="リスク" value={riskLabelMap[employee.risk]} />
            <ReportItem label="最終面談日" value={employee.lastInterviewDate} />
            <ReportItem label="次回面談日" value={employee.nextInterviewDate} />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-black text-slate-900">
            2. 主な困りごと・配慮ニーズ
          </h2>
          <div className="mt-4 rounded-2xl border border-slate-200 p-4 leading-7 text-slate-700">
            {employee.mainNeeds}
          </div>
          <div className="mt-3 rounded-2xl border border-slate-200 p-4 leading-7 text-slate-700">
            <p className="mb-1 font-bold text-slate-500">備考</p>
            {employee.notes || "特記事項なし"}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-black text-slate-900">3. 面談記録</h2>
          <div className="mt-4 space-y-4">
            {employeeInterviews.length === 0 ? (
              <p className="text-slate-500">面談記録はまだありません。</p>
            ) : (
              employeeInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex justify-between gap-4">
                    <p className="font-black text-slate-900">{interview.date}</p>
                    <p className="font-bold text-slate-500">
                      リスク：{riskLabelMap[interview.riskLevel]}
                    </p>
                  </div>
                  <ReportText label="困りごと" value={interview.concern} />
                  <ReportText label="業務上の影響" value={interview.impact} />
                  <ReportText label="必要な配慮" value={interview.requiredSupport} />
                  <ReportText label="次回アクション" value={interview.nextAction} />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-black text-slate-900">4. 合理的配慮プラン</h2>
          <div className="mt-4 space-y-4">
            {employeePlans.length === 0 ? (
              <p className="text-slate-500">登録済みの配慮プランはありません。</p>
            ) : (
              employeePlans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex justify-between gap-4">
                    <p className="font-black text-slate-900">{plan.title}</p>
                    <p className="font-bold text-slate-500">
                      {planStatusLabelMap[plan.status]}
                    </p>
                  </div>
                  <p className="mt-3 leading-7 text-slate-700">{plan.detail}</p>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                    <p>担当：{plan.owner || "未設定"}</p>
                    <p>開始日：{plan.startDate}</p>
                    <p>効果確認日：{plan.reviewDate}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </article>
    </div>
  );
}

function ReportItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4">
      <p className="text-xs font-bold text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-slate-800">{value}</p>
    </div>
  );
}

function ReportText({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-1 leading-7 text-slate-700">{value || "未入力"}</p>
    </div>
  );
}