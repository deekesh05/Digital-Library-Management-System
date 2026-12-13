
package com.library.digitallibrary.service;

import com.library.digitallibrary.dto.ContactMessageRequest;
import com.library.digitallibrary.dto.ContactMessageResponse;
import com.library.digitallibrary.entity.ContactMessage;
import com.library.digitallibrary.enums.QueryStatus;
import com.library.digitallibrary.exception.ResourceNotFoundException;
import com.library.digitallibrary.repository.ContactMessageRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactMessageService {

    private final ContactMessageRepository contactRepository;

    public ContactMessageService(
            ContactMessageRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    // Public: Submit a new query
    public ContactMessageResponse submitQuery(
            ContactMessageRequest request) {

        ContactMessage contact = new ContactMessage();

        contact.setName(request.name().trim());
        contact.setEmail(request.email().trim().toLowerCase());
        contact.setSubject(request.subject().trim());
        contact.setMessage(request.message().trim());
        contact.setStatus(QueryStatus.NEW);

        return ContactMessageResponse.from(
                contactRepository.save(contact)
        );
    }

    // Admin: View all queries
    @Transactional(readOnly = true)
    public List<ContactMessageResponse> getAllQueries() {
        return contactRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(ContactMessageResponse::from)
                .toList();
    }

    // Admin: View queries that are not resolved
    @Transactional(readOnly = true)
    public List<ContactMessageResponse> getUnresolvedQueries() {
        return contactRepository
                .findByStatusNotOrderByCreatedAtDesc(QueryStatus.RESOLVED)
                .stream()
                .map(ContactMessageResponse::from)
                .toList();
    }

    // Admin: Update query status
    @Transactional
    public ContactMessageResponse updateStatus(
            Long id, QueryStatus status) {

        if (status == null) {
            throw new IllegalArgumentException(
                    "Query status is required"
            );
        }

        ContactMessage contact = contactRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Contact query not found"
                        )
                );

        contact.setStatus(status);

        return ContactMessageResponse.from(
                contactRepository.save(contact)
        );
    }

    // Admin: Delete a query
    public void deleteQuery(Long id) {

        ContactMessage contact = contactRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Contact query not found"
                        )
                );

        contactRepository.delete(contact);
    }
}
