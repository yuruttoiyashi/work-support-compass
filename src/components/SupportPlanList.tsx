import { useState } from "react";
import type { Employee, PlanStatus, SupportPlan } from "../types/support";
import { createId } from "../utils/id";
import { planStatusClassMap, planStatusLabelMap } from "../utils/risk";

interface SupportPlanListProps {
  employees: Employee[];
  plans: SupportPlan[];
  selectedEmployeeId: string;
  onAddPlan: (plan: SupportPlan) => void;
}

export default function SupportPlanList({
  employees,
  plans,
  selectedEmployeeId,
  onAddPlan,
}: SupportPlanListProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    employeeId: selectedEmployeeId || employees[0]?.id || "",
    title: "",
    detail: "",
    owner: "",
    status: "proposal" as PlanStatus,
    startDate: today,
    reviewDate: today,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.employeeId || !form.title.trim()) return;

    onAddPlan({
      id: createId(),
      ...form,
    });

    setForm((prev) => ({
      ...prev,
      title: "",
      detail: "",
      owner: "",
      status: "proposal",
      startDate: today,
      reviewDate: today,
    }));
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <p className="text-sm font-bold text-blue-600">Support Plan</p>
        <h3 className="text-2xl font-black text-slate-900">合理的配慮プラン登録</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          本人の困りごとに対して、職場側が実施する配慮・支援内容を管理します。
        </p>

        <div className="mt-6 space-y-4">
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
            label="プラン名"
            value={form.title}
            onChange={(value) => setForm({ ...form, title: value })}
            required
          />

          <TextArea
            label="配慮内容"
            value={form.detail}
            onChange={(value) => setForm({ ...form, detail: value })}
          />

          <TextInput
            label="担当者"
            value={form.owner}
            onChange={(value) => setForm({ ...form, owner: value })}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <TextInput
              label="開始日"
              type="date"
              value={form.startDate}
              onChange={(value) => setForm({ ...form, startDate: value })}
            />
            <TextInput
              label="効果確認日"
              type="date"
              value={form.reviewDate}
              onChange={(value) => setForm({ ...form, reviewDate: value })}
            />
          </div>

          <label className="block">
            <span className="text-sm font-bold text-slate-600">ステータス</span>
            <select
              value={form.status}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value as PlanStatus })
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            >
              <option value="proposal">提案中</option>
              <option value="active">実施中</option>
              <option value="review">効果確認中</option>
              <option value="needsChange">見直し必要</option>
              <option value="done">完了</option>
            </select>
          </label>
        </div>

        <button className="mt-6 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-sm hover:bg-blue-700">
          配慮プランを保存
        </button>
      </form>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-black text-slate-900">配慮プラン一覧</h3>
        <p className="mb-5 text-sm text-slate-500">
          実施中・効果確認中・見直し必要な配慮を確認します。
        </p>

        <div className="grid gap-4 lg:grid-cols-2">
          {plans.map((plan) => {
            const employee = employees.find((item) => item.id === plan.employeeId);

            return (
              <div
                key={plan.id}
                className="rounded-3xl border border-slate-100 bg-slate-50 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black text-slate-900">{plan.title}</p>
                    <p className="text-sm text-slate-500">{employee?.name}</p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${planStatusClassMap[plan.status]}`}
                  >
                    {planStatusLabelMap[plan.status]}
                  </span>
                </div>

                <p className="mt-4 leading-7 text-slate-600">{plan.detail}</p>

                <div className="mt-4 grid gap-3 rounded-2xl bg-white p-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="font-bold text-slate-400">担当</span>
                    <span className="text-right font-bold text-slate-700">
                      {plan.owner || "未設定"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-bold text-slate-400">開始日</span>
                    <span className="text-right text-slate-700">{plan.startDate}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-bold text-slate-400">効果確認日</span>
                    <span className="text-right text-slate-700">{plan.reviewDate}</span>
                  </div>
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
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <input
        required={required}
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}