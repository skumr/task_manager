package com.task_manager.demo.mapper;

import org.springframework.stereotype.Component;

import com.task_manager.demo.dto.UserDto;
import com.task_manager.demo.models.User;

@Component
public class UserDetailsMapper {
    
    public UserDto toDto(User user) {
        UserDto dto = new UserDto(
            user.getId(), 
            user.getUsername(), 
            user.getRole()
        );
        return dto;
    }
}
