package com.task_manager.demo.dto;

import java.time.Instant;
import java.time.LocalDate;

import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;

import lombok.AccessLevel;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor(access = AccessLevel.PUBLIC)
public class TaskDto {
    private Long id;
    private String title;
    private String description;
    private LocalDate dueDate;
    private TaskPriority priority;
    private TaskStatus status;
    private Instant createdAt;
    private Instant modifiedAt;
}
