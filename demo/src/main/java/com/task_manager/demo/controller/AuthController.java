package com.task_manager.demo.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.task_manager.demo.dto.CredentialsDto;
import com.task_manager.demo.dto.UserDto;
import com.task_manager.demo.mapper.UserDetailsMapper;
import com.task_manager.demo.models.User;
import com.task_manager.demo.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserDetailsMapper userDetailsMapper;
    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(
        UserService userService, 
        UserDetailsMapper userDetailsMapper,
        AuthenticationManager authenticationManager,
        SecurityContextRepository securityContextRepository) {
        this.userService = userService;
        this.userDetailsMapper = userDetailsMapper;
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto register(@RequestBody @Valid CredentialsDto credentialsDto) {
        User newUser = userService.registerUser(credentialsDto);

        return userDetailsMapper.toDto(newUser);
    }

    @PostMapping("/login")
    public UserDto login(
        @RequestBody @Valid CredentialsDto credentialsDto,
        HttpServletRequest request,
        HttpServletResponse response) {
    
        Authentication authentication = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(
                credentialsDto.getUsername(),
                credentialsDto.getPassword()
                )
            );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);

        User user = userService.findbyUsername(authentication.getName())
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            
        return userDetailsMapper.toDto(user);
    }

    @GetMapping("/me")
    public UserDto currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new BadCredentialsException("Not authenticated");
        }

        User user = userService.findbyUsername(authentication.getName())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return userDetailsMapper.toDto(user);
    }
}
