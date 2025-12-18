import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SaveProgramDto } from './dto/save-program.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class JourneyService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // SAVED PROGRAMS
  // ============================================

  async getSavedPrograms(userId: string) {
    const savedPrograms = await this.prisma.savedProgram.findMany({
      where: { userId },
      include: {
        program: {
          include: {
            university: {
              include: {
                country: true,
              },
            },
            costs: true,
            intakes: {
              where: {
                isOpen: true,
              },
              orderBy: {
                startDate: 'asc',
              },
              take: 1,
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return savedPrograms;
  }

  async saveProgram(userId: string, dto: SaveProgramDto) {
    // Check if program exists
    const program = await this.prisma.program.findUnique({
      where: { id: dto.programId },
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    // Check if already saved
    const existing = await this.prisma.savedProgram.findUnique({
      where: {
        userId_programId: {
          userId,
          programId: dto.programId,
        },
      },
    });

    if (existing) {
      // Update existing
      return await this.prisma.savedProgram.update({
        where: { id: existing.id },
        data: {
          notes: dto.notes,
          status: dto.status,
        },
        include: {
          program: {
            include: {
              university: {
                include: {
                  country: true,
                },
              },
            },
          },
        },
      });
    }

    // Create new
    return await this.prisma.savedProgram.create({
      data: {
        userId,
        programId: dto.programId,
        notes: dto.notes,
        status: dto.status || 'interested',
      },
      include: {
        program: {
          include: {
            university: {
              include: {
                country: true,
              },
            },
          },
        },
      },
    });
  }

  async updateSavedProgram(userId: string, programId: string, dto: Partial<SaveProgramDto>) {
    const savedProgram = await this.prisma.savedProgram.findUnique({
      where: {
        userId_programId: {
          userId,
          programId,
        },
      },
    });

    if (!savedProgram) {
      throw new NotFoundException('Saved program not found');
    }

    return await this.prisma.savedProgram.update({
      where: { id: savedProgram.id },
      data: {
        ...dto,
        appliedAt: dto.status === 'applied' ? new Date() : savedProgram.appliedAt,
      },
      include: {
        program: {
          include: {
            university: {
              include: {
                country: true,
              },
            },
          },
        },
      },
    });
  }

  async removeSavedProgram(userId: string, programId: string) {
    const savedProgram = await this.prisma.savedProgram.findUnique({
      where: {
        userId_programId: {
          userId,
          programId,
        },
      },
    });

    if (!savedProgram) {
      throw new NotFoundException('Saved program not found');
    }

    await this.prisma.savedProgram.delete({
      where: { id: savedProgram.id },
    });
  }

  // ============================================
  // TASKS
  // ============================================

  async getTasks(userId: string, filters?: { status?: string; category?: string }) {
    const where: any = { userId };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    return await this.prisma.journeyTask.findMany({
      where,
      orderBy: [
        { status: 'asc' }, // pending first
        { dueDate: 'asc' }, // earliest due date first
        { createdAt: 'desc' },
      ],
    });
  }

  async createTask(userId: string, dto: CreateTaskDto) {
    return await this.prisma.journeyTask.create({
      data: {
        userId,
        ...dto,
      },
    });
  }

  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.prisma.journeyTask.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return await this.prisma.journeyTask.update({
      where: { id: taskId },
      data: {
        ...dto,
        completedAt: dto.status === 'completed' ? new Date() : task.completedAt,
      },
    });
  }

  async deleteTask(userId: string, taskId: string) {
    const task = await this.prisma.journeyTask.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.prisma.journeyTask.delete({
      where: { id: taskId },
    });
  }

  // ============================================
  // TIMELINE GENERATION
  // ============================================

  async generateTimeline(userId: string) {
    const [savedPrograms, tasks, profile] = await Promise.all([
      this.getSavedPrograms(userId),
      this.getTasks(userId),
      this.prisma.userProfile.findUnique({ where: { userId } }),
    ]);

    // Calculate upcoming deadlines from saved programs
    const upcomingDeadlines = savedPrograms
      .flatMap((sp) =>
        sp.program.intakes.map((intake) => ({
          programName: sp.program.name,
          universityName: sp.program.university.name,
          intakeDate: intake.startDate,
          programId: sp.programId,
        }))
      )
      .filter((item) => new Date(item.intakeDate) > new Date())
      .sort((a, b) => new Date(a.intakeDate).getTime() - new Date(b.intakeDate).getTime())
      .slice(0, 5);

    // Get pending tasks with due dates
    const upcomingTasks = tasks
      .filter((t) => t.status !== 'completed' && t.dueDate)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 10);

    // Generate suggested tasks based on profile completeness
    const suggestedTasks: Array<{
      title: string;
      description: string;
      category: string;
      priority: string;
    }> = [];
    if (!profile) {
      suggestedTasks.push({
        title: 'Complete your profile',
        description: 'Fill in your academic background and test scores',
        category: 'Profile',
        priority: 'high',
      });
    } else if (profile.profileCompletionScore < 70) {
      suggestedTasks.push({
        title: 'Improve your profile',
        description: `Your profile is ${profile.profileCompletionScore}% complete`,
        category: 'Profile',
        priority: 'medium',
      });
    }

    // Suggest test preparation if no scores
    if (!profile?.ieltsScore && !profile?.toeflScore && !profile?.duolingoScore) {
      suggestedTasks.push({
        title: 'Take English proficiency test',
        description: 'IELTS, TOEFL, or Duolingo required for most programs',
        category: 'Test',
        priority: 'high',
      });
    }

    return {
      upcomingDeadlines,
      upcomingTasks,
      suggestedTasks,
      stats: {
        savedPrograms: savedPrograms.length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === 'completed').length,
        profileCompletion: profile?.profileCompletionScore || 0,
      },
    };
  }
}
