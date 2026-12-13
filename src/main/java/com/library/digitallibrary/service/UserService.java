
package com.library.digitallibrary.service;

import com.library.digitallibrary.dto.UserRegistrationRequest;
import com.library.digitallibrary.dto.UserResponse;
import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.UserRole;
import com.library.digitallibrary.exception.ResourceNotFoundException;
import com.library.digitallibrary.repository.UserRepository;
import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.UserRole;
import com.library.digitallibrary.dto.UserResponse;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse registerUser(UserRegistrationRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email is already registered"
            );
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(UserRole.MEMBER);
        user.setEnabled(true);

        User savedUser = userRepository.save(user);

        return UserResponse.from(savedUser);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + id
                        )
                );

        return UserResponse.from(user);
    }
    public List<UserResponse> getAllMembers() {
        return userRepository.findByRole(UserRole.MEMBER)
                .stream()
                .map(UserResponse::from)
                .toList();
    }
    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmailAndEnabledTrue(
                email.trim().toLowerCase()
        ).orElseThrow(() ->
                new ResourceNotFoundException("User not found")
        );

        return UserResponse.from(user);
    }
    public UserResponse updateMemberStatus(Long id, boolean enabled) {

        User member = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found"));

        if (member.getRole() != UserRole.MEMBER) {
            throw new IllegalArgumentException(
                    "Only member accounts can be updated");
        }

        member.setEnabled(enabled);

        return UserResponse.from(userRepository.save(member));
    }
}