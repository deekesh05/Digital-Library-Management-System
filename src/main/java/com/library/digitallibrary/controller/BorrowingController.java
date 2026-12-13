
package com.library.digitallibrary.controller;

import com.library.digitallibrary.dto.BorrowingResponse;
import com.library.digitallibrary.service.BorrowingService;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrowings")
public class BorrowingController {

    private final BorrowingService borrowingService;

    public BorrowingController(BorrowingService borrowingService) {
        this.borrowingService = borrowingService;
    }

    // Member: Issue a book
    @PostMapping("/{bookId}")
    public ResponseEntity<BorrowingResponse> borrowBook(
            @PathVariable Long bookId,
            Authentication authentication
    ) {
        BorrowingResponse response =
                borrowingService.borrowBook(
                        bookId,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Member: View own borrowing history
    @GetMapping("/my")
    public ResponseEntity<List<BorrowingResponse>> getMyBorrowings(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                borrowingService.getMyBorrowings(
                        authentication.getName()
                )
        );
    }

    // Member: Return a borrowed book
    @PostMapping("/{borrowingId}/return")
    public ResponseEntity<BorrowingResponse> returnBook(
            @PathVariable Long borrowingId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                borrowingService.returnBook(
                        borrowingId,
                        authentication.getName()
                )
        );
    }
    @PatchMapping("/{borrowingId}/pay-fine")
    public ResponseEntity<BorrowingResponse> markFineAsPaid(
            @PathVariable Long borrowingId) {

        return ResponseEntity.ok(
                borrowingService.markFineAsPaid(borrowingId)
        );
    }
    // Admin: View all borrowing records
    @GetMapping
    public ResponseEntity<List<BorrowingResponse>> getAllBorrowings() {
        return ResponseEntity.ok(
                borrowingService.getAllBorrowings()
        );
    }
}
