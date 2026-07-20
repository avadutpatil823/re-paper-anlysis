package com.localpaperanalyzer.infrastructure.persistence;

import com.localpaperanalyzer.domain.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByPasswordResetToken(String passwordResetToken);

    long countByEnabledTrueAndAccountNonLockedTrue();

    long countByEnabledFalseOrAccountNonLockedFalse();

    List<User> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query(value = """
        select date(u.last_login_at) as day, count(*) as users
        from users u
        where u.last_login_at is not null
          and u.last_login_at >= date_sub(current_date, interval 13 day)
        group by date(u.last_login_at)
        order by date(u.last_login_at)
        """, nativeQuery = true)
    List<DailyUserActivityRow> countDailyUserActivity();

    interface DailyUserActivityRow {
        java.sql.Date getDay();

        long getUsers();
    }
}
