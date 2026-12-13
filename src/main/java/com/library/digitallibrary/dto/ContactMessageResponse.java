
package com.library.digitallibrary.dto;

import com.library.digitallibrary.entity.ContactMessage;
import com.library.digitallibrary.enums.QueryStatus;

import java.time.LocalDateTime;

public record ContactMessageResponse(
        Long id,
        String name,
        String email,
        String subject,
        String message,
        QueryStatus status,
        LocalDateTime createdAt
) {

    public static ContactMessageResponse from(ContactMessage contact) {
        return new ContactMessageResponse(
                contact.getId(),
                contact.getName(),
                contact.getEmail(),
                contact.getSubject(),
                contact.getMessage(),
                contact.getStatus(),
                contact.getCreatedAt()
        );
    }
}
