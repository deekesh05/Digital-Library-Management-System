
package com.library.digitallibrary.service;

import com.library.digitallibrary.dto.BookRequest;
import com.library.digitallibrary.dto.BookResponse;
import com.library.digitallibrary.entity.Book;
import com.library.digitallibrary.exception.ResourceNotFoundException;
import com.library.digitallibrary.repository.BookRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    @Transactional
    public BookResponse addBook(BookRequest request) {

        if (bookRepository.existsByIsbn(request.getIsbn().trim())) {
            throw new IllegalArgumentException(
                    "Book with this ISBN already exists"
            );
        }

        Book book = new Book();

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn().trim());
        book.setCategory(request.getCategory());
        book.setTotalQuantity(request.getTotalQuantity());
        book.setAvailableQuantity(request.getTotalQuantity());
        book.setDescription(request.getDescription());
        book.setCoverImageUrl(request.getCoverImageUrl());

        return BookResponse.from(bookRepository.save(book));
    }

    @Transactional(readOnly = true)
    public List<BookResponse> getAllBooks() {

        return bookRepository.findAll()
                .stream()
                .map(BookResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long id) {

        Book book = getBookEntity(id);

        return BookResponse.from(book);
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest request) {

        Book book = getBookEntity(id);

        if (!book.getIsbn().equals(request.getIsbn().trim())
                && bookRepository.existsByIsbn(request.getIsbn().trim())) {

            throw new IllegalArgumentException(
                    "Another book already uses this ISBN"
            );
        }

        int issuedCopies =
                book.getTotalQuantity() - book.getAvailableQuantity();

        int newAvailableQuantity =
                request.getTotalQuantity() - issuedCopies;

        if (newAvailableQuantity < 0) {
            throw new IllegalArgumentException(
                    "Total quantity cannot be less than issued copies"
            );
        }

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn().trim());
        book.setCategory(request.getCategory());
        book.setTotalQuantity(request.getTotalQuantity());
        book.setAvailableQuantity(newAvailableQuantity);
        book.setDescription(request.getDescription());
        book.setCoverImageUrl(request.getCoverImageUrl());

        return BookResponse.from(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long id) {

        Book book = getBookEntity(id);

        if (!book.getTotalQuantity().equals(book.getAvailableQuantity())) {
            throw new IllegalArgumentException(
                    "Cannot delete a book while copies are issued"
            );
        }

        bookRepository.delete(book);
    }

    @Transactional(readOnly = true)
    public List<BookResponse> searchByTitle(String title) {

        return bookRepository.findByTitleContainingIgnoreCase(title)
                .stream()
                .map(BookResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookResponse> searchByAuthor(String author) {

        return bookRepository.findByAuthorContainingIgnoreCase(author)
                .stream()
                .map(BookResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookResponse> filterByCategory(String category) {

        return bookRepository.findByCategoryIgnoreCase(category)
                .stream()
                .map(BookResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookResponse> getAvailableBooks() {

        return bookRepository.findByAvailableQuantityGreaterThan(0)
                .stream()
                .map(BookResponse::from)
                .toList();
    }

    private Book getBookEntity(Long id) {

        return bookRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book not found with ID: " + id
                        )
                );
    }
}