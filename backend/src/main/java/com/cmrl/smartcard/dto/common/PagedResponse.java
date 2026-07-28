package com.cmrl.smartcard.dto.common;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Wrapper for paginated API responses.
 *
 * @param <T> the element type
 */
public record PagedResponse<T>(
        List<T> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages,
        boolean last
) {

    public static <T> PagedResponse<T> from(Page<T> page) {
        return new PagedResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }
}
