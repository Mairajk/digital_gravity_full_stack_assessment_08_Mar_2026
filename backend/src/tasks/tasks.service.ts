import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { Project } from '../entities/project.entity';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  private async verifyOwnership(
    projectId: number,
    userId: number,
  ): Promise<Project> {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId, ownerId: userId },
    });
    if (!project)
      throw new ForbiddenException('Project not found or access denied');
    return project;
  }

  async create(
    projectId: number,
    dto: CreateTaskDto,
    userId: number,
  ): Promise<Task> {
    await this.verifyOwnership(projectId, userId);
    const task = this.tasksRepository.create({ ...dto, projectId });
    return this.tasksRepository.save(task);
  }

  async findByProject(projectId: number, userId: number): Promise<Task[]> {
    await this.verifyOwnership(projectId, userId);
    return this.tasksRepository.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(
    taskId: number,
    dto: UpdateTaskStatusDto,
    userId: number,
  ): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId },
      relations: ['project'],
    });
    if (!task) throw new NotFoundException('Task not found');
    if (task.project.ownerId !== userId)
      throw new ForbiddenException('Access denied');
    task.status = dto.status;
    return this.tasksRepository.save(task);
  }

  async remove(taskId: number, userId: number): Promise<{ message: string }> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId },
      relations: ['project'],
    });
    if (!task) throw new NotFoundException('Task not found');
    if (task.project.ownerId !== userId)
      throw new ForbiddenException('Access denied');
    await this.tasksRepository.remove(task);
    return { message: 'Task deleted successfully' };
  }
}
