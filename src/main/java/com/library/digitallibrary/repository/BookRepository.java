
package com.library.digitallibrary.repository;

import com.library.digitallibrary.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    List<Book> findByTitleContainingIgnoreCase(String title);

    List<Book> findByAuthorContainingIgnoreCase(String author);

    List<Book> findByCategoryIgnoreCase(String category);

    List<Book> findByAvailableQuantityGreaterThan(Integer quantity);

    List<Book> findByCategoryIgnoreCaseAndAvailableQuantityGreaterThan(
            String category,
            Integer quantity
    );
}
