
package com.library.digitallibrary.service;

import com.library.digitallibrary.dto.ReservationResponse;
import com.library.digitallibrary.entity.Book;
import com.library.digitallibrary.entity.Reservation;
import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.ReservationStatus;
import com.library.digitallibrary.exception.ResourceNotFoundException;
import com.library.digitallibrary.repository.BookRepository;
import com.library.digitallibrary.repository.ReservationRepository;
import com.library.digitallibrary.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BorrowingService borrowingService;

    public ReservationService(
            ReservationRepository reservationRepository,
            BookRepository bookRepository,
            UserRepository userRepository,
            BorrowingService borrowingService
    ) {
        this.reservationRepository = reservationRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.borrowingService = borrowingService;
    }

    // Member: Reserve an unavailable book
    @Transactional
    public ReservationResponse reserveBook(Long bookId, String email) {

        User user = userRepository.findByEmailAndEnabledTrue(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found")
                );

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Book not found")
                );

        if (book.getAvailableQuantity() > 0) {
            throw new IllegalArgumentException(
                    "Book is currently available. You can issue it directly."
            );
        }

        boolean alreadyReserved =
                reservationRepository.existsByUserEmailAndBookIdAndStatus(
                        email,
                        bookId,
                        ReservationStatus.WAITING
                );

        if (alreadyReserved) {
            throw new IllegalArgumentException(
                    "You have already reserved this book."
            );
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setBook(book);
        reservation.setStatus(ReservationStatus.WAITING);

        return ReservationResponse.from(
                reservationRepository.save(reservation)
        );
    }

    // Member: View own reservations
    @Transactional(readOnly = true)
    public List<ReservationResponse> getMyReservations(String email) {

        return reservationRepository
                .findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(ReservationResponse::from)
                .toList();
    }

    // Admin: View waiting reservations
    @Transactional(readOnly = true)
    public List<ReservationResponse> getWaitingReservations() {

        return reservationRepository
                .findAll()
                .stream()
                .filter(r -> r.getStatus() == ReservationStatus.WAITING)
                .map(ReservationResponse::from)
                .toList();
    }

    // Member: Cancel own reservation
    @Transactional
    public ReservationResponse cancelReservation(
            Long reservationId,
            String email
    ) {

        Reservation reservation = reservationRepository.findById(
                reservationId
        ).orElseThrow(() ->
                new ResourceNotFoundException("Reservation not found")
        );

        if (!reservation.getUser().getEmail().equals(email)) {
            throw new IllegalArgumentException(
                    "You cannot cancel another member's reservation."
            );
        }

        if (reservation.getStatus() != ReservationStatus.WAITING) {
            throw new IllegalArgumentException(
                    "Only waiting reservations can be cancelled."
            );
        }

        reservation.setStatus(ReservationStatus.CANCELLED);

        return ReservationResponse.from(
                reservationRepository.save(reservation)
        );
    }

    // Admin: Fulfill reservation and automatically create borrowing
    @Transactional
    public ReservationResponse fulfillReservation(Long reservationId) {

        Reservation reservation = reservationRepository.findById(
                reservationId
        ).orElseThrow(() ->
                new ResourceNotFoundException("Reservation not found")
        );

        if (reservation.getStatus() != ReservationStatus.WAITING) {
            throw new IllegalArgumentException(
                    "Reservation is not waiting."
            );
        }

        Book book = reservation.getBook();

        if (book.getAvailableQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "No available copy to fulfill this reservation."
            );
        }

        // Automatically create borrowing record.
        // This method also decreases available book quantity.
        borrowingService.borrowBook(
                book.getId(),
                reservation.getUser().getEmail()
        );

        // Mark reservation as fulfilled
        reservation.setStatus(ReservationStatus.FULFILLED);
        reservation.setFulfilledAt(java.time.LocalDateTime.now());

        return ReservationResponse.from(
                reservationRepository.save(reservation)
        );
    }
}
