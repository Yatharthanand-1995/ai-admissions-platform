import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from './notifications.service';

@Injectable()
export class ReminderScheduler {
  private readonly logger = new Logger(ReminderScheduler.name);

  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  /**
   * Check for upcoming program deadlines and send reminders
   * Runs every day at 9 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendDeadlineReminders() {
    this.logger.log('Checking for upcoming deadlines...');

    try {
      const today = new Date();
      const reminderDays = [1, 7, 14, 30]; // Send reminders at 1, 7, 14, and 30 days before deadline

      for (const days of reminderDays) {
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + days);
        targetDate.setHours(0, 0, 0, 0);

        const nextDay = new Date(targetDate);
        nextDay.setDate(targetDate.getDate() + 1);

        // Find saved programs with deadlines matching the target date
        const savedPrograms = await this.prisma.savedProgram.findMany({
          where: {
            status: {
              not: 'applied',
            },
            // TODO: Uncomment after running migration: add_notification_preferences
            // user: {
            //   notificationPreferences: {
            //     path: ['email', 'deadlineReminders'],
            //     equals: true,
            //   },
            // },
          },
          include: {
            user: {
              include: {
                profile: true,
              },
            },
            program: {
              include: {
                university: true,
                deadlines: {
                  where: {
                    deadline: {
                      gte: targetDate,
                      lt: nextDay,
                    },
                  },
                },
              },
            },
          },
        });

        for (const savedProgram of savedPrograms) {
          if (savedProgram.program.deadlines.length > 0) {
            const deadline = savedProgram.program.deadlines[0];
            const userName = savedProgram.user.profile?.firstName || savedProgram.user.email;

            await this.notifications.sendDeadlineReminder(savedProgram.user.email, {
              userName,
              programName: savedProgram.program.name,
              universityName: savedProgram.program.university.name,
              deadline: deadline.deadline,
              daysUntilDeadline: days,
            });

            this.logger.log(
              `Sent deadline reminder to ${savedProgram.user.email} for ${savedProgram.program.name} (${days} days)`,
            );
          }
        }
      }

      this.logger.log('Deadline reminders check completed');
    } catch (error) {
      this.logger.error(`Error sending deadline reminders: ${error.message}`);
    }
  }

  /**
   * Check for upcoming tasks and send reminders
   * Runs every day at 9 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendTaskReminders() {
    this.logger.log('Checking for upcoming tasks...');

    try {
      const today = new Date();
      const reminderDays = [1, 3, 7]; // Send reminders at 1, 3, and 7 days before due date

      for (const days of reminderDays) {
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + days);
        targetDate.setHours(0, 0, 0, 0);

        const nextDay = new Date(targetDate);
        nextDay.setDate(targetDate.getDate() + 1);

        // Find tasks due on the target date
        const tasks = await this.prisma.journeyTask.findMany({
          where: {
            status: {
              not: 'completed',
            },
            dueDate: {
              gte: targetDate,
              lt: nextDay,
            },
            // TODO: Uncomment after running migration: add_notification_preferences
            // user: {
            //   notificationPreferences: {
            //     path: ['email', 'taskReminders'],
            //     equals: true,
            //   },
            // },
          },
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        });

        for (const task of tasks) {
          if (!task.dueDate) continue; // Skip tasks without due dates

          const userName = task.user.profile?.firstName || task.user.email;

          await this.notifications.sendTaskReminder(task.user.email, {
            userName,
            taskTitle: task.title,
            taskDescription: task.description || undefined,
            dueDate: task.dueDate,
            daysUntilDue: days,
          });

          this.logger.log(`Sent task reminder to ${task.user.email} for "${task.title}" (${days} days)`);
        }
      }

      this.logger.log('Task reminders check completed');
    } catch (error) {
      this.logger.error(`Error sending task reminders: ${error.message}`);
    }
  }

  /**
   * Test method to manually trigger reminders (for development)
   */
  async triggerTestReminders() {
    this.logger.log('Triggering test reminders...');
    await this.sendDeadlineReminders();
    await this.sendTaskReminders();
  }
}
