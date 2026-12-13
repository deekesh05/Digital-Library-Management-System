
package com.library.digitallibrary.repository;

import com.library.digitallibrary.entity.Borrowing;
import com.library.digitallibrary.enums.BorrowStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BorrowingRepository
        extends JpaRepository<Borrowing, Long> {

    List<Borrowing> findByUserEmailOrderByIssueDateDesc(
            String email
    );

    Optional<Borrowing> findByIdAndUserEmail(
            Long id,
            String email
    );

    List<Borrowing> findByStatus(BorrowStatus status);
}
