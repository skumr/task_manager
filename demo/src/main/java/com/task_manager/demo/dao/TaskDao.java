package com.task_manager.demo.dao;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.task_manager.demo.models.Task;
import com.task_manager.demo.models.User;

public interface TaskDao extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    Page<Task> findByUser(User user, Pageable pageable);
}
