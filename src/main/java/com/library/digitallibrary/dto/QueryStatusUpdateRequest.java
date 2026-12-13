
package com.library.digitallibrary.dto;

import com.library.digitallibrary.enums.QueryStatus;

public record QueryStatusUpdateRequest(
        QueryStatus status
) {
}
