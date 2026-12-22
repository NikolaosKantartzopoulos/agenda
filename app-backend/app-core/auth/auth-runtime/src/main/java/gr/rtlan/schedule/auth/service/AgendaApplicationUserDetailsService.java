package gr.rtlan.schedule.auth.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.security.AgendaApplicationUserContext;
import gr.rtlan.schedule.auth.security.AuthenticatedUserLookupService;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AgendaApplicationUserDetailsService implements UserDetailsService {

    private final AuthenticatedUserLookupService authenticatedUserLookup;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        try {
            AgendaApplicationUser agendaApplicationUser = authenticatedUserLookup.requireByUsername(username);
            return new AgendaApplicationUserContext(agendaApplicationUser);
        } catch (AuthException ex) {
            if (ex.getError() == AuthApplicationError.AUTH_USER_NOT_FOUND) {
                throw new UsernameNotFoundException("User not found with username: " + username);
            }
            throw ex;
        }
    }
}
