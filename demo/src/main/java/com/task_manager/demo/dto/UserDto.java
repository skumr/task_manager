package com.task_manager.demo.dto;

public record UserDto(Long id, String username, String role) {    
    public UserDto(Long id, String username, String role) {
        this.id = id;
        this.username = username;
        this.role = role;
    }

    public Long getId() {return id;}
    public String getUser() {return username;}
    public String getRole() {return role;}
    


}
