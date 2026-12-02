package com.task_manager.demo.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import com.task_manager.demo.dao.TaskDao;
import com.task_manager.demo.dao.UserDao;
import com.task_manager.demo.dto.TaskDto;
import com.task_manager.demo.dto.TaskRequestDto;
import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;
import com.task_manager.demo.exceptions.ResourceNotFoundException;
import com.task_manager.demo.mapper.TaskMapper;
import com.task_manager.demo.models.Task;
import com.task_manager.demo.models.User;
import com.task_manager.demo.specifications.TaskSpecification;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskDao taskDao;

    @Mock
    private UserDao userDao;

    private TaskService taskService;
    private User currentUser;

    @BeforeEach
    void setUp() {
        taskService = new TaskService(taskDao, userDao, new TaskMapper(), new TaskSpecification());
        currentUser = new User();
        currentUser.setId(1L);
        currentUser.setUsername("ada");

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken("ada", "password", List.of());
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
    }

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createTaskDefaultsStatusAndPriority() {
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskDto saved = taskService.createTask(request("Buy milk", "Whole milk", null, null));

        assertEquals(TaskStatus.TO_DO, saved.getStatus());
        assertEquals(TaskPriority.MEDIUM, saved.getPriority());
        assertEquals("Buy milk", saved.getTitle());
    }

    @Test
    void createTaskKeepsProvidedStatusAndPriority() {
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.save(any(Task.class))).thenAnswer(invocation -> {
            Task task = invocation.getArgument(0);
            assertEquals(currentUser, task.getUser());
            return task;
        });

        TaskDto saved = taskService.createTask(
                request("Write report", "Q3 summary", TaskStatus.DONE, TaskPriority.HIGH));

        assertEquals(TaskStatus.DONE, saved.getStatus());
        assertEquals(TaskPriority.HIGH, saved.getPriority());
    }

    @Test
    void updateTaskThrowsWhenTaskIsMissing() {
        when(taskDao.findById(9L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> taskService.updateTask(9L, request("Title", "Description", TaskStatus.TO_DO, TaskPriority.LOW)));
    }

    @Test
    void updateTaskThrowsWhenTaskBelongsToSomeoneElse() {
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.findById(5L)).thenReturn(Optional.of(taskOwnedBy(2L)));

        assertThrows(AccessDeniedException.class,
                () -> taskService.updateTask(5L, request("Title", "Description", TaskStatus.TO_DO, TaskPriority.LOW)));
    }

    @Test
    void updateTaskSavesChangesForTheOwner() {
        Task existing = taskOwnedBy(currentUser.getId());
        existing.setUser(currentUser);
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.findById(5L)).thenReturn(Optional.of(existing));
        when(taskDao.saveAndFlush(existing)).thenReturn(existing);

        TaskDto updated = taskService.updateTask(
                5L, request("Write final report", "Q3 summary", TaskStatus.DONE, TaskPriority.MEDIUM));

        assertEquals("Write final report", updated.getTitle());
        assertEquals(TaskStatus.DONE, updated.getStatus());
        verify(taskDao).saveAndFlush(existing);
    }

    @Test
    void deleteTaskThrowsWhenTaskIsMissing() {
        when(taskDao.findById(9L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> taskService.deleteTask(9L));
    }

    @Test
    void deleteTaskThrowsWhenTaskBelongsToSomeoneElse() {
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.findById(5L)).thenReturn(Optional.of(taskOwnedBy(2L)));

        assertThrows(AccessDeniedException.class, () -> taskService.deleteTask(5L));
    }

    @Test
    void deleteTaskRemovesAnOwnedTask() {
        Task existing = taskOwnedBy(currentUser.getId());
        existing.setUser(currentUser);
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.findById(5L)).thenReturn(Optional.of(existing));

        taskService.deleteTask(5L);

        verify(taskDao).deleteById(5L);
    }

    @Test
    void searchTasksFiltersByStatus() {
        Task done = taskOwnedBy(currentUser.getId());
        done.setUser(currentUser);
        done.setTitle("Write final report");
        done.setStatus(TaskStatus.DONE);
        when(userDao.findByUsername("ada")).thenReturn(Optional.of(currentUser));
        when(taskDao.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(done)));

        Page<TaskDto> results = taskService.searchTasks(
                null, null, TaskStatus.DONE, PageRequest.of(0, 10));

        assertEquals(1, results.getTotalElements());
        assertEquals(TaskStatus.DONE, results.getContent().get(0).getStatus());
        verify(taskDao).findAll(any(Specification.class), any(Pageable.class));
    }

    private TaskRequestDto request(String title, String description, TaskStatus status, TaskPriority priority) {
        TaskRequestDto dto = new TaskRequestDto();
        dto.setTitle(title);
        dto.setDescription(description);
        dto.setStatus(status);
        dto.setPriority(priority);
        return dto;
    }

    private Task taskOwnedBy(Long userId) {
        User owner = new User();
        owner.setId(userId);
        Task task = new Task();
        task.setId(5L);
        task.setUser(owner);
        task.setTitle("Old title");
        task.setDescription("Old description");
        return task;
    }
}
