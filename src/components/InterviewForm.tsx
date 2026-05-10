import { useMemo, useState } from "react";
import type { Employee, InterviewRecord, RiskLevel } from "../types/support";
import { createId } from "../utils/id";
import { estimateRiskLevel, riskBadgeClassMap, riskLabelMap } from "../utils/risk";

interface InterviewFormProps {
  employees: Employee[];
  interviews: InterviewRecord[];
  selectedEmployeeId: string;
  onAddInterview: (record: InterviewRecord) => void;
}

export default function InterviewForm({
  employees,
  interviews,
  selectedEmployeeId,
  onAddInterview,
}: InterviewFormProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    employeeId: selectedEmployeeId || employees[0]?.id || "",
    date: today,
    interviewer: "",
    concern: "",
    impact: "",
    currentResponse: "",
    requiredSupport: "",
    nextAction: "",
    nextInterviewDate: today,
    riskLevel: "medium" as RiskLevel,
  });

  const estimatedRisk = useMemo(() => {
    return estimateRiskLevel(
      `${form.concern} ${form.impact} ${form.requiredSupport} ${form.nextAction}`
    );
  }, [form.concern, form.impact, form.requiredSupport, form.nextAction]);

  const handleAutoEstimate = () => {
    setForm((prev) => ({ ...prev, riskLevel: estimatedRisk }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.employeeId || !form.concern.trim()) return;

    onAddInterview({
      id: createId(),
      ...form,
    });

    setForm((prev) => ({
      ...prev,
      date: today,
      interviewer: "",
      concern: "",
      impact: "",
      currentResponse: "",
      requiredSupport: "",
      nextAction: "",
      nextInterviewDate: today,
      riskLevel: "medium",
    }));
  };

  const recentInterviews = [...interviews]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-6">
          <p className="text-sm font-bold text-blue-600">Interview Record</p>
          <h3 className="text-2xl font-black text-slate-900">面談記録登録</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            本人の困りごとを、業務影響・配慮内容・次回アクションに整理します。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-bold text-slate-600">対象者</span>
            <select
              value={form.employeeId}
              onChange={(event) =>
                setForm({ ...form, employeeId: event.target.value })
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            >
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </label>

          <TextInput
            label="面談日"
            type="date"
            value={form.date}
            onChange={(value) => setForm({ ...form, date: value })}
          />

          <TextInput
            label="面談者"
            value={form.interviewer}
            onChange={(value) => setForm({ ...form, interviewer: value })}
          />

          <TextInput
            label="次回面談日"
            type="date"
            value={form.nextInterviewDate}
            onChange={(value) =>
              setForm({ ...form, nextInterviewDate: value })
            }
          />
        </div>

        <div className="mt-4 space-y-4">
          <TextArea
            label="本人の困りごと"
            value={form.concern}
            onChange={(value) => setForm({ ...form, concern: value })}
            required
          />
          <TextArea
            label="業務上の影響"
            value={form.impact}
            onChange={(value) => setForm({ ...form, impact: value })}
          />
          <TextArea
            label="現在の対応"
            value={form.currentResponse}
            onChange={(value) => setForm({ ...form, currentResponse: value })}
          />
          <TextArea
            label="必要な合理的配慮"
            value={form.requiredSupport}
            onChange={(value) => setForm({ ...form, requiredSupport: value })}
          />
          <TextArea
            label="次回アクション"
            value={form.nextAction}
            onChange={(value) => setForm({ ...form, nextAction: value })}
          />
        </div>

        <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black text-slate-800">
                リスクレベル
              </p>
              <p className="text-xs text-slate-500">
                入力内容から簡易推定できます。
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["low", "medium", "high"] as RiskLevel[]).map((risk) => (
                <button
                  key={risk}
                  type="button"
                  onClick={() => setForm({ ...form, riskLevel: risk })}
                  className={`rounded-full border px-4 py-2 text-sm font-black ${
                    form.riskLevel === risk
                      ? riskBadgeClassMap[risk]
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {riskLabelMap[risk]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAutoEstimate}
            className="mt-4 rounded-2xl border border-blue-200 bg-white px-4 py-2 text-sm font-black text-blue-700 hover:bg-blue-50"
          >
            入力内容からリスクを簡易判定：{riskLabelMap[estimatedRisk]}
          </button>
        </div>

        <button className="mt-6 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-sm hover:bg-blue-700">
          面談記録を保存
        </button>
      </form>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-black text-slate-900">最近の面談</h3>
        <p className="mb-4 text-sm text-slate-500">
          登録済みの面談記録を確認できます。
        </p>

        <div className="space-y-3">
          {recentInterviews.map((interview) => {
            const employee = employees.find((item) => item.id === interview.employeeId);

            return (
              <div
                key={interview.id}
                className="rounded-3xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-900">{employee?.name}</p>
                    <p className="text-xs text-slate-400">
                      {interview.date} / {interview.interviewer || "面談者未入力"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${riskBadgeClassMap[interview.riskLevel]}`}
                  >
                    {riskLabelMap[interview.riskLevel]}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {interview.concern}
                </p>

                <div className="mt-3 rounded-2xl bg-white p-3">
                  <p className="text-xs font-bold text-slate-400">次回アクション</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {interview.nextAction || "未設定"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <textarea
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}