import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto/task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: CreateTaskDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.tasksService.create(projectId, dto, req.user.id);
  }

  @Get()
  findAll(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Request() req: { user: { id: number } },
  ) {
    return this.tasksService.findByProject(projectId, req.user.id);
  }

  @Patch(':taskId/status')
  updateStatus(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Body() dto: UpdateTaskStatusDto,
    @Request() req: { user: { id: number } },
  ) {
    return this.tasksService.updateStatus(taskId, dto, req.user.id);
  }

  @Delete(':taskId')
  remove(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Request() req: { user: { id: number } },
  ) {
    return this.tasksService.remove(taskId, req.user.id);
  }
}
