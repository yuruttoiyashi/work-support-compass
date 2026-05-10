import { useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import EmployeeList from "./components/EmployeeList";
import InterviewForm from "./components/InterviewForm";
import SupportPlanList from "./components/SupportPlanList";
import RiskAlertPanel from "./components/RiskAlertPanel";
import ReportPreview from "./components/ReportPreview";
import { sampleEmployees, sampleInterviews, samplePlans } from "./data/sampleData";
import type { Employee, InterviewRecord, SupportPlan } from "./types/support";
import { auth, googleProvider } from "./lib/firebase";
import {
  replaceCollection,
  saveDocument,
  subscribeToCollection,
} from "./services/workSupportFirestore";
import { generateAlerts, statusFromRisk } from "./utils/risk";

type TabKey =
  | "dashboard"
  | "employees"
  | "interviews"
  | "plans"
  | "alerts"
  | "reports";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [interviews, setInterviews] = useState<InterviewRecord[]>([]);
  const [plans, setPlans] = useState<SupportPlan[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setEmployees([]);
      setInterviews([]);
      setPlans([]);
      setSelectedEmployeeId("");
      return;
    }

    setDataLoading(true);
    setErrorMessage("");

    const loaded = {
      employees: false,
      interviews: false,
      plans: false,
    };

    const finishLoadingIfReady = () => {
      if (loaded.employees && loaded.interviews && loaded.plans) {
        setDataLoading(false);
      }
    };

    const handleError = (error: Error) => {
      console.error(error);
      setErrorMessage(
        "Firestoreの読み込みに失敗しました。Firebase設定やSecurity Rulesを確認してください。"
      );
      setDataLoading(false);
    };

    const unsubscribeEmployees = subscribeToCollection<Employee>(
      user.uid,
      "employees",
      (items) => {
        setEmployees(items);
        loaded.employees = true;
        finishLoadingIfReady();
      },
      handleError
    );

    const unsubscribeInterviews = subscribeToCollection<InterviewRecord>(
      user.uid,
      "interviews",
      (items) => {
        setInterviews(items);
        loaded.interviews = true;
        finishLoadingIfReady();
      },
      handleError
    );

    const unsubscribePlans = subscribeToCollection<SupportPlan>(
      user.uid,
      "plans",
      (items) => {
        setPlans(items);
        loaded.plans = true;
        finishLoadingIfReady();
      },
      handleError
    );

    return () => {
      unsubscribeEmployees();
      unsubscribeInterviews();
      unsubscribePlans();
    };
  }, [user]);

  useEffect(() => {
    if (employees.length === 0) {
      setSelectedEmployeeId("");
      return;
    }

    if (!selectedEmployeeId) {
      setSelectedEmployeeId(employees[0].id);
      return;
    }

    const exists = employees.some((employee) => employee.id === selectedEmployeeId);

    if (!exists) {
      setSelectedEmployeeId(employees[0].id);
    }
  }, [employees, selectedEmployeeId]);

  const alerts = useMemo(
    () => generateAlerts(employees, interviews, plans),
    [employees, interviews, plans]
  );

  const handleSignIn = async () => {
    try {
      setErrorMessage("");
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error(error);
      setErrorMessage("Googleログインに失敗しました。もう一度お試しください。");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error(error);
      setErrorMessage("ログアウトに失敗しました。");
    }
  };

  const handleAddEmployee = async (employee: Employee) => {
    if (!user) return;

    const next = [employee, ...employees];
    setEmployees(next);
    setSelectedEmployeeId(employee.id);

    await saveDocument(user.uid, "employees", employee);
  };

  const handleAddInterview = async (record: InterviewRecord) => {
    if (!user) return;

    const nextInterviews = [record, ...interviews];
    setInterviews(nextInterviews);

    const nextEmployees = employees.map((employee) => {
      if (employee.id !== record.employeeId) return employee;

      return {
        ...employee,
        risk: record.riskLevel,
        status: statusFromRisk(record.riskLevel),
        lastInterviewDate: record.date,
        nextInterviewDate: record.nextInterviewDate,
        mainNeeds: record.requiredSupport || employee.mainNeeds,
      };
    });

    const updatedEmployee = nextEmployees.find(
      (employee) => employee.id === record.employeeId
    );

    setEmployees(nextEmployees);
    setSelectedEmployeeId(record.employeeId);

    await saveDocument(user.uid, "interviews", record);

    if (updatedEmployee) {
      await saveDocument(user.uid, "employees", updatedEmployee);
    }
  };

  const handleAddPlan = async (plan: SupportPlan) => {
    if (!user) return;

    const next = [plan, ...plans];
    setPlans(next);
    setSelectedEmployeeId(plan.employeeId);

    await saveDocument(user.uid, "plans", plan);
  };

  const handleResetDemo = async () => {
    if (!user) return;

    setDataLoading(true);
    setErrorMessage("");

    try {
      await Promise.all([
        replaceCollection(user.uid, "employees", sampleEmployees),
        replaceCollection(user.uid, "interviews", sampleInterviews),
        replaceCollection(user.uid, "plans", samplePlans),
      ]);

      setEmployees(sampleEmployees);
      setInterviews(sampleInterviews);
      setPlans(samplePlans);
      setSelectedEmployeeId(sampleEmployees[0]?.id ?? "");
      setActiveTab("dashboard");
    } catch (error) {
      console.error(error);
      setErrorMessage("デモデータの作成に失敗しました。");
    } finally {
      setDataLoading(false);
    }
  };

  const handleSelectEmployee = (id: string) => {
    setSelectedEmployeeId(id);
    setActiveTab("employees");
  };

  if (authLoading) {
    return <LoadingScreen message="認証状態を確認しています..." />;
  }

  if (!user) {
    return (
      <LoginScreen
        errorMessage={errorMessage}
        onSignIn={handleSignIn}
      />
    );
  }

  return (
    <Layout
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onResetDemo={handleResetDemo}
    >
      <div className="no-print mb-6 flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold text-slate-900">
            ログイン中：{user.displayName || "Googleユーザー"}
          </p>
          <p className="text-xs text-slate-500">
            {user.email || "メールアドレス未取得"} / Firestore同期中
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {employees.length === 0 && (
            <button
              onClick={handleResetDemo}
              className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700"
            >
              デモデータを作成
            </button>
          )}

          <button
            onClick={handleSignOut}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-black text-slate-600 hover:bg-slate-50"
          >
            ログアウト
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="no-print mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
          {errorMessage}
        </div>
      )}

      {dataLoading && (
        <div className="no-print mb-6 rounded-3xl border border-blue-200 bg-blue-50 p-4 text-sm font-bold text-blue-700">
          Firestoreからデータを読み込んでいます...
        </div>
      )}

      {activeTab === "dashboard" && (
        <Dashboard
          employees={employees}
          interviews={interviews}
          plans={plans}
          alerts={alerts}
        />
      )}

      {activeTab === "employees" && (
        <EmployeeList
          employees={employees}
          selectedEmployeeId={selectedEmployeeId}
          onSelectEmployee={setSelectedEmployeeId}
          onAddEmployee={handleAddEmployee}
        />
      )}

      {activeTab === "interviews" && (
        <InterviewForm
          employees={employees}
          interviews={interviews}
          selectedEmployeeId={selectedEmployeeId}
          onAddInterview={handleAddInterview}
        />
      )}

      {activeTab === "plans" && (
        <SupportPlanList
          employees={employees}
          plans={plans}
          selectedEmployeeId={selectedEmployeeId}
          onAddPlan={handleAddPlan}
        />
      )}

      {activeTab === "alerts" && (
        <RiskAlertPanel
          alerts={alerts}
          employees={employees}
          onSelectEmployee={handleSelectEmployee}
        />
      )}

      {activeTab === "reports" && (
        <ReportPreview
          employees={employees}
          interviews={interviews}
          plans={plans}
          selectedEmployeeId={selectedEmployeeId}
        />
      )}
    </Layout>
  );
}

