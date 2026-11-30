package com.task_manager.demo.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.task_manager.demo.dto.TaskRequestDto;
import com.task_manager.demo.dto.TaskDto;
import com.task_manager.demo.service.TaskService;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PutMapping;


@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/all")
    public Page<TaskDto> getAllTasks(@PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return taskService.getAllTasks(pageable);
    }

    @GetMapping("/id/{id}")
    public Page<TaskDto> getTaskById(@PathVariable Long id, Pageable pageable) {
        return taskService.getTaskByIdPage(id, pageable);
    } 

    @GetMapping("/search")
    public Page<TaskDto> searchTasks(@RequestParam(required = false) String title,
                                              @RequestParam(required = false) String description,
                                              @RequestParam(required = false) String status,
                                              Pageable pageable) {
        return taskService.getAllTasksBySpecification(title, description, status, pageable);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Page<TaskDto> createTask(@Valid @RequestBody TaskRequestDto taskRequestDto, Pageable pageable) {
        taskService.createTask(taskRequestDto);

        return getAllTasks(pageable);
    }

    @PutMapping("/update/{id}")
    public Page<TaskDto> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequestDto taskRequestDto, Pageable pageable) {
        taskService.updateTask(id, taskRequestDto, pageable);

        return getAllTasks(pageable);
    }

    @DeleteMapping("/delete/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable Long id, Pageable pageable) {
        taskService.deleteTask(id, pageable);
    }
        
    

}
