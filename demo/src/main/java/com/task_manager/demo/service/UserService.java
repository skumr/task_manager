package com.task_manager.demo.service;

import com.task_manager.demo.models.User;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.task_manager.demo.dao.UserDao;
import com.task_manager.demo.dto.CredentialsDto;
import com.task_manager.demo.dto.UserDto;
import com.task_manager.demo.exceptions.DuplicateResourceException;
import com.task_manager.demo.exceptions.ResourceNotFoundException;
import com.task_manager.demo.mapper.UserDetailsMapper;

@Service 
public class UserService {

    private final UserDao userDao;
    private final UserDetailsMapper userDetailsMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserDao userDao, 
        UserDetailsMapper userDetailsMapper, 
        PasswordEncoder passwordEncoder) 
    {
        this.userDao = userDao;
        this.userDetailsMapper = userDetailsMapper;
        this.passwordEncoder = passwordEncoder;
    }
    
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

    public UserDto getUserById(Long id) {
        User user = userDao.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(null));
        return userDetailsMapper.toDto(user);
    }

    public Page<UserDto> getAllUsers(Pageable pageable) {
        return userDao.findAll(pageable).map(userDetailsMapper::toDto);
    }

    public boolean userExists(String username) {
        return userDao.existsByUsername(username);
    }
}
