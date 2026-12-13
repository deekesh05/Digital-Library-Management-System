
package com.library.digitallibrary.controller;

import com.library.digitallibrary.dto.ReservationResponse;
import com.library.digitallibrary.service.ReservationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(
            ReservationService reservationService
    ) {
        this.reservationService = reservationService;
    }

    // Member: Reserve an unavailable book
    @PostMapping("/{bookId}")
    public ResponseEntity<ReservationResponse> reserveBook(
            @PathVariable Long bookId,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                reservationService.reserveBook(
                        bookId,
                        authentication.getName()
                )
        );
    }

    // Member: View own reservations
    @GetMapping("/my")
    public ResponseEntity<List<ReservationResponse>> getMyReservations(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                reservationService.getMyReservations(
                        authentication.getName()
                )
        );
    }

    // Member: Cancel own reservation
    @PostMapping("/{reservationId}/cancel")
    public ResponseEntity<ReservationResponse> cancelReservation(
            @PathVariable Long reservationId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                reservationService.cancelReservation(
                        reservationId,
                        authentication.getName()
                )
        );
    }

    // Admin: View waiting reservations
    @GetMapping
    public ResponseEntity<List<ReservationResponse>> getWaitingReservations() {
        return ResponseEntity.ok(
                reservationService.getWaitingReservations()
        );
    }

    // Admin: Fulfill a reservation
    @PostMapping("/{reservationId}/fulfill")
    public ResponseEntity<ReservationResponse> fulfillReservation(
            @PathVariable Long reservationId
    ) {
        return ResponseEntity.ok(
                reservationService.fulfillReservation(reservationId)
        );
    }
}
