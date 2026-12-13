
package com.library.digitallibrary.controller;

import com.library.digitallibrary.dto.UserResponse;
import com.library.digitallibrary.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }
    @GetMapping("/members")
    public ResponseEntity<List<UserResponse>> getAllMembers() {
        return ResponseEntity.ok(userService.getAllMembers());
    }

    @PatchMapping("/members/{id}/status")
    public ResponseEntity<UserResponse> updateMemberStatus(
            @PathVariable Long id,
            @RequestParam boolean enabled) {

        return ResponseEntity.ok(
                userService.updateMemberStatus(id, enabled)
        );
    }
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMyProfile(
            org.springframework.security.core.Authentication authentication
    ) {
        return ResponseEntity.ok(
                userService.getUserByEmail(authentication.getName())
        );
    }
    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long id) {

        return ResponseEntity.ok(userService.getUserById(id));
    }
}
