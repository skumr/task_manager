package com.task_manager.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CredentialsDto {
    @NotBlank
    public String username;
    @NotBlank
    public String password;
    
}
