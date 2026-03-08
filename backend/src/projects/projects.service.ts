import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async create(dto: CreateProjectDto, ownerId: number): Promise<Project> {
    const project = this.projectsRepository.create({ ...dto, ownerId });
    return this.projectsRepository.save(project);
  }

  async findAllByUser(userId: number): Promise<Project[]> {
    return this.projectsRepository.find({
      where: { ownerId: userId },
      relations: ['tasks'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Project> {
    const project = await this.projectsRepository.findOne({
      where: { id, ownerId: userId },
      relations: ['tasks'],
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async remove(id: number, userId: number): Promise<{ message: string }> {
    const project = await this.projectsRepository.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    if (project.ownerId !== userId)
      throw new ForbiddenException('You can only delete your own projects');
    await this.projectsRepository.remove(project);
    return { message: 'Project deleted successfully' };
  }
}
