package com.task_manager.demo.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.task_manager.demo.dao.TaskDao;
import com.task_manager.demo.dto.TaskRequestDto;
import com.task_manager.demo.dto.TaskDto;
import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;
import com.task_manager.demo.exceptions.ResourceNotFoundException;
import com.task_manager.demo.mapper.TaskMapper;
import com.task_manager.demo.models.Task;
import com.task_manager.demo.specifications.TaskSpecification;

import lombok.extern.slf4j.Slf4j;

@Service
@Transactional(readOnly = true)
@Slf4j 
public class TaskService {

    private final TaskDao taskDao;
    private final TaskMapper taskMapper;
    private final TaskSpecification taskSpecification;

    public TaskService(TaskDao taskDao, TaskMapper taskMapper, TaskSpecification taskSpecification) {
        this.taskDao = taskDao;
        this.taskMapper = taskMapper;
        this.taskSpecification = taskSpecification;
    }

    public Page<TaskDto> getAllTasksBySpecification(String title, String description, String status, Pageable pageable) {
        TaskStatus taskStatus = null;
        if (status != null) {
            taskStatus = TaskStatus.valueOf(status);
        }

        Page<Task> tasks = taskDao.findAll(
                taskSpecification.hasTitle(title)
                        .and(taskSpecification.hasDescription(description))
                        .and(taskStatus != null ? taskSpecification.hasStatus(taskStatus) : null),
                pageable);

        return tasks.map(taskMapper::toDto);
    }

    public Page<TaskDto> getAllTasks(Pageable pageable) {
        return taskDao.findAll(pageable).map(taskMapper::toDto);
    }

    public Page<TaskDto> getTaskByIdPage(Long id, Pageable pageable) {
        Page<Task> task = taskDao.findById(id, pageable);
        return task.map(taskMapper::toDto);
    }

    public Task getTaskbyId(Long id) {
        return taskDao.findById(id).orElseThrow(() -> new ResourceNotFoundException(null));
    }

    @Transactional
    public TaskDto createTask(TaskRequestDto taskRequestDto) {
        Task task = taskMapper.toEntity(taskRequestDto);

        if (task.getStatus() == null) {
            task.setStatus(TaskStatus.TO_DO);
        }
        if (task.getPriority() == null) {
            task.setPriority(TaskPriority.MEDIUM);
        }
        Task savedTask = taskDao.save(task);
        return taskMapper.toDto(savedTask);
    }

    @Transactional
    public TaskDto updateTask(Long id, TaskRequestDto taskRequestDto, Pageable pageable) {
        return taskMapper.updateEntity(getTaskbyId(id), taskRequestDto);
    }

    @Transactional
    public void deleteTask(Long id, Pageable pageable) {
        taskDao.deleteById(id);
    }
}
