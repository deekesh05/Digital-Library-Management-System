
package com.library.digitallibrary.dto;

import com.library.digitallibrary.entity.Borrowing;
import com.library.digitallibrary.enums.BorrowStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BorrowingResponse(
        Long id,
        String memberName,
        String bookTitle,
        LocalDate issueDate,
        LocalDate dueDate,
        LocalDate returnDate,
        BorrowStatus status,
        BigDecimal fineAmount,
        boolean finePaid
) {

    public static BorrowingResponse from(Borrowing borrowing) {

        return new BorrowingResponse(
                borrowing.getId(),
                borrowing.getUser().getFullName(),
                borrowing.getBook().getTitle(),
                borrowing.getIssueDate(),
                borrowing.getDueDate(),
                borrowing.getReturnDate(),
                borrowing.getStatus(),
                borrowing.getFineAmount(),
                borrowing.isFinePaid()
        );
    }
}
