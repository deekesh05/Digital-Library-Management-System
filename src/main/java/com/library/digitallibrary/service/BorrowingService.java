
package com.library.digitallibrary.service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import com.library.digitallibrary.dto.BorrowingResponse;
import com.library.digitallibrary.entity.Book;
import com.library.digitallibrary.entity.Borrowing;
import com.library.digitallibrary.entity.User;
import com.library.digitallibrary.enums.BorrowStatus;
import com.library.digitallibrary.enums.UserRole;
import com.library.digitallibrary.exception.ResourceNotFoundException;
import com.library.digitallibrary.repository.BookRepository;
import com.library.digitallibrary.repository.BorrowingRepository;
import com.library.digitallibrary.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BorrowingService {

    private static final int BORROW_DAYS = 14;
    private static final int FINE_PER_DAY = 5;

    private final BorrowingRepository borrowingRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BorrowingService(
            BorrowingRepository borrowingRepository,
            BookRepository bookRepository,
            UserRepository userRepository
    ) {
        this.borrowingRepository = borrowingRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BorrowingResponse markFineAsPaid(Long borrowingId) {

        Borrowing borrowing = borrowingRepository.findById(borrowingId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Borrowing record not found"));

        if (borrowing.getStatus() != BorrowStatus.RETURNED) {
            throw new IllegalArgumentException(
                    "Fine can only be paid after the book is returned");
        }

        if (borrowing.getFineAmount() == null ||
                borrowing.getFineAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("No pending fine for this borrowing");
        }

        if (borrowing.isFinePaid()) {
            throw new IllegalArgumentException("Fine is already paid");
        }

        borrowing.setFinePaid(true);

        Borrowing savedBorrowing = borrowingRepository.save(borrowing);

        return BorrowingResponse.from(savedBorrowing);
    }

    @Transactional
    public BorrowingResponse borrowBook(Long bookId, String email) {

        User user = userRepository.findByEmailAndEnabledTrue(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found")
                );

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Book not found")
                );

        if (book.getAvailableQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "This book is currently unavailable"
            );
        }

        book.setAvailableQuantity(book.getAvailableQuantity() - 1);
        bookRepository.save(book);

        LocalDate today = LocalDate.now();

        Borrowing borrowing = new Borrowing();
        borrowing.setUser(user);
        borrowing.setBook(book);
        borrowing.setIssueDate(today);
        borrowing.setDueDate(today.plusDays(BORROW_DAYS));
        borrowing.setStatus(BorrowStatus.ACTIVE);
        borrowing.setFineAmount(BigDecimal.ZERO);
        borrowing.setFinePaid(true);

        Borrowing saved = borrowingRepository.save(borrowing);

        return BorrowingResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<BorrowingResponse> getMyBorrowings(String email) {

        return borrowingRepository
                .findByUserEmailOrderByIssueDateDesc(email)
                .stream()
                .map(BorrowingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BorrowingResponse> getAllBorrowings() {

        return borrowingRepository.findAll()
                .stream()
                .map(BorrowingResponse::from)
                .toList();
    }

    @Transactional
    public BorrowingResponse returnBook(
            Long borrowingId,
            String email
    ) {

        Borrowing borrowing = borrowingRepository
                .findByIdAndUserEmail(borrowingId, email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Borrowing record not found"
                        )
                );

        if (borrowing.getStatus() == BorrowStatus.RETURNED) {
            throw new IllegalArgumentException(
                    "This book has already been returned"
            );
        }

        LocalDate today = LocalDate.now();

        long overdueDays = Math.max(
                0,
                ChronoUnit.DAYS.between(
                        borrowing.getDueDate(),
                        today
                )
        );

        BigDecimal fine = BigDecimal.valueOf(
                overdueDays * FINE_PER_DAY
        );

        borrowing.setReturnDate(today);
        borrowing.setStatus(BorrowStatus.RETURNED);
        borrowing.setFineAmount(fine);
        borrowing.setFinePaid(fine.compareTo(BigDecimal.ZERO) == 0);

        Book book = borrowing.getBook();
        book.setAvailableQuantity(book.getAvailableQuantity() + 1);

        bookRepository.save(book);

        Borrowing saved = borrowingRepository.save(borrowing);

        return BorrowingResponse.from(saved);
    }
}
