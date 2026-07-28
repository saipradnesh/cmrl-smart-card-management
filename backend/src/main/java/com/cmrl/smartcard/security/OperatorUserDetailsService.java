package com.cmrl.smartcard.security;

import com.cmrl.smartcard.domain.operator.Operator;
import com.cmrl.smartcard.repository.OperatorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Loads {@link Operator} records as Spring Security {@link UserDetails}.
 *
 * <p>The granted authority is prefixed with {@code ROLE_} to align with
 * Spring Security conventions, e.g. {@code ROLE_STATION_OPERATOR}.</p>
 */
@Service
@RequiredArgsConstructor
public class OperatorUserDetailsService implements UserDetailsService {

    private final OperatorRepository operatorRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        Operator operator = operatorRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Operator not found with username: " + username));

        return User.builder()
                .username(operator.getUsername())
                .password(operator.getPasswordHash())
                .authorities(List.of(
                        new SimpleGrantedAuthority("ROLE_" + operator.getRole().name())))
                .accountExpired(false)
                .accountLocked(!operator.getIsActive())
                .credentialsExpired(false)
                .disabled(!operator.getIsActive())
                .build();
    }
}
