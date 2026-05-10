export type RiskLevel = "low" | "medium" | "high";

export type EmployeeStatus =
  | "stable"
  | "watch"
  | "adjusting"
  | "urgent";

export type PlanStatus =
  | "proposal"
  | "active"
  | "review"
  | "needsChange"
  | "done";

export type AlertPriority = "info" | "warning" | "danger";

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: string;
  workStyle: string;
  mainNeeds: string;
  status: EmployeeStatus;
  risk: RiskLevel;
  lastInterviewDate: string;
  nextInterviewDate: string;
  notes: string;
}

export interface InterviewRecord {
  id: string;
  employeeId: string;
  date: string;
  interviewer: string;
  concern: string;
  impact: string;
  currentResponse: string;
  requiredSupport: string;
  nextAction: string;
  nextInterviewDate: string;
  riskLevel: RiskLevel;
}

export interface SupportPlan {
  id: string;
  employeeId: string;
  title: string;
  detail: string;
  owner: string;
  status: PlanStatus;
  startDate: string;
  reviewDate: string;
}

export interface AlertItem {
  id: string;
  employeeId: string;
  employeeName: string;
  message: string;
  priority: AlertPriority;
  category: string;
}