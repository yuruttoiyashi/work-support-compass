import { useState } from "react";
import type { Employee } from "../types/support";
import {
  employeeStatusClassMap,
  employeeStatusLabelMap,
  riskBadgeClassMap,
  riskLabelMap,
} from "../utils/risk";
import { createId } from "../utils/id";

interface EmployeeListProps {
  employees: Employee[];
  selectedEmployeeId: string;
  onSelectEmployee: (id: string) => void;
  onAddEmployee: (employee: Employee) => void;
}

export default function EmployeeList({
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  onAddEmployee,
}: EmployeeListProps) {
  const selectedEmployee =
    employees.find((employee) => employee.id === selectedEmployeeId) ?? employees[0];

  const [form, setForm] = useState({
    name: "",
    department: "",
    role: "",
    workStyle: "",
    mainNeeds: "",
    notes: "",
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim()) return;

    const today = new Date().toISOString().slice(0, 10);

    onAddEmployee({
      id: createId(),
      name: form.name,
      department: form.department || "未設定",
      role: form.role || "未設定",
      workStyle: form.workStyle || "未設定",
      mainNeeds: form.mainNeeds || "未設定",
      status: "watch",
      risk: "medium",
      lastInterviewDate: today,
      nextInterviewDate: today,
      notes: form.notes,
    });

    setForm({
      name: "",
      department: "",
      role: "",
      workStyle: "",
      mainNeeds: "",
      notes: "",
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900">対象者一覧</h3>
        <p className="mb-4 text-sm text-slate-500">
          面談・配慮プランの対象となる社員、利用者を管理します。
        </p>

        <div className="space-y-3">
          {employees.map((employee) => (
            <button
              key={employee.id}
              onClick={() => onSelectEmployee(employee.id)}
              className={`w-full rounded-3xl border p-4 text-left transition ${
                selectedEmployeeId === employee.id
                  ? "border-blue-300 bg-blue-50"
                  : "border-slate-100 bg-slate-50 hover:bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black text-slate-900">{employee.name}</p>
                  <p className="text-sm text-slate-500">
                    {employee.department} / {employee.role}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${riskBadgeClassMap[employee.risk]}`}
                >
                  リスク{riskLabelMap[employee.risk]}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${employeeStatusClassMap[employee.status]}`}
                >
                  {employeeStatusLabelMap[employee.status]}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">
                  次回面談：{employee.nextInterviewDate}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        {selectedEmployee && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <p className="text-sm font-bold text-blue-600">対象者詳細</p>
                <h3 className="mt-1 text-2xl font-black text-slate-900">
                  {selectedEmployee.name}
                </h3>
                <p className="text-slate-500">
                  {selectedEmployee.department} / {selectedEmployee.role}
                </p>
              </div>

              <span
                className={`w-fit rounded-full border px-3 py-1 text-xs font-bold ${employeeStatusClassMap[selectedEmployee.status]}`}
              >
                {employeeStatusLabelMap[selectedEmployee.status]}
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <InfoBlock label="勤務形態" value={selectedEmployee.workStyle} />
              <InfoBlock label="最終面談日" value={selectedEmployee.lastInterviewDate} />
              <InfoBlock label="次回面談日" value={selectedEmployee.nextInterviewDate} />
              <InfoBlock label="リスクレベル" value={riskLabelMap[selectedEmployee.risk]} />
            </div>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-700">主な困りごと・配慮ニーズ</p>
              <p className="mt-2 leading-7 text-slate-600">{selectedEmployee.mainNeeds}</p>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-700">備考</p>
              <p className="mt-2 leading-7 text-slate-600">{selectedEmployee.notes}</p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-black text-slate-900">新規対象者を追加</h3>
          <p className="mb-4 text-sm text-slate-500">
            企業の人事・支援担当が使う想定の登録フォームです。
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <TextInput
              label="氏名"
              value={form.name}
              onChange={(value) => setForm({ ...form, name: value })}
              required
            />
            <TextInput
              label="部署"
              value={form.department}
              onChange={(value) => setForm({ ...form, department: value })}
            />
            <TextInput
              label="役割"
              value={form.role}
              onChange={(value) => setForm({ ...form, role: value })}
            />
            <TextInput
              label="勤務形態"
              value={form.workStyle}
              onChange={(value) => setForm({ ...form, workStyle: value })}
            />
          </div>

          <div className="mt-4 space-y-4">
            <TextArea
              label="主な困りごと・配慮ニーズ"
              value={form.mainNeeds}
              onChange={(value) => setForm({ ...form, mainNeeds: value })}
            />
            <TextArea
              label="備考"
              value={form.notes}
              onChange={(value) => setForm({ ...form, notes: value })}
            />
          </div>

          <button className="mt-5 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-black text-white shadow-sm hover:bg-blue-700">
            対象者を追加
          </button>
        </form>
      </section>
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <p className="text-xs font-bold text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-slate-800">{value}</p>
    </div>
  );
}

function TextInput({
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
      <input
        required={required}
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
        rows={3}
        className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}