'use client';

import { Timeline } from '@/lib/api/journey';
import { Calendar, TrendingUp, CheckCircle2, Target } from 'lucide-react';
import Link from 'next/link';

interface TimelineViewProps {
  timeline: Timeline;
}

export function TimelineView({ timeline }: TimelineViewProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntil = (dateString: string) => {
    const days = Math.ceil((new Date(dateString).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-medium text-muted-foreground">Saved Programs</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{timeline.stats.savedPrograms}</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium text-muted-foreground">Total Tasks</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{timeline.stats.totalTasks}</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium text-muted-foreground">Completed</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{timeline.stats.completedTasks}</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-yellow-500" />
            <span className="text-sm font-medium text-muted-foreground">Profile Score</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{timeline.stats.profileCompletion}%</p>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {timeline.upcomingDeadlines && timeline.upcomingDeadlines.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Upcoming Deadlines
          </h3>
          <div className="space-y-3">
            {timeline.upcomingDeadlines.map((deadline, index) => {
              const daysUntil = getDaysUntil(deadline.intakeDate);
              return (
                <Link
                  key={index}
                  href={`/programs/${deadline.programId}`}
                  className="block p-4 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-foreground">{deadline.programName}</h4>
                      <p className="text-sm text-muted-foreground">{deadline.universityName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">{formatDate(deadline.intakeDate)}</p>
                      <p className={`text-xs ${daysUntil < 30 ? 'text-red-500' : 'text-muted-foreground'}`}>
                        {daysUntil} days left
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Suggested Tasks */}
      {timeline.suggestedTasks && timeline.suggestedTasks.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Suggested Tasks
          </h3>
          <div className="space-y-3">
            {timeline.suggestedTasks.map((task, index) => (
              <div key={index} className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-foreground">{task.title}</h4>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-500 font-medium">
                    {task.priority}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{task.description}</p>
                <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                  {task.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {timeline.upcomingDeadlines.length === 0 &&
       timeline.suggestedTasks.length === 0 &&
       timeline.upcomingTasks.length === 0 && (
        <div className="text-center py-12 bg-card border border-border rounded-lg">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No upcoming events</h3>
          <p className="text-sm text-muted-foreground">
            Start by saving programs or creating tasks to build your journey timeline.
          </p>
        </div>
      )}
    </div>
  );
}
