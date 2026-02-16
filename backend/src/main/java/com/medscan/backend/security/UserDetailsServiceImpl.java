package com.medscan.backend.security;

import com.medscan.backend.model.User;
import com.medscan.backend.repository.mongo.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Optional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    
    @Autowired
    UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        String identifier = username == null ? "" : username.trim();

        Optional<User> userOpt = userRepository.findByUsernameOrEmailOrPhoneNumber(identifier, identifier, identifier);
        if (userOpt.isEmpty()) {
            String lowered = identifier.toLowerCase(Locale.ROOT);
            if (!lowered.equals(identifier)) {
                userOpt = userRepository.findByUsernameOrEmailOrPhoneNumber(lowered, lowered, identifier);
            }
        }

        User user = userOpt.orElseThrow(
                () -> new UsernameNotFoundException("User Not Found with username/email/phone: " + identifier));

        return UserDetailsImpl.build(user);
    }
}
