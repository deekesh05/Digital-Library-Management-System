
package com.library.digitallibrary.repository;

import com.library.digitallibrary.entity.ContactMessage;
import com.library.digitallibrary.enums.QueryStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactMessageRepository
        extends JpaRepository<ContactMessage, Long> {

    List<ContactMessage> findAllByOrderByCreatedAtDesc();

    List<ContactMessage> findByStatusNotOrderByCreatedAtDesc(
            QueryStatus status
    );
}
