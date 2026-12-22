package gr.rtlan.schedule.auth.service

import java.security.MessageDigest
import java.time.Instant

import gr.rtlan.schedule.auth.domain.RefreshToken
import gr.rtlan.schedule.auth.error.AuthApplicationError
import gr.rtlan.schedule.auth.exception.AuthException
import gr.rtlan.schedule.auth.repository.RefreshTokenRepository
import io.jsonwebtoken.Claims
import org.springframework.core.convert.ConversionService
import spock.lang.Specification

class RefreshTokenServiceImplSpec extends Specification {

    RefreshTokenRepository repo = Mock()
    JwtTokenService jwt = Mock()
    ConversionService conversionService = Mock()
    RefreshTokenServiceImpl service = new RefreshTokenServiceImpl(repo, jwt, conversionService)

    UUID jti = UUID.fromString('4d2b2b0d-9767-46f4-af9a-91d7ec4cd33a')
    UUID successor = UUID.fromString('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee')
    String presented = 'presented-refresh-jwt'

    def "stale replay of a rotated token does not revoke the family"() {
        given:
        def claims = Mock(Claims) {
            getSubject() >> 'nikos'
            getId() >> jti.toString()
        }
        def row = row(jti, sha256Hex(presented), Instant.now().minusSeconds(120), successor)

        when:
        service.rotate(presented)

        then:
        1 * jwt.parseAndValidate(presented) >> claims
        1 * repo.findByJtiForUpdate(jti) >> Optional.of(row)
        0 * repo.revokeFamily(_, _)
        0 * repo.save(_)
        AuthException ex = thrown()
        ex.error == AuthApplicationError.REFRESH_REVOKED
    }

    def "hash mismatch still revokes the family"() {
        given:
        def claims = Mock(Claims) {
            getSubject() >> 'nikos'
            getId() >> jti.toString()
        }
        def row = row(jti, 'deadbeef', null, null)

        when:
        service.rotate(presented)

        then:
        1 * jwt.parseAndValidate(presented) >> claims
        1 * repo.findByJtiForUpdate(jti) >> Optional.of(row)
        1 * repo.revokeFamily(jti, _ as Instant)
        0 * repo.save(_)
        AuthException ex = thrown()
        ex.error == AuthApplicationError.REFRESH_HASH_MISMATCH
    }

    private static RefreshToken row(UUID tokenJti, String hash, Instant revokedAt, UUID replacedBy) {
        def rt = new RefreshToken()
        rt.username = 'nikos'
        rt.jti = tokenJti
        rt.rootJti = tokenJti
        rt.tokenHash = hash
        rt.expiresAt = Instant.now().plusSeconds(3600)
        rt.revokedAt = revokedAt
        rt.replacedByJti = replacedBy
        rt
    }

    private static String sha256Hex(String input) {
        MessageDigest.getInstance('SHA-256').digest(input.getBytes('UTF-8')).encodeHex().toString()
    }
}
