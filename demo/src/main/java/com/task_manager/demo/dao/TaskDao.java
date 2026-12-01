package com.task_manager.demo.dao;

import java.time.Instant;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.task_manager.demo.enums.TaskStatus;
import com.task_manager.demo.models.Task;
import com.task_manager.demo.models.User;

public interface TaskDao extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    Page<Task> findByUser(User user, Pageable pageable);

    Page<Task> findAll(Pageable pageable);

    Page<Task> findById(Long id, Pageable pageable);

    Page<Task> findByTitle(String title, Pageable pageable);

    Page<Task> findByDescriptionContaining(String description, Pageable pageable);

    Page<Task> findByStatus(TaskStatus status, Pageable pageable);

    Page<Task> findByDueDate(Instant dueDate, Pageable pageable);

    Page<Task> findByTitleContainingAndDescriptionContainingAndStatus(String title, String description, TaskStatus status, Pageable pageable);
}
