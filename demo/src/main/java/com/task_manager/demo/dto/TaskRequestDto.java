package com.task_manager.demo.dto;

import java.time.LocalDate;

import com.task_manager.demo.enums.TaskPriority;
import com.task_manager.demo.enums.TaskStatus;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class TaskRequestDto {
    @NotBlank(message = "Title cannot be blank")
    private String title;
    @NotBlank(message = "Description cannot be blank")
    private String description;
    private LocalDate dueDate;
    private TaskPriority priority;
    private TaskStatus status;
    
}
