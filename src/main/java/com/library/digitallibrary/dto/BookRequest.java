
package com.library.digitallibrary.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookRequest {

    @NotBlank(message = "Book title is required")
    @Size(max = 200)
    private String title;

    @NotBlank(message = "Author name is required")
    @Size(max = 150)
    private String author;

    @NotBlank(message = "ISBN is required")
    @Size(max = 20)
    private String isbn;

    @NotBlank(message = "Category is required")
    @Size(max = 100)
    private String category;

    @NotNull(message = "Total quantity is required")
    @Positive(message = "Total quantity must be greater than zero")
    private Integer totalQuantity;

    @Size(max = 1000)
    private String description;

    @Size(max = 500)
    private String coverImageUrl;
}