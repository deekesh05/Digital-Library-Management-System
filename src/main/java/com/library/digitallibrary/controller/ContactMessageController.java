
package com.library.digitallibrary.controller;

import com.library.digitallibrary.dto.ContactMessageRequest;
import com.library.digitallibrary.dto.ContactMessageResponse;
import com.library.digitallibrary.dto.QueryStatusUpdateRequest;
import com.library.digitallibrary.enums.QueryStatus;
import com.library.digitallibrary.service.ContactMessageService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contact")
public class ContactMessageController {

    private final ContactMessageService contactService;

    public ContactMessageController(
            ContactMessageService contactService) {
        this.contactService = contactService;
    }

    // Public: Submit contact query
    @PostMapping
    public ResponseEntity<ContactMessageResponse> submitQuery(
            @Valid @RequestBody ContactMessageRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(contactService.submitQuery(request));
    }

    // Admin: View all queries
    @GetMapping
    public ResponseEntity<List<ContactMessageResponse>> getAllQueries() {
        return ResponseEntity.ok(contactService.getAllQueries());
    }

    // Admin: View unresolved queries
    @GetMapping("/unresolved")
    public ResponseEntity<List<ContactMessageResponse>>
    getUnresolvedQueries() {

        return ResponseEntity.ok(
                contactService.getUnresolvedQueries()
        );
    }

    // Admin: Update query status
    @PatchMapping("/{id}/status")
    public ResponseEntity<ContactMessageResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody QueryStatusUpdateRequest request) {

        return ResponseEntity.ok(
                contactService.updateStatus(id, request.status())
        );
    }

    // Admin: Delete query
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuery(@PathVariable Long id) {

        contactService.deleteQuery(id);

        return ResponseEntity.noContent().build();
    }

    // Backward compatibility: Mark query as resolved
    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ContactMessageResponse> resolveQuery(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                contactService.updateStatus(id, QueryStatus.RESOLVED)
        );
    }
}
