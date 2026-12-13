package com.library.digitallibrary.config;

import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.UserRole;
import com.library.digitallibrary.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.full-name}")
    private String adminName;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.phone:}")
    private String adminPhone;

    @Bean
    public CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {

        return args -> {

            String normalizedEmail = adminEmail.trim().toLowerCase();

            var existingAdmin =
                    userRepository.findByEmailAndEnabledTrue(normalizedEmail);

            if (existingAdmin.isPresent()) {

                User existingUser = existingAdmin.get();

                if (existingUser.getRole() != UserRole.ADMIN) {
                    throw new IllegalStateException(
                            "Configured admin email already belongs to a non-admin user."
                    );
                }

                System.out.println("Admin account already exists.");

                return;
            }

            User admin = new User();

            admin.setFullName(adminName);
            admin.setEmail(normalizedEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setPhone(adminPhone);
            admin.setRole(UserRole.ADMIN);
            admin.setEnabled(true);

            userRepository.save(admin);

            System.out.println("Default admin account created successfully.");
        };
    }
}