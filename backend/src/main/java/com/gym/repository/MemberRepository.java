package com.gym.repository;

import com.gym.entity.Member;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByMembershipId(String membershipId);

    Optional<Member> findByUserId(Long userId);

    @Query("SELECT m FROM Member m JOIN m.user u WHERE " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(u.phone) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(m.membershipId) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Member> searchMembers(@Param("query") String query, Pageable pageable);

    @Query("SELECT m FROM Member m WHERE m.trainer.id = :trainerId")
    List<Member> findByTrainerId(@Param("trainerId") Long trainerId);

    long countByStatus(Member.MemberStatus status);

    @Query("SELECT COUNT(DISTINCT m.id) FROM Member m JOIN m.subscriptions s WHERE s.status = 'ACTIVE' AND s.endDate >= CURRENT_DATE")
    long countActiveMembers();

    @Query("SELECT COUNT(DISTINCT m.id) FROM Member m JOIN m.subscriptions s WHERE s.endDate < CURRENT_DATE AND s.status != 'CANCELLED'")
    long countExpiredMembers();
}
