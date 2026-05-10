import type {
  AlertItem,
  Employee,
  EmployeeStatus,
  InterviewRecord,
  PlanStatus,
  RiskLevel,
  SupportPlan,
} from "../types/support";

export const riskLabelMap: Record<RiskLevel, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

export const riskBadgeClassMap: Record<RiskLevel, string> = {
  low: "bg-emerald-100 text-emerald-700 border-emerald-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  high: "bg-rose-100 text-rose-700 border-rose-200",
};

export const employeeStatusLabelMap: Record<EmployeeStatus, string> = {
  stable: "安定",
  watch: "経過観察",
  adjusting: "配慮調整中",
  urgent: "要対応",
};

export const employeeStatusClassMap: Record<EmployeeStatus, string> = {
  stable: "bg-slate-100 text-slate-700 border-slate-200",
  watch: "bg-blue-100 text-blue-700 border-blue-200",
  adjusting: "bg-violet-100 text-violet-700 border-violet-200",
  urgent: "bg-rose-100 text-rose-700 border-rose-200",
};

export const planStatusLabelMap: Record<PlanStatus, string> = {
  proposal: "提案中",
  active: "実施中",
  review: "効果確認中",
  needsChange: "見直し必要",
  done: "完了",
};

export const planStatusClassMap: Record<PlanStatus, string> = {
  proposal: "bg-slate-100 text-slate-700 border-slate-200",
  active: "bg-blue-100 text-blue-700 border-blue-200",
  review: "bg-amber-100 text-amber-700 border-amber-200",
  needsChange: "bg-rose-100 text-rose-700 border-rose-200",
  done: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export const estimateRiskLevel = (text: string): RiskLevel => {
  const normalized = text.toLowerCase();

  const highWords = [
    "退職",
    "休職",
    "欠勤",
    "強い不安",
    "限界",
    "パニック",
    "孤立",
    "緊急",
    "継続困難",
  ];

  const mediumWords = [
    "不安",
    "疲労",
    "ミス",
    "遅れ",
    "混乱",
    "相談",
    "負担",
    "集中",
    "配慮",
  ];

  if (highWords.some((word) => normalized.includes(word))) return "high";
  if (mediumWords.some((word) => normalized.includes(word))) return "medium";

  return "low";
};

export const statusFromRisk = (risk: RiskLevel): EmployeeStatus => {
  if (risk === "high") return "urgent";
  if (risk === "medium") return "adjusting";
  return "stable";
};

const isPastDate = (date: string) => {
  if (!date) return false;
  const today = new Date();
  const target = new Date(`${date}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  return target < today;
};

export const generateAlerts = (
  employees: Employee[],
  interviews: InterviewRecord[],
  plans: SupportPlan[]
): AlertItem[] => {
  const alerts: AlertItem[] = [];

  employees.forEach((employee) => {
    if (employee.risk === "high") {
      alerts.push({
        id: `risk-${employee.id}`,
        employeeId: employee.id,
        employeeName: employee.name,
        message: "高リスク状態です。早めの面談・支援方針の確認が必要です。",
        priority: "danger",
        category: "リスク",
      });
    }

    if (employee.nextInterviewDate && isPastDate(employee.nextInterviewDate)) {
      alerts.push({
        id: `interview-${employee.id}`,
        employeeId: employee.id,
        employeeName: employee.name,
        message: "次回面談予定日を過ぎています。日程の再調整が必要です。",
        priority: "warning",
        category: "面談",
      });
    }

    const employeePlans = plans.filter((plan) => plan.employeeId === employee.id);
    const activePlans = employeePlans.filter(
      (plan) => plan.status === "active" || plan.status === "review"
    );

    if (employee.risk !== "low" && activePlans.length === 0) {
      alerts.push({
        id: `plan-${employee.id}`,
        employeeId: employee.id,
        employeeName: employee.name,
        message: "配慮調整が必要ですが、実施中の支援プランがありません。",
        priority: "warning",
        category: "支援プラン",
      });
    }

    employeePlans.forEach((plan) => {
      if (plan.reviewDate && isPastDate(plan.reviewDate) && plan.status !== "done") {
        alerts.push({
          id: `review-${plan.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          message: `「${plan.title}」の効果確認日を過ぎています。`,
          priority: "info",
          category: "効果確認",
        });
      }
    });
  });

  const recentHighInterviews = interviews.filter(
    (interview) => interview.riskLevel === "high"
  );

  recentHighInterviews.slice(0, 3).forEach((interview) => {
    const employee = employees.find((item) => item.id === interview.employeeId);
    if (!employee) return;

    alerts.push({
      id: `interview-risk-${interview.id}`,
      employeeId: employee.id,
      employeeName: employee.name,
      message: "直近の面談記録で高リスクの内容が登録されています。",
      priority: "danger",
      category: "面談記録",
    });
  });

  return alerts;
};