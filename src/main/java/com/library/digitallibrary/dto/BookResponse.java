
package com.library.digitallibrary.dto;

import com.library.digitallibrary.entity.Book;

import java.time.LocalDateTime;

public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        String category,
        Integer totalQuantity,
        Integer availableQuantity,
        String description,
        String coverImageUrl,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static BookResponse from(Book book) {
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getCategory(),
                book.getTotalQuantity(),
                book.getAvailableQuantity(),
                book.getDescription(),
                book.getCoverImageUrl(),
                book.getCreatedAt(),
                book.getUpdatedAt()
        );
    }
}