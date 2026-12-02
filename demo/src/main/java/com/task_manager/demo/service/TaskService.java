package com.task_manager.demo.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.task_manager.demo.dao.TaskDao;
import com.task_manager.demo.dao.UserDao;
import com.task_manager.demo.dto.TaskRequestDto;
import com.task_manager.demo.dto.TaskDto;
import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;
import com.task_manager.demo.exceptions.ResourceNotFoundException;
import com.task_manager.demo.mapper.TaskMapper;
import com.task_manager.demo.models.Task;
import com.task_manager.demo.models.User;
import com.task_manager.demo.specifications.TaskSpecification;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskDao taskDao;
    private final UserDao userDao;
    private final TaskMapper taskMapper;
    private final TaskSpecification taskSpecification;

    public TaskService(
        TaskDao taskDao,
        UserDao userDao, 
        TaskMapper taskMapper, 
        TaskSpecification taskSpecification) {
        this.taskDao = taskDao;
        this.userDao = userDao;
        this.taskMapper = taskMapper;
        this.taskSpecification = taskSpecification;
    }

    public Page<TaskDto> searchTasks(String title, String description, TaskStatus status, Pageable pageable) {
        Specification<Task> spec = Specification.where(taskSpecification.belongsTo(getCurrentUser()))
                .and(taskSpecification.titleContains(title))
                .and(taskSpecification.descriptionContains(description))
                .and(taskSpecification.hasStatus(status));

        return taskDao.findAll(spec, pageable).map(taskMapper::toDto);
    }

    public Page<TaskDto> getAllTasks(Pageable pageable) {

        return taskDao.findByUser(getCurrentUser(), pageable).map(taskMapper::toDto);
    }

    public TaskDto getTaskById(Long id) {
        Task task = findTask(id);
        requireOwner(task);
        return taskMapper.toDto(task);
    }

    private Task findTask(Long id) {
        return taskDao.findById(id).orElseThrow(() -> new ResourceNotFoundException("Task not found"));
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
        task.setUser(getCurrentUser());
        Task savedTask = taskDao.save(task);
        return taskMapper.toDto(savedTask);
    }

    @Transactional
    public TaskDto updateTask(Long id, TaskRequestDto taskRequestDto) {
        Task task = findTask(id);
        requireOwner(task);
        taskMapper.updateEntity(task, taskRequestDto);
        return taskMapper.toDto(taskDao.saveAndFlush(task));
    }

    @Transactional
    public void deleteTask(Long id) {
        Task task = findTask(id);
        requireOwner(task);
        taskDao.deleteById(id);
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userDao.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException(username));
    }

    private void requireOwner(Task task) {
        if (!task.getUser().getId().equals(getCurrentUser().getId())) {
            throw new AccessDeniedException("You do not have permission for this operation");
        }
    }
}
