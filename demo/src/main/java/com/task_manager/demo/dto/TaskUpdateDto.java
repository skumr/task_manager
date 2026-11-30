package com.task_manager.demo.dto;

import java.time.LocalDate;

import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor 
public class TaskUpdateDto {
    private String title;
    private String description;
    private TaskPriority priority;
    private TaskStatus status;
    private LocalDate dueDate;
}
