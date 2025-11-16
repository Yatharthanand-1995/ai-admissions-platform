import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryProgramsDto } from './dto/query-programs.dto';

@Injectable()
export class ProgramsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryProgramsDto) {
    const {
      search,
      country,
      degree,
      field,
      page = 1,
      limit = 20,
      sortBy = 'popular',
      featured,
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { field: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (degree) {
      where.degree = degree;
    }

    if (field) {
      where.field = { contains: field, mode: 'insensitive' };
    }

    if (featured !== undefined) {
      where.isFeatured = featured;
    }

    if (country) {
      where.university = {
        country: {
          code: country,
        },
      };
    }

    // Build orderBy clause
    let orderBy: any = {};
    switch (sortBy) {
      case 'popular':
        orderBy = { viewCount: 'desc' };
        break;
      case 'ranking':
        orderBy = { university: { ranking: 'asc' } };
        break;
      case 'recent':
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { createdAt: 'desc' };
    }

    const [programs, total] = await Promise.all([
      this.prisma.program.findMany({
        where,
        skip,
        take: limit,
        orderBy,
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
            take: 3,
          },
        },
      }),
      this.prisma.program.count({ where }),
    ]);

    return {
      data: programs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const program = await this.prisma.program.findUnique({
      where: { id },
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
          include: {
            deadlines: true,
          },
          orderBy: {
            startDate: 'asc',
          },
        },
        requirements: true,
        features: true,
      },
    });

    if (!program) {
      return null;
    }

    // Increment view count
    await this.prisma.program.update({
      where: { id },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    return program;
  }

  async findUniversities(query: { search?: string; country?: string; page?: number; limit?: number }) {
    const { search, country, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (country) {
      where.country = {
        code: country,
      };
    }

    const [universities, total] = await Promise.all([
      this.prisma.university.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          ranking: 'asc',
        },
        include: {
          country: true,
          _count: {
            select: {
              programs: true,
            },
          },
        },
      }),
      this.prisma.university.count({ where }),
    ]);

    return {
      data: universities,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findUniversity(id: string) {
    return this.prisma.university.findUnique({
      where: { id },
      include: {
        country: true,
        programs: {
          include: {
            costs: true,
            intakes: {
              where: {
                isOpen: true,
              },
              take: 1,
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async comparePrograms(programIds: string[]) {
    const programs = await this.prisma.program.findMany({
      where: {
        id: {
          in: programIds,
        },
      },
      include: {
        university: {
          include: {
            country: true,
          },
        },
        costs: true,
        requirements: true,
        intakes: {
          where: {
            isOpen: true,
          },
          orderBy: {
            startDate: 'asc',
          },
          take: 3,
        },
        features: true,
      },
    });

    // Return programs in the same order as requested IDs
    const orderedPrograms = programIds
      .map(id => programs.find(p => p.id === id))
      .filter(p => p !== undefined);

    return orderedPrograms;
  }
}
