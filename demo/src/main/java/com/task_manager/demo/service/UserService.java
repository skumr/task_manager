package com.task_manager.demo.service;

import com.task_manager.demo.models.User;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.task_manager.demo.dao.UserDao;
import com.task_manager.demo.dto.CredentialsDto;
import com.task_manager.demo.exceptions.DuplicateResourceException;

@Service
@Transactional(readOnly=true)
public class UserService {

    private final UserDao userDao;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserDao userDao,  
        PasswordEncoder passwordEncoder) 
    {
        this.userDao = userDao;
        this.passwordEncoder = passwordEncoder;
    }
    
    @Transactional 
    public User registerUser(CredentialsDto credentialsDto) {
        if (userDao.existsByUsername(credentialsDto.getUsername())) {
            throw new DuplicateResourceException("Username already exists");
        }

        User newUser = new User();
        newUser.setUsername(credentialsDto.getUsername());
        newUser.setPassword(passwordEncoder.encode(credentialsDto.getPassword()));
        newUser.setRole("ROLE_USER");
        return userDao.save(newUser);
    }

    // internal lookup
    public Optional<User> findbyUsername(String username) {
        return userDao.findByUsername(username);
    }
}
