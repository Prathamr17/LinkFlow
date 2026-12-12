import { useState } from 'react';
import { Play, RefreshCw, Loader2, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { tasksApi } from '../api/tasks';
import { getErrorMessage } from '../api/client';

export default function TasksPage() {
  const [message, setMessage] = useState('Hello LinkFlow Celery Worker');
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [taskInfo, setTaskInfo] = useState(null);

  const handleSubmitDemo = async (e) => {
    e.preventDefault();
    setError('');
    if (!message.trim()) return;

    setSubmitting(true);
    try {
      const res = await tasksApi.submitDemoTask(message.trim());
      setTaskInfo(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit background task.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!taskInfo?.task_id) return;
    setError('');
    setChecking(true);
    try {
      const res = await tasksApi.getTaskStatus(taskInfo.task_id);
      setTaskInfo(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch task status.'));
    } finally {
      setChecking(false);
    }
  };

  return (
    <DashboardLayout
      title="Background Tasks"
      subtitle="Submit and monitor Celery background jobs via FastAPI"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#D6D6D6]/60 shadow-xs">
          <h2 className="text-base font-bold text-[#101010] mb-1">Submit Demo Task</h2>
          <p className="text-xs text-[#383838] mb-5">
            Dispatches a job to <code className="text-[#1463FF]">POST /api/v1/tasks/demo</code>
          </p>

          {error && (
            <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmitDemo} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#383838] uppercase tracking-wider mb-1.5">
                Task Message
              </label>
              <input
                type="text"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6D6D6] bg-[#F4F7FE]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1463FF]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Run Background Task
                </>
              )}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#D6D6D6]/60 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#101010]">Task Status</h2>
              <p className="text-xs text-[#383838]">
                Polls <code className="text-[#1463FF]">GET /api/v1/tasks/&#123;task_id&#125;</code>
              </p>
            </div>
            {taskInfo?.task_id && (
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={checking}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D6D6D6] hover:bg-[#F4F7FE] text-xs font-semibold text-[#101010] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            )}
          </div>

          {!taskInfo ? (
            <div className="p-8 rounded-xl bg-[#F4F7FE] text-center text-sm text-[#383838]">
              Submit a task on the left to inspect its Celery task ID and status.
            </div>
          ) : (
            <div className="space-y-3 p-4 rounded-xl bg-[#F4F7FE] border border-[#B1CBFF]/50">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#383838]">Task ID</span>
                <span className="font-mono text-[#101010] truncate max-w-[240px]">
                  {taskInfo.task_id}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#383838]">Status</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#1463FF] font-semibold border border-[#B1CBFF]">
                  {taskInfo.status === 'SUCCESS' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  {taskInfo.status}
                </span>
              </div>
              {taskInfo.result !== undefined && (
                <div className="pt-2 border-t border-[#B1CBFF]/40">
                  <p className="text-xs font-semibold text-[#383838] mb-1">Result</p>
                  <pre className="text-xs bg-white p-3 rounded-lg overflow-x-auto text-[#101010]">
                    {JSON.stringify(taskInfo.result, null, 2)}
                  </pre>
                </div>
              )}
              {taskInfo.error && (
                <div className="pt-2 border-t border-red-200 text-xs text-red-700">
                  {taskInfo.error}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
