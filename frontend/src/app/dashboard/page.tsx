'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { journeyApi, Timeline, JourneyTask } from '@/lib/api/journey';
import { TimelineView } from '@/components/journey/TimelineView';
import { TaskCard } from '@/components/journey/TaskCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Filter } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Navbar } from '@/components/layout/Navbar';
import { ProfileCompletenessCard } from '@/components/profile/ProfileCompletenessCard';
import { profileApi } from '@/lib/api/profile';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();

  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [tasks, setTasks] = useState<JourneyTask[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showNewTaskForm, setShowNewTaskForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'Application' as const,
    priority: 'medium' as const,
    dueDate: '',
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [timelineData, tasksData, profileData] = await Promise.all([
        journeyApi.getTimeline(),
        journeyApi.getTasks(),
        profileApi.getProfile().catch(() => null),
      ]);
      setTimeline(timelineData);
      setTasks(tasksData);
      setProfile(profileData);
    } catch (error: any) {
      console.error('Failed to load dashboard:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load dashboard data';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;

    try {
      await journeyApi.createTask(newTask);
      setShowNewTaskForm(false);
      setNewTask({
        title: '',
        description: '',
        category: 'Application',
        priority: 'medium',
        dueDate: '',
      });
      await loadData();
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleTaskStatusChange = async (taskId: string, status: JourneyTask['status']) => {
    try {
      await journeyApi.updateTask(taskId, { status });
      await loadData();
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await journeyApi.deleteTask(taskId);
      await loadData();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (taskFilter === 'all') return true;
    if (taskFilter === 'pending') return task.status !== 'completed';
    if (taskFilter === 'completed') return task.status === 'completed';
    return true;
  });

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 mb-4">
            <h2 className="text-lg font-semibold text-destructive mb-2">Failed to Load Dashboard</h2>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadData}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">My Journey Dashboard</h1>
          <p className="text-muted-foreground">
            Track your progress and manage your study abroad journey
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Timeline */}
          <div className="lg:col-span-2">
            {timeline && <TimelineView timeline={timeline} />}
          </div>

          {/* Sidebar - Profile & Tasks */}
          <div className="space-y-6">
            {/* Profile Completeness */}
            {profile && <ProfileCompletenessCard profile={profile} onProfileUpdate={loadData} />}

            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">My Tasks</h2>
                <Button size="sm" onClick={() => setShowNewTaskForm(!showNewTaskForm)}>
                  <Plus className="w-4 h-4 mr-1" />
                  New Task
                </Button>
              </div>

              {/* New Task Form */}
              {showNewTaskForm && (
                <div className="mb-4 p-4 bg-muted/50 rounded-lg space-y-3">
                  <Input
                    placeholder="Task title"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                  <Input
                    placeholder="Description (optional)"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="px-3 py-2 bg-background border border-border rounded-md text-sm"
                      value={newTask.category}
                      onChange={(e) => setNewTask({ ...newTask, category: e.target.value as any })}
                    >
                      <option value="Application">Application</option>
                      <option value="Test">Test</option>
                      <option value="Document">Document</option>
                      <option value="Financial">Financial</option>
                      <option value="Visa">Visa</option>
                      <option value="Other">Other</option>
                    </select>
                    <select
                      className="px-3 py-2 bg-background border border-border rounded-md text-sm"
                      value={newTask.priority}
                      onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <Input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCreateTask} className="flex-1">
                      Create
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowNewTaskForm(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Task Filters */}
              <div className="flex gap-2 mb-4">
                <Button
                  size="sm"
                  variant={taskFilter === 'all' ? 'default' : 'outline'}
                  onClick={() => setTaskFilter('all')}
                >
                  All
                </Button>
                <Button
                  size="sm"
                  variant={taskFilter === 'pending' ? 'default' : 'outline'}
                  onClick={() => setTaskFilter('pending')}
                >
                  Pending
                </Button>
                <Button
                  size="sm"
                  variant={taskFilter === 'completed' ? 'default' : 'outline'}
                  onClick={() => setTaskFilter('completed')}
                >
                  Done
                </Button>
              </div>

              {/* Tasks List */}
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredTasks.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">
                    No tasks yet. Create your first task to get started!
                  </p>
                ) : (
                  filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={handleTaskStatusChange}
                      onDelete={handleDeleteTask}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
