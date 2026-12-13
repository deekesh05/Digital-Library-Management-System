
package com.library.digitallibrary.repository;

import com.library.digitallibrary.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.UserRole;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByEmailAndEnabledTrue(String email);
    List<User> findByRole(UserRole role);

    List<User> findByRoleAndEnabled(UserRole role, boolean enabled);
}
