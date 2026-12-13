
package com.library.digitallibrary.dto;

import com.library.digitallibrary.entity.Reservation;
import com.library.digitallibrary.enums.ReservationStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ReservationResponse(
        Long id,
        String memberName,
        String bookTitle,
        ReservationStatus status,
        LocalDate reservationDate,
        LocalDateTime fulfilledAt
) {

    public static ReservationResponse from(Reservation reservation) {

        return new ReservationResponse(
                reservation.getId(),
                reservation.getUser().getFullName(),
                reservation.getBook().getTitle(),
                reservation.getStatus(),
                reservation.getReservationDate(),
                reservation.getFulfilledAt()
        );
    }
}
