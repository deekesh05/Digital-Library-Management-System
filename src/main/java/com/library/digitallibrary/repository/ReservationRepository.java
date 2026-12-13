
package com.library.digitallibrary.repository;

import com.library.digitallibrary.entity.Reservation;
import com.library.digitallibrary.enums.ReservationStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReservationRepository
        extends JpaRepository<Reservation, Long> {

    List<Reservation> findByUserEmailOrderByCreatedAtDesc(
            String email
    );

    List<Reservation> findByBookIdAndStatusOrderByCreatedAtAsc(
            Long bookId,
            ReservationStatus status
    );

    boolean existsByUserEmailAndBookIdAndStatus(
            String email,
            Long bookId,
            ReservationStatus status
    );
}