function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
          Work Support Compass
        </p>
        <h1 className="mt-3 text-2xl font-black text-slate-900">{message}</h1>
      </div>
    </div>
  );
}

function LoginScreen({
  errorMessage,
  onSignIn,
}: {
  errorMessage: string;
  onSignIn: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-6xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section>
            <p className="text-sm font-bold uppercase tracking-[0.35em] text-blue-300">
              Work Support Compass
            </p>
            <h1 className="mt-5 text-4xl font-black leading-tight md:text-6xl">
              合理的配慮と面談記録を、
              <br />
              企業の支援データへ。
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              障害者雇用・復職支援・就労定着支援の現場を想定した、
              合理的配慮・面談記録・支援プラン管理アプリです。
            </p>

            <div className="mt-8 grid gap-3 text-sm text-slate-300 md:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                面談記録管理
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                配慮プラン管理
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                リスクアラート
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white p-6 text-slate-900 shadow-2xl">
            <p className="text-sm font-bold text-blue-600">
              Firebase Authentication
            </p>
            <h2 className="mt-2 text-2xl font-black">
              Googleアカウントでログイン
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              ログイン後、データはユーザーごとにFirestoreへ保存されます。
              企業提出用ポートフォリオとして、クラウド同期に対応した構成です。
            </p>

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
                {errorMessage}
              </div>
            )}

            <button
              onClick={onSignIn}
              className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-4 text-sm font-black text-white shadow-sm hover:bg-blue-700"
            >
              Googleでログイン
            </button>

            <p className="mt-4 text-xs leading-5 text-slate-400">
              初回ログイン後は「デモデータを作成」ボタンからサンプルデータをFirestoreに保存できます。
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}